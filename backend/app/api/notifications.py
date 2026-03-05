from fastapi import APIRouter, Depends, BackgroundTasks, HTTPException
from sqlalchemy.orm import Session
from typing import List, Dict, Any

from ..database.connection import get_db
from ..models.schema import User, Product, Inventory
from ..services.email_service import send_low_stock_email
from .inventory import get_inventory_status

router = APIRouter(prefix="/api/notifications", tags=["notifications"])

def get_current_user_mock(email: str, db: Session):
    user = db.query(User).filter(User.email == email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

@router.post("/login-alerts")
def trigger_login_alerts(payload: dict, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    """
    Called strictly once after user logs in.
    Fetches low stock items, generates UI notifications, and sends an email via background task.
    """
    user_email = payload.get("email")
    if not user_email:
        raise HTTPException(status_code=400, detail="Email is required to fetch alerts.")
        
    user = get_current_user_mock(user_email, db)
    
    # Fetch real baseline mock inventory (what powers the rest of the backend views)
    inventory_items = get_inventory_status(db)
    
    # Filter for items that are at risk
    alerts = []
    for item in inventory_items:
        status = item.get("status", "")
        if status in ["Critical", "Warning", "Low Stock", "Out of Stock"]:
            alerts.append({
                "id": f"ITEM-{item.get('product_id', '000')}",
                "name": item.get("product_name", "Unknown Item"),
                "category": item.get("category", "General"),
                "stock": item.get("current_stock", 0),
                "reorderPoint": item.get("reorderPoint", 100), # Assume generic reorder point for mock
                "status": status,
                "message": f"Stock level is '{status}' ({item.get('current_stock', 0)} units). Restock advised."
            })
    
    if alerts:
        # Dispatch the email immediately in the background so API returns fast
        background_tasks.add_task(send_low_stock_email, user.email, alerts)
        
    return {
        "notifications": alerts,
        "message": f"Processed {len(alerts)} alerts."
    }
