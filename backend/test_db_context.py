import asyncio
from app.database.connection import SessionLocal
from app.services.ai_service import get_database_context

db = SessionLocal()
try:
    context = get_database_context(db)
    print("FINISHED CONTEXT FETCH")
    print(context)
except Exception as e:
    print(f"FAILED: {e}")
finally:
    db.close()
