import os
import random
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.models.schema import Product, Inventory, Supplier

DATABASE_URL = "sqlite:////home/narashima/Desktop/techathon/backend/smartdemand.db"
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
db = SessionLocal()

suppliers = db.query(Supplier).all()
if not suppliers:
    s = Supplier(supplier_name="Dummy Supplier", lead_time_days=5, reliability_score=0.9)
    db.add(s)
    db.commit()
    db.refresh(s)
    suppliers = [s]

categories = ["Electronics", "Raw Materials", "Energy", "Materials", "Software"]
adjectives = ["Advanced", "Basic", "Industrial", "Commercial", "Heavy-Duty", "Lightweight", "Precision", "Standard"]
nouns = ["Sensors", "Valves", "Bearings", "Cables", "Transformers", "Generators", "Motors", "Compressors", "Gears", "Pistons"]

for i in range(30):
    prod_name = f"{random.choice(adjectives)} {random.choice(nouns)} {i+100}"
    p = Product(
        product_name=prod_name,
        category=random.choice(categories),
        supplier_id=random.choice(suppliers).id,
        lead_time_days=random.randint(3, 21)
    )
    db.add(p)
    db.commit()
    db.refresh(p)
    
    current_stock = random.randint(10, 5000)
    reorder = int(current_stock * random.uniform(0.5, 1.5))
    safety = int(reorder * 0.5)
    
    inv = Inventory(
        product_id=p.id,
        current_stock=current_stock,
        reorder_point=reorder,
        safety_stock=safety
    )
    db.add(inv)
    db.commit()

print("Successfully injected 30 more sample items into localhost database!")
db.close()
