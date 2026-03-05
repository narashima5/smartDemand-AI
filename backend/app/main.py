from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import logging

from app.api.endpoints import router as endpoints_router
from app.api.analytics import router as analytics_router
from app.api.auth import router as auth_router
from app.api.notifications import router as notifications_router
from app.api.inventory import router as inventory_router
from app.api.procurement import router as procurement_router
from app.api.chatbot import router as chatbot_router
from app.services.training_scheduler import start_scheduler
from app.services.db_seeder import seed_database
from app.database.connection import engine, SessionLocal
from app.models.schema import Base

import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup actions
    logger.info("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    
    # Run DB Seeder
    logger.info("Initializing database with test data...")
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()
        
    start_scheduler()
    yield
    # Shutdown actions
    pass

app = FastAPI(
    title="SmartDemand AI",
    description="Machine learning powered backend for material demand prediction and inventory optimization",
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware for frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
        "http://localhost:5175",
        "http://127.0.0.1:5175"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(endpoints_router)
app.include_router(analytics_router)
app.include_router(auth_router)
app.include_router(notifications_router)
app.include_router(inventory_router)
app.include_router(procurement_router)
app.include_router(chatbot_router)

@app.get("/")
def read_root():
    return {"message": "Welcome to SmartDemand AI API - Backend is running!"}
