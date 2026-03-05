import logging
from datetime import date
from sqlalchemy.orm import Session
from app.models.schema import Supplier, Product, Inventory, ProcurementOrder, User
from app.core.security import get_password_hash

logger = logging.getLogger(__name__)

def seed_database(db: Session):
    """
    Populates the database with initial test data to mirror the frontend mocks.
    """
    if db.query(Supplier).first():
        logger.info("Database already seeded. Skipping seeder.")
        return

    logger.info("Seeding database with initial mock data...")
    
    # 1. Seed Suppliers
    s1 = Supplier(supplier_name="GlobalTech Manufacturing", lead_time_days=14, reliability_score=0.92)
    s2 = Supplier(supplier_name="Advanced Materials Co.", lead_time_days=7, reliability_score=0.98)
    s3 = Supplier(supplier_name="FastTrack Logistics", lead_time_days=3, reliability_score=0.85)
    db.add_all([s1, s2, s3])
    db.commit()

    # 2. Seed Products
    p1 = Product(product_name="Microcontrollers", category="Electronics", supplier_id=s2.id, lead_time_days=7)
    p2 = Product(product_name="Steel Engine Blocks", category="Raw Materials", supplier_id=s1.id, lead_time_days=14)
    p3 = Product(product_name="Li-ion Battery Packs", category="Energy", supplier_id=s2.id, lead_time_days=10)
    p4 = Product(product_name="Carbon Fiber Sheets", category="Materials", supplier_id=s1.id, lead_time_days=21)
    p5 = Product(product_name="Semiconductor Chips", category="Electronics", supplier_id=s3.id, lead_time_days=3)
    p6 = Product(product_name="Industrial Lubricants", category="Materials", supplier_id=s3.id, lead_time_days=5)
    p7 = Product(product_name="Aluminum Casings", category="Raw Materials", supplier_id=s1.id, lead_time_days=12)
    p8 = Product(product_name="LED Display Panels", category="Electronics", supplier_id=s2.id, lead_time_days=9)
    p9 = Product(product_name="Copper Wiring", category="Raw Materials", supplier_id=s1.id, lead_time_days=6)
    p10 = Product(product_name="Hydraulic Pumps", category="Energy", supplier_id=s3.id, lead_time_days=15)
    db.add_all([p1, p2, p3, p4, p5, p6, p7, p8, p9, p10])
    db.commit()

    # 3. Seed Inventory
    inv1 = Inventory(product_id=p1.id, current_stock=4200, reorder_point=1500, safety_stock=800) # Healthy
    inv2 = Inventory(product_id=p2.id, current_stock=1450, reorder_point=2000, safety_stock=1500) # Critical 
    inv3 = Inventory(product_id=p3.id, current_stock=850, reorder_point=1000, safety_stock=500) # Warning
    inv4 = Inventory(product_id=p4.id, current_stock=320, reorder_point=300, safety_stock=150) # Healthy
    inv5 = Inventory(product_id=p5.id, current_stock=800, reorder_point=1000, safety_stock=600) # Low Stock / Warning
    inv6 = Inventory(product_id=p6.id, current_stock=200, reorder_point=500, safety_stock=100) # Critical
    inv7 = Inventory(product_id=p7.id, current_stock=5000, reorder_point=3000, safety_stock=1500) # Healthy
    inv8 = Inventory(product_id=p8.id, current_stock=450, reorder_point=600, safety_stock=300) # Warning
    inv9 = Inventory(product_id=p9.id, current_stock=12000, reorder_point=8000, safety_stock=4000) # Healthy
    inv10 = Inventory(product_id=p10.id, current_stock=15, reorder_point=50, safety_stock=20) # Critical
    db.add_all([inv1, inv2, inv3, inv4, inv5, inv6, inv7, inv8, inv9, inv10])
    db.commit()
    
    # 4. Seed Procurement Orders (Mapped to `frontend/src/data/mockData.js:procurementRecommendations`)
    po1 = ProcurementOrder(
        product_id=p2.id, supplier_id=s1.id, quantity=1000, status="pending", 
        order_date=date(2026,3,5), estimated_cost=45000, risk_level="High"
    )
    po2 = ProcurementOrder(
        product_id=p5.id, supplier_id=s2.id, quantity=500, status="pending", 
        order_date=date(2026,3,8), estimated_cost=12500, risk_level="Medium"
    )
    po3 = ProcurementOrder(
        product_id=p3.id, supplier_id=s2.id, quantity=250, status="approved", 
        order_date=date(2026,3,10), estimated_cost=35000, risk_level="Low"
    )
    db.add_all([po1, po2, po3])
    db.commit()

    # 5. Seed Default User
    default_user = db.query(User).filter(User.email == "admin@smartdemand.ai").first()
    if not default_user:
        admin = User(
            email="admin@smartdemand.ai",
            hashed_password=get_password_hash("admin123"),
            industry_name="Global Manufacturing Corp",
            industry_type="Manufacturing",
            manufacturing_category="Automotive",
            role="Admin"
        )
        db.add(admin)
        db.commit()
    
    logger.info("Database seeding complete!")
