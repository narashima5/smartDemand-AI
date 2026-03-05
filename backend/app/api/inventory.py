from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Dict, Any, Optional
from pydantic import BaseModel

from ..database.connection import get_db
from ..models.schema import Inventory, Product, Supplier

router = APIRouter(prefix="/api/inventory", tags=["inventory"])

class AddStockRequest(BaseModel):
    product_id: int
    quantity: int

class NewProductRequest(BaseModel):
    product_name: str
    category: str
    supplier_id: Optional[int] = None
    supplier_name: Optional[str] = None
    lead_time_days: int
    current_stock: int
    reorder_point: int
    safety_stock: int

@router.get("/suppliers")
def get_suppliers(db: Session = Depends(get_db)):
    """
    Fetches available suppliers to populate the Add New Product dropdown.
    """
    suppliers = db.query(Supplier).all()
    return [{"id": s.id, "name": s.supplier_name, "lead_time_days": s.lead_time_days} for s in suppliers]

@router.get("/status")
def get_inventory_status(db: Session = Depends(get_db)):
    """
    Fetches the actual inventory combined with product details from the DB.
    """
    inventory_items = db.query(Inventory).join(Product).all()
    results = []
    
    for inv in inventory_items:
        # Determine Status dynamically
        status = "Healthy"
        if inv.current_stock <= inv.safety_stock:
            status = "Critical"
        elif inv.current_stock <= inv.reorder_point:
            status = "Warning"
            
        # Determine Trend dynamically (simplified mock logic for now)
        trend = "up" if inv.current_stock > inv.reorder_point else "down"
            
        results.append({
            "id": inv.product.id,
            "product_id": inv.product.id,
            "name": inv.product.product_name,
            "product_name": inv.product.product_name,
            "category": inv.product.category,
            "stock": inv.current_stock,
            "current_stock": inv.current_stock,
            "reorderPoint": inv.reorder_point,
            "safetyStock": inv.safety_stock,
            "status": status,
            "trend": trend
        })
        
    return results

@router.post("/add-stock")
def add_stock(payload: AddStockRequest, db: Session = Depends(get_db)):
    """
    Increases the actual stock level in the DB.
    """
    if payload.quantity <= 0:
        raise HTTPException(status_code=400, detail="Quantity must be greater than 0")
        
    inv = db.query(Inventory).filter(Inventory.product_id == payload.product_id).first()
    if not inv:
        raise HTTPException(status_code=404, detail="Inventory item not found")
        
    inv.current_stock += payload.quantity
    db.commit()
    db.refresh(inv)
    
    return {"message": "Stock added successfully", "new_stock": inv.current_stock}

@router.post("/new-product")
def add_new_product(payload: NewProductRequest, db: Session = Depends(get_db)):
    """
    Creates a new Product and its mapping in the Inventory table.
    """
    # Verify supplier
    if payload.supplier_id:
        supplier = db.query(Supplier).filter(Supplier.id == payload.supplier_id).first()
        if not supplier:
            raise HTTPException(status_code=404, detail="Supplier not found by ID")
        supplier_id = payload.supplier_id
    elif payload.supplier_name:
        supplier = db.query(Supplier).filter(Supplier.supplier_name == payload.supplier_name).first()
        if not supplier:
            supplier = Supplier(
                supplier_name=payload.supplier_name,
                lead_time_days=payload.lead_time_days,
                reliability_score=4.0
            )
            db.add(supplier)
            db.flush() # flush to get the id
        supplier_id = supplier.id
    else:
        raise HTTPException(status_code=400, detail="Either supplier_id or supplier_name must be provided")
        
    # Create product
    new_product = Product(
        product_name=payload.product_name,
        category=payload.category,
        supplier_id=supplier_id,
        lead_time_days=payload.lead_time_days
    )
    db.add(new_product)
    db.commit()
    db.refresh(new_product)
    
    # Create matching inventory
    new_inventory = Inventory(
        product_id=new_product.id,
        current_stock=payload.current_stock,
        reorder_point=payload.reorder_point,
        safety_stock=payload.safety_stock
    )
    db.add(new_inventory)
    db.commit()
    db.refresh(new_inventory)
    
    return {"message": "Product and Inventory created successfully", "product_id": new_product.id}
