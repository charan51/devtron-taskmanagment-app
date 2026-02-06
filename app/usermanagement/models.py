from beanie import Document, PydanticObjectId
from pydantic import Field, EmailStr
from datetime import datetime
from typing import Optional


class User(Document):
    """User model for authentication and profile management."""
    email: EmailStr = Field(..., unique=True, index=True)
    name: str = Field(..., min_length=1, max_length=255)
    password_hash: str = Field(...)
    ssn_encrypted: str = Field(...)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    is_active: bool = Field(default=True)
    email_notifications_enabled: bool = Field(default=True)
    role: str = Field(default="user", pattern="^(user|admin|superadmin)$")

    class Settings:
        name = "users"
        indexes = [
            "email",
            "is_active",
            "role",
        ]

    class Config:
        json_schema_extra = {
            "example": {
                "email": "user@example.com",
                "name": "John Doe",
                "password_hash": "$2b$12$...",
                "ssn_encrypted": "encrypted_ssn_value",
                "is_active": True,
                "email_notifications_enabled": True,
                "role": "user"
            }
        }


class UserProfile(Document):
    """User profile with extended information."""
    user_id: PydanticObjectId = Field(..., index=True, unique=True)
    first_name: Optional[str] = Field(None, max_length=100)
    last_name: Optional[str] = Field(None, max_length=100)
    phone: Optional[str] = Field(None, pattern="^\+?[1-9]\d{1,14}$")
    avatar_url: Optional[str] = Field(None, max_length=500)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "user_profiles"
        indexes = [
            "user_id",
        ]

    class Config:
        json_schema_extra = {
            "example": {
                "user_id": "507f1f77bcf86cd799439011",
                "first_name": "John",
                "last_name": "Doe",
                "phone": "+1234567890",
                "avatar_url": "https://example.com/avatar.jpg"
            }
        }


class UserSettings(Document):
    """User preferences and settings."""
    user_id: PydanticObjectId = Field(..., index=True, unique=True)
    theme: Optional[str] = Field(default="light", pattern="^(light|dark|auto)$")
    timezone: Optional[str] = Field(default="UTC", max_length=50)
    mobile_notifications: bool = Field(default=True)
    language: Optional[str] = Field(default="en", pattern="^[a-z]{2}$")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "user_settings"
        indexes = [
            "user_id",
        ]

    class Config:
        json_schema_extra = {
            "example": {
                "user_id": "507f1f77bcf86cd799439011",
                "theme": "dark",
                "timezone": "America/New_York",
                "mobile_notifications": True,
                "language": "en"
            }
        }