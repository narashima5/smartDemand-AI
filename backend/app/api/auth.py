from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from datetime import timedelta
from pydantic import BaseModel, EmailStr

from ..database.connection import get_db
from ..models.schema import User
from ..core.security import (
    verify_password,
    get_password_hash,
    create_access_token,
    ACCESS_TOKEN_EXPIRE_MINUTES
)
from ..services.email_service import send_login_email

router = APIRouter(prefix="/api/auth", tags=["auth"])

# Pydantic Schemas
class UserCreate(BaseModel):
    email: EmailStr
    password: str
    industry_name: str
    industry_type: str
    manufacturing_category: str

class Token(BaseModel):
    access_token: str
    token_type: str
    user: dict

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

@router.post("/register", response_model=Token)
def register(user_in: UserCreate, db: Session = Depends(get_db)):
    # Check if user exists
    user = db.query(User).filter(User.email == user_in.email).first()
    if user:
        raise HTTPException(
            status_code=400,
            detail="The user with this username already exists in the system.",
        )
    
    # Create new user
    user = User(
        email=user_in.email,
        hashed_password=get_password_hash(user_in.password),
        industry_name=user_in.industry_name,
        industry_type=user_in.industry_type,
        manufacturing_category=user_in.manufacturing_category
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    
    # Generate Token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.email}, expires_delta=access_token_expires
    )
    
    return {
        "access_token": access_token, 
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "email": user.email,
            "industryName": user.industry_name,
            "industryType": user.industry_type,
            "role": user.role
        }
    }

@router.post("/login", response_model=Token)
def login(login_req: LoginRequest, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    # Authenticate User
    user = db.query(User).filter(User.email == login_req.email).first()
    if not user or not verify_password(login_req.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
        
    # Generate Token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.email}, expires_delta=access_token_expires
    )
    
    # Dispatch login notification email
    background_tasks.add_task(send_login_email, user.email)
    
    return {
        "access_token": access_token, 
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "email": user.email,
            "industryName": user.industry_name,
            "industryType": user.industry_type,
            "role": user.role
        }
    }
