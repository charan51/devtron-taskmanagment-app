"""
Task Schemas - Pydantic models for validation
"""
from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field


class TaskCreate(BaseModel):
    """Schema for creating Task."""
    title: str
    description: Optional[str] = None
    status: str
    priority: str
    assignee_id: Optional[str] = None
    project_id: Optional[str] = None
    due_date: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime
    is_deleted: bool
    assignee_id: Optional[str] = None
    project_id: Optional[str] = None
    task_id: Optional[List[str]] = []
    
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


class TaskUpdate(BaseModel):
    """Schema for updating Task."""
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    priority: Optional[str] = None
    assignee_id: Optional[str] = None
    project_id: Optional[str] = None
    due_date: Optional[datetime] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    is_deleted: Optional[bool] = None
    assignee_id: Optional[str] = None
    project_id: Optional[str] = None
    task_id: Optional[List[str]] = None


class TaskResponse(BaseModel):
    """Schema for Task response."""
    id: str
    title: str
    description: str
    status: str
    priority: str
    assignee_id: str
    project_id: str
    due_date: datetime
    created_at: datetime
    updated_at: datetime
    is_deleted: bool
    assignee_id: Optional[str] = None
    project_id: Optional[str] = None
    task_id: List[str] = []
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


class TaskListResponse(BaseModel):
    """Schema for paginated Task list."""
    items: List[TaskResponse]
    total: int
    page: int
    page_size: int
    pages: int
