from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List, Dict, Any
from pydantic import BaseModel

from ..database.connection import get_db
from ..models.schema import ProcurementOrder, Product, Supplier
from app.api.endpoints import generate_procurement_recommendation
from app.services.email_service import send_approval_email

router = APIRouter(prefix="/api/procurement", tags=["procurement"])

class UpdateProcurementRequest(BaseModel):
    quantity: int
    supplier_name: str

from datetime import date
from ..models.schema import ProcurementOrder, Product, Supplier, Inventory

@router.get("/orders")
def get_procurement_orders(db: Session = Depends(get_db)):
    # 1. Dynamically generate pending orders for low inventory
    inventories = db.query(Inventory).all()
    for inv in inventories:
        if inv.current_stock <= inv.reorder_point:
            # Check if there is already a pending order for this product
            existing_pending = db.query(ProcurementOrder).filter(
                ProcurementOrder.product_id == inv.product_id,
                ProcurementOrder.status == "pending"
            ).first()
            
            if not existing_pending and inv.product and inv.product.supplier_id:
                # Calculate quantity to order: return to at least safety stock + some buffer
                qty_to_order = max(100, (inv.reorder_point + inv.safety_stock) - inv.current_stock)
                risk = "High" if inv.current_stock <= inv.safety_stock else "Medium"
                unit_price = 45.0 + (inv.product_id * 5.0) # mock unit price
                
                new_order = ProcurementOrder(
                    product_id=inv.product_id,
                    supplier_id=inv.product.supplier_id,
                    quantity=qty_to_order,
                    status="pending",
                    order_date=date.today(),
                    estimated_cost=qty_to_order * unit_price,
                    risk_level=risk
                )
                db.add(new_order)
    db.commit()

    # 2. Fetch all orders and return
    orders = db.query(ProcurementOrder).join(Product).join(Supplier).all()
    results = []
    
    for order in orders:
        results.append({
            "id": order.id,
            "product": order.product.product_name,
            "supplier": order.supplier.supplier_name,
            "quantity": order.quantity,
            "cost": order.estimated_cost,
            "date": order.order_date.strftime("%b %d, %Y") if order.order_date else "ASAP",
            "risk": order.risk_level,
            "status": order.status
        })
    
    # Sort pending first
    return sorted(results, key=lambda x: 0 if x["status"] == "pending" else 1)

@router.put("/orders/{order_id}/approve")
def approve_procurement_order(order_id: int, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    order = db.query(ProcurementOrder).filter(ProcurementOrder.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
        
    order.status = "approved"
    db.commit()
    
    # Send email notification immediately in background
    order_details = {
        "id": order.id,
        "product": order.product.product_name if order.product else "Unknown",
        "supplier": order.supplier.supplier_name if order.supplier else "Unknown",
        "quantity": order.quantity,
        "cost": order.estimated_cost
    }
    # For hackathon/demo, send to a static verified user or from User table.
    from ..models.schema import User
    admin = db.query(User).filter(User.role == "Admin").first()
    to_email = admin.email if admin else "admin@smartdemand.ai"
    
    background_tasks.add_task(send_approval_email, to_email, order_details)
    
    return {"message": "Order approved successfully"}

@router.put("/orders/{order_id}")
def update_procurement_order(order_id: int, payload: UpdateProcurementRequest, db: Session = Depends(get_db)):
    order = db.query(ProcurementOrder).filter(ProcurementOrder.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
        
    if payload.quantity <= 0:
        raise HTTPException(status_code=400, detail="Quantity must be greater than 0")
        
    # Look up new supplier (or create mock if not exists for hackathon flexibility)
    supplier = db.query(Supplier).filter(Supplier.supplier_name == payload.supplier_name).first()
    if not supplier:
        supplier = Supplier(supplier_name=payload.supplier_name, lead_time_days=7, reliability_score=0.90)
        db.add(supplier)
        db.flush()
        
    # Recalculate estimated cost proportionally based on mock data
    old_qty = order.quantity
    new_qty = payload.quantity
    new_cost = (order.estimated_cost / old_qty) * new_qty if old_qty > 0 else 0
        
    order.quantity = new_qty
    order.supplier_id = supplier.id
    order.estimated_cost = new_cost
    
    db.commit()
    db.refresh(order)
    
    return {"message": "Order updated successfully", "new_qty": new_qty, "new_cost": new_cost}
