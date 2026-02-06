from pydantic import BaseModel, Field, EmailStr, field_validator
from datetime import datetime
from typing import Optional
import re


# User Schemas
class UserBase(BaseModel):
    """Base user schema with common fields."""
    email: EmailStr
    name: str = Field(..., min_length=1, max_length=255)


class UserCreate(UserBase):
    """Schema for creating a new user."""
    password: str = Field(..., min_length=8, max_length=128)
    ssn: str = Field(..., min_length=9, max_length=11)
    role: str = Field(default="user", pattern="^(user|admin|superadmin)$")

    @field_validator('password')
    @classmethod
    def validate_password(cls, v: str) -> str:
        if len(v) < 8:
            raise ValueError('Password must be at least 8 characters long')
        if not re.search(r'[A-Z]', v):
            raise ValueError('Password must contain at least one uppercase letter')
        if not re.search(r'[a-z]', v):
            raise ValueError('Password must contain at least one lowercase letter')
        if not re.search(r'\d', v):
            raise ValueError('Password must contain at least one digit')
        if not re.search(r'[!@#$%^&*(),.?":{}|<>]', v):
            raise ValueError('Password must contain at least one special character')
        return v

    @field_validator('ssn')
    @classmethod
    def validate_ssn(cls, v: str) -> str:
        # Remove hyphens if present
        ssn_clean = v.replace('-', '')
        if not re.match(r'^\d{9}$', ssn_clean):
            raise ValueError('SSN must be 9 digits')
        return ssn_clean


class UserUpdate(BaseModel):
    """Schema for updating user information."""
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    email_notifications_enabled: Optional[bool] = None
    is_active: Optional[bool] = None


class UserResponse(BaseModel):
    """Schema for user response."""
    id: str = Field(alias="_id")
    email: EmailStr
    name: str
    created_at: datetime
    updated_at: datetime
    is_active: bool
    email_notifications_enabled: bool
    role: str

    class Config:
        populate_by_name = True
        json_schema_extra = {
            "example": {
                "_id": "507f1f77bcf86cd799439011",
                "email": "user@example.com",
                "name": "John Doe",
                "created_at": "2024-01-01T00:00:00Z",
                "updated_at": "2024-01-01T00:00:00Z",
                "is_active": True,
                "email_notifications_enabled": True,
                "role": "user"
            }
        }


# UserProfile Schemas
class UserProfileBase(BaseModel):
    """Base user profile schema."""
    first_name: Optional[str] = Field(None, max_length=100)
    last_name: Optional[str] = Field(None, max_length=100)
    phone: Optional[str] = None
    avatar_url: Optional[str] = Field(None, max_length=500)

    @field_validator('phone')
    @classmethod
    def validate_phone(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and not re.match(r'^\+?[1-9]\d{1,14}$', v):
            raise ValueError('Invalid phone number format. Use E.164 format (e.g., +1234567890)')
        return v


class UserProfileCreate(UserProfileBase):
    """Schema for creating a user profile."""
    pass


class UserProfileUpdate(UserProfileBase):
    """Schema for updating a user profile."""
    pass


class UserProfileResponse(UserProfileBase):
    """Schema for user profile response."""
    id: str = Field(alias="_id")
    user_id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        populate_by_name = True
        json_schema_extra = {
            "example": {
                "_id": "507f1f77bcf86cd799439011",
                "user_id": "507f1f77bcf86cd799439012",
                "first_name": "John",
                "last_name": "Doe",
                "phone": "+1234567890",
                "avatar_url": "https://example.com/avatar.jpg",
                "created_at": "2024-01-01T00:00:00Z",
                "updated_at": "2024-01-01T00:00:00Z"
            }
        }


# UserSettings Schemas
class UserSettingsBase(BaseModel):
    """Base user settings schema."""
    theme: Optional[str] = Field(None, pattern="^(light|dark|auto)$")
    timezone: Optional[str] = Field(None, max_length=50)
    mobile_notifications: Optional[bool] = None
    language: Optional[str] = Field(None, pattern="^[a-z]{2}$")


class UserSettingsCreate(UserSettingsBase):
    """Schema for creating user settings."""
    pass


class UserSettingsUpdate(UserSettingsBase):
    """Schema for updating user settings."""
    pass


class UserSettingsResponse(BaseModel):
    """Schema for user settings response."""
    id: str = Field(alias="_id")
    user_id: str
    theme: str
    timezone: str
    mobile_notifications: bool
    language: str
    created_at: datetime
    updated_at: datetime

    class Config:
        populate_by_name = True
        json_schema_extra = {
            "example": {
                "_id": "507f1f77bcf86cd799439011",
                "user_id": "507f1f77bcf86cd799439012",
                "theme": "dark",
                "timezone": "America/New_York",
                "mobile_notifications": True,
                "language": "en",
                "created_at": "2024-01-01T00:00:00Z",
                "updated_at": "2024-01-01T00:00:00Z"
            }
        }