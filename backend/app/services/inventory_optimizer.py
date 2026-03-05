import math

class InventoryOptimizer:
    def __init__(self):
        pass

    def calculate_eoq(self, annual_demand: float, order_cost: float, holding_cost_per_unit: float) -> float:
        """
        Economic Order Quantity (EOQ) Calculation
        Formula: sqrt((2 * annual_demand * order_cost) / holding_cost_per_unit)
        """
        if holding_cost_per_unit <= 0 or annual_demand < 0 or order_cost < 0:
            return 0.0
        return math.sqrt((2 * annual_demand * order_cost) / holding_cost_per_unit)

    def calculate_safety_stock(self, max_daily_sales: float, max_lead_time: int, avg_daily_sales: float, avg_lead_time: int) -> float:
        """
        Safety Stock Calculation
        Formula: (Max Daily Sales * Max Lead Time) - (Avg Daily Sales * Avg Lead Time)
        """
        max_usage = max_daily_sales * max_lead_time
        avg_usage = avg_daily_sales * avg_lead_time
        safety_stock = max_usage - avg_usage
        return max(0.0, safety_stock)

    def calculate_reorder_point(self, avg_daily_sales: float, lead_time: int, safety_stock: float) -> float:
        """
        Reorder Point Calculation
        Formula: (Avg Daily Sales * Lead Time) + Safety Stock
        """
        return (avg_daily_sales * lead_time) + safety_stock

def get_inventory_optimizer():
    return InventoryOptimizer()
