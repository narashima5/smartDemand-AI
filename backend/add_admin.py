import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.models.schema import User
from app.core.security import get_password_hash

DATABASE_URL = "sqlite:////home/narashima/Desktop/techathon/backend/smartdemand.db"
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
db = SessionLocal()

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
    print("Admin user created!")
else:
    print("Admin already exists.")
db.close()
