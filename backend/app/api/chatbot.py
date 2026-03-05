from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel

from ..database.connection import get_db
from ..services.ai_service import ask_chatbot

router = APIRouter(prefix="/api/chatbot", tags=["chatbot"])

class ChatRequest(BaseModel):
    message: str

@router.post("/ask")
def chat_with_ai(payload: ChatRequest, db: Session = Depends(get_db)):
    """
    Endpoint for the frontend chatbot widget to send user questions to the AI.
    """
    if not payload.message:
        raise HTTPException(status_code=400, detail="Message cannot be empty")
        
    answer = ask_chatbot(payload.message, db)
    
    return {
        "reply": answer
    }
