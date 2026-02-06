from beanie import Document, PydanticObjectId
from pydantic import Field
from datetime import datetime
from typing import Optional


class Task(Document):
    """Task model for task management system."""
    
    title: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = Field(None, max_length=2000)
    status: str = Field(..., pattern="^(pending|in_progress|completed|cancelled)$")
    priority: str = Field(..., pattern="^(low|medium|high|urgent)$")
    assignee_id: Optional[PydanticObjectId] = None
    project_id: Optional[PydanticObjectId] = None
    due_date: Optional[datetime] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    is_deleted: bool = Field(default=False)
    
    class Settings:
        name = "tasks"
        indexes = [
            "assignee_id",
            "project_id",
            "status",
            "priority",
            "due_date",
            "is_deleted",
            [("title", "text"), ("description", "text")],  # Text search index
        ]

    class Config:
        json_schema_extra = {
            "example": {
                "title": "Implement user authentication",
                "description": "Add JWT-based authentication to the API",
                "status": "in_progress",
                "priority": "high",
                "assignee_id": "507f1f77bcf86cd799439011",
                "project_id": "507f1f77bcf86cd799439012",
                "due_date": "2024-12-31T23:59:59Z"
            }
        }


class Project(Document):
    """Project model for organizing tasks."""
    
    name: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = Field(None, max_length=2000)
    owner_id: PydanticObjectId = Field(...)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    is_active: bool = Field(default=True)
    
    class Settings:
        name = "projects"
        indexes = [
            "owner_id",
            "is_active",
            [("name", "text"), ("description", "text")],  # Text search index
        ]

    class Config:
        json_schema_extra = {
            "example": {
                "name": "Website Redesign",
                "description": "Complete redesign of company website",
                "owner_id": "507f1f77bcf86cd799439011"
            }
        }