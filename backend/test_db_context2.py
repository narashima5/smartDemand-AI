import sys
import os

# Add backend directory to path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.database.connection import SessionLocal
from app.services.ai_service import get_database_context
import traceback

def test_context():
    db = SessionLocal()
    try:
        context = get_database_context(db)
        print("--- CONTEXT ---")
        print(context)
        print("--- END CONTEXT ---")
    except Exception as e:
        print("EXCEPTION OCCURRED")
        traceback.print_exc()
    finally:
        db.close()

if __name__ == "__main__":
    test_context()
