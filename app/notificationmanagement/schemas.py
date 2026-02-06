"""
Notification Schemas - Pydantic models for validation
"""
from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field


class NotificationCreate(BaseModel):
    """Schema for creating Notification."""
    user_id: str
    task_id: Optional[str] = None
    type: str
    message: str
    is_read: bool
    created_at: datetime
    sent_at: Optional[datetime] = None
    user_id: Optional[str] = None
    task_id: Optional[str] = None
    
    class Config:
        json_schema_extra = {
            "example": {
                    "user_id": "example_user_id",
                    "task_id": "example_task_id",
                    "type": "example_type",
                    "message": "example_message",
                    "is_read": true,
                    "sent_at": "2024-01-01T00:00:00Z"
                }
        }


class NotificationUpdate(BaseModel):
    """Schema for updating Notification."""
    user_id: Optional[str] = None
    task_id: Optional[str] = None
    type: Optional[str] = None
    message: Optional[str] = None
    is_read: Optional[bool] = None
    created_at: Optional[datetime] = None
    sent_at: Optional[datetime] = None
    user_id: Optional[str] = None
    task_id: Optional[str] = None


class NotificationResponse(BaseModel):
    """Schema for Notification response."""
    id: str
    user_id: str
    task_id: str
    type: str
    message: str
    is_read: bool
    created_at: datetime
    sent_at: datetime
    user_id: Optional[str] = None
    task_id: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


class NotificationListResponse(BaseModel):
    """Schema for paginated Notification list."""
    items: List[NotificationResponse]
    total: int
    page: int
    page_size: int
    pages: int
