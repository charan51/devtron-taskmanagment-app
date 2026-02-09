"""
User Model - Beanie ODM
"""
from datetime import datetime
from typing import Optional, List
from beanie import Document
from pydantic import Field
from bson import ObjectId


class User(Document):
    """User document model."""
    email: str  # User email address (unique)
    password_hash: str  # Hashed password
    first_name: str  # User first name
    last_name: str  # User last name
    phone: Optional[str] = None  # User phone number
    role: str  # User role (Admin, Customer, Guest)
    is_active: bool  # Account active status
    email_verified: bool  # Email verification status
    created_at: datetime  # Account creation timestamp
    updated_at: datetime  # Last update timestamp
    user_id: Optional[List[str]] = []
    user_id: Optional[List[str]] = []
    user_id: Optional[List[str]] = []
    user_id: Optional[List[str]] = []
    user_id: Optional[List[str]] = []
    user_id: Optional[List[str]] = []
    user_id: Optional[List[str]] = []
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Settings:
        name = "usermanagement"
        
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
