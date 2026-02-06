"""
Notification Model - Beanie ODM
"""
from datetime import datetime
from typing import Optional, List
from beanie import Document
from pydantic import Field
from bson import ObjectId


class Notification(Document):
    """Notification document model."""
    user_id: str  # Reference to User
    task_id: Optional[str] = None  # Reference to Task
    type: str  # Notification type (email/in-app)
    message: str  # Notification message
    is_read: bool  # Read status
    created_at: datetime  # Notification creation timestamp
    sent_at: Optional[datetime] = None  # Notification sent timestamp
    user_id: Optional[str] = None
    task_id: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Settings:
        name = "notificationmanagement"
        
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
