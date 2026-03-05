from sqlalchemy import Column, Integer, String, Float, Date, ForeignKey
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
from app.database.connection import Base

class Supplier(Base):
    __tablename__ = "suppliers"

    id = Column(Integer, primary_key=True, index=True)
    supplier_name = Column(String, index=True)
    lead_time_days = Column(Integer)
    reliability_score = Column(Float)
    
    products = relationship("Product", back_populates="supplier")

class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    product_name = Column(String, index=True)
    category = Column(String)
    supplier_id = Column(Integer, ForeignKey("suppliers.id"))
    lead_time_days = Column(Integer)
    
    supplier = relationship("Supplier", back_populates="products")
    sales = relationship("SalesData", back_populates="product")
    inventory = relationship("Inventory", uselist=False, back_populates="product")
    forecasts = relationship("ForecastResult", back_populates="product")

class SalesData(Base):
    __tablename__ = "sales_data"

    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"))
    date = Column(Date, index=True)
    quantity_sold = Column(Integer)

    product = relationship("Product", back_populates="sales")

class Inventory(Base):
    __tablename__ = "inventory"

    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"), unique=True)
    current_stock = Column(Integer)
    reorder_point = Column(Integer)
    safety_stock = Column(Integer)

    product = relationship("Product", back_populates="inventory")

class ForecastResult(Base):
    __tablename__ = "forecast_results"

    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"))
    predicted_demand = Column(Float)
    forecast_date = Column(Date, index=True)
    model_used = Column(String)

    product = relationship("Product", back_populates="forecasts")

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    
    # Enterprise profile fields
    industry_name = Column(String)
    industry_type = Column(String)
    manufacturing_category = Column(String)
    
    # Internal usage
    is_active = Column(Integer, default=1)
    role = Column(String, default="Admin")

class ProcurementOrder(Base):
    __tablename__ = "procurement_orders"

    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"))
    supplier_id = Column(Integer, ForeignKey("suppliers.id"))
    quantity = Column(Integer)
    status = Column(String, default="pending") # pending, approved
    order_date = Column(Date)
    estimated_cost = Column(Float)
    risk_level = Column(String) # High, Medium, Low
    
    product = relationship("Product")
    supplier = relationship("Supplier")
