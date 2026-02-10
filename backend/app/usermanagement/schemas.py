"""
User Schemas - Pydantic models for validation
"""
from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field


class UserCreate(BaseModel):
    """Schema for creating User."""
    email: str
    password_hash: str
    first_name: str
    last_name: str
    phone: Optional[str] = None
    role: str
    is_active: bool
    email_verified: bool
    created_at: datetime
    updated_at: datetime
    user_id: Optional[List[str]] = []
    user_id: Optional[List[str]] = []
    user_id: Optional[List[str]] = []
    user_id: Optional[List[str]] = []
    user_id: Optional[List[str]] = []
    user_id: Optional[List[str]] = []
    user_id: Optional[List[str]] = []
    
    class Config:
        json_schema_extra = {
            "example": {
                    "email": "example_email",
                    "password_hash": "example_password_hash",
                    "first_name": "example_first_name",
                    "last_name": "example_last_name",
                    "phone": "example_phone",
                    "role": "example_role",
                    "is_active": true,
                    "email_verified": true
                }
        }


class UserUpdate(BaseModel):
    """Schema for updating User."""
    email: Optional[str] = None
    password_hash: Optional[str] = None
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    phone: Optional[str] = None
    role: Optional[str] = None
    is_active: Optional[bool] = None
    email_verified: Optional[bool] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    user_id: Optional[List[str]] = None
    user_id: Optional[List[str]] = None
    user_id: Optional[List[str]] = None
    user_id: Optional[List[str]] = None
    user_id: Optional[List[str]] = None
    user_id: Optional[List[str]] = None
    user_id: Optional[List[str]] = None


class UserResponse(BaseModel):
    """Schema for User response."""
    id: str
    email: str
    password_hash: str
    first_name: str
    last_name: str
    phone: str
    role: str
    is_active: bool
    email_verified: bool
    created_at: datetime
    updated_at: datetime
    user_id: List[str] = []
    user_id: List[str] = []
    user_id: List[str] = []
    user_id: List[str] = []
    user_id: List[str] = []
    user_id: List[str] = []
    user_id: List[str] = []
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


class UserListResponse(BaseModel):
    """Schema for paginated User list."""
    items: List[UserResponse]
    total: int
    page: int
    page_size: int
    pages: int
