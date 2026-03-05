from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ..database.connection import get_db

router = APIRouter(prefix="/api/analytics")

@router.get("/demand-trend")
def get_demand_trend(db: Session = Depends(get_db)):
    # Mock aggregation for dashboard
    return {
        "dates": ["2026-03-01", "2026-03-02", "2026-03-03"],
        "actual_demand": [120, 135, 125],
        "predicted_demand": [118, 140, 130]
    }

@router.get("/inventory-status")
def get_inventory_status(db: Session = Depends(get_db)):
    return [
        {"product_id": 1, "product_name": "Widget A", "current_stock": 500, "status": "Healthy"},
        {"product_id": 2, "product_name": "Widget B", "current_stock": 20, "status": "Critical"},
        {"product_id": 3, "product_name": "Widget C", "current_stock": 150, "status": "Warning"},
    ]

@router.get("/procurement-alerts")
def get_procurement_alerts(db: Session = Depends(get_db)):
    return [
        {
            "product_id": 2, 
            "product_name": "Widget B", 
            "alert": "Stock below safety level", 
            "recommended_action": "Order 200 units from Supplier Y"
        }
    ]
