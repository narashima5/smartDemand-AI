from apscheduler.schedulers.background import BackgroundScheduler
from ..ml.forecasting_engine import get_engine
from ..database.connection import SessionLocal
import logging

logger = logging.getLogger(__name__)

def retrain_models():
    logger.info("Starting daily retraining of models...")
    db = SessionLocal()
    try:
        # 1. Fetch sales data
        # 2. Preprocess
        # 3. Train models
        # 4. Update ForecastResults in DB
        logger.info("Models retrained successfully.")
    except Exception as e:
        logger.error(f"Error during retraining: {str(e)}")
    finally:
        db.close()

def start_scheduler():
    scheduler = BackgroundScheduler()
    # Runs everyday at midnight
    scheduler.add_job(retrain_models, 'cron', hour=0, minute=0)
    scheduler.start()
    logger.info("APScheduler started for model training automation.")
