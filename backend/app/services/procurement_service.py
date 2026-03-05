from datetime import datetime, timedelta

def generate_procurement_recommendation(
    product_id: int, 
    predicted_demand: float, 
    current_stock: int, 
    safety_stock: float, 
    lead_time_days: int,
    supplier_info: dict
):
    """
    Provide smart procurement suggestions for supply chain managers.
    If predicted demand over the lead time (or upcoming period) > current stock - safety stock, recommend procurement.
    """
    
    available_stock = current_stock - safety_stock
    
    needs_reorder = predicted_demand > available_stock
    
    recommended_order_quantity = 0
    reorder_date = None
    
    if needs_reorder:
        # Simplistic order quantity determination, can be augmented with EOQ
        recommended_order_quantity = predicted_demand - available_stock
        if recommended_order_quantity < 0:
            recommended_order_quantity = 0
            
        # Reorder immediately if already under, else we could project
        # In a real system, we'd check daily consumption against the lead time
        reorder_date = (datetime.now() - timedelta(days=0)).strftime("%Y-%m-%d")

    return {
        "product_id": product_id,
        "recommended_order_quantity": max(0, int(round(recommended_order_quantity))),
        "reorder_date": reorder_date if needs_reorder else None,
        "supplier_suggestion": supplier_info.get("supplier_name", "Unknown Supplier"),
        "supplier_reliability": supplier_info.get("reliability_score", "N/A"),
        "needs_reorder": needs_reorder
    }
