"""
Task Model - Beanie ODM
"""
from datetime import datetime
from typing import Optional, List
from beanie import Document
from pydantic import Field
from bson import ObjectId


class Task(Document):
    """Task document model."""
    title: str  # Task title
    description: Optional[str] = None  # Task description
    status: str  # Task status (pending/in-progress/completed)
    priority: str  # Task priority (low/medium/high)
    assignee_id: Optional[str] = None  # Reference to User assigned to task
    project_id: Optional[str] = None  # Reference to Project
    due_date: Optional[datetime] = None  # Task due date
    created_at: datetime  # Task creation timestamp
    updated_at: datetime  # Last update timestamp
    is_deleted: bool  # Soft delete flag
    assignee_id: Optional[str] = None
    project_id: Optional[str] = None
    task_id: Optional[List[str]] = []
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Settings:
        name = "apiintegration"
        
    class Config:
        json_schema_extra = {
            "example": {
                    "title": "example_title",
                    "description": "example_description",
                    "status": "example_status",
                    "priority": "example_priority",
                    "assignee_id": "example_assignee_id",
                    "project_id": "example_project_id",
                    "due_date": "2024-01-01T00:00:00Z",
                    "is_deleted": true
                }
        }
