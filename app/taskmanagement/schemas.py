from pydantic import BaseModel, Field, field_validator
from datetime import datetime
from typing import Optional


# Task Schemas
class TaskCreate(BaseModel):
    """Schema for creating a new task."""
    
    title: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = Field(None, max_length=2000)
    status: str = Field(default="pending", pattern="^(pending|in_progress|completed|cancelled)$")
    priority: str = Field(default="medium", pattern="^(low|medium|high|urgent)$")
    assignee_id: Optional[str] = None
    project_id: Optional[str] = None
    due_date: Optional[datetime] = None
    
    @field_validator('due_date')
    @classmethod
    def validate_due_date(cls, v):
        if v and v < datetime.utcnow():
            raise ValueError('Due date cannot be in the past')
        return v

    class Config:
        json_schema_extra = {
            "example": {
                "title": "Implement user authentication",
                "description": "Add JWT-based authentication to the API",
                "status": "pending",
                "priority": "high",
                "assignee_id": "507f1f77bcf86cd799439011",
                "project_id": "507f1f77bcf86cd799439012",
                "due_date": "2024-12-31T23:59:59Z"
            }
        }


class TaskUpdate(BaseModel):
    """Schema for updating an existing task."""
    
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = Field(None, max_length=2000)
    status: Optional[str] = Field(None, pattern="^(pending|in_progress|completed|cancelled)$")
    priority: Optional[str] = Field(None, pattern="^(low|medium|high|urgent)$")
    assignee_id: Optional[str] = None
    project_id: Optional[str] = None
    due_date: Optional[datetime] = None
    
    @field_validator('due_date')
    @classmethod
    def validate_due_date(cls, v):
        if v and v < datetime.utcnow():
            raise ValueError('Due date cannot be in the past')
        return v

    class Config:
        json_schema_extra = {
            "example": {
                "status": "in_progress",
                "priority": "urgent"
            }
        }


class TaskResponse(BaseModel):
    """Schema for task response."""
    
    id: str = Field(alias="_id")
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
    
    class Config:
        populate_by_name = True
        json_schema_extra = {
            "example": {
                "_id": "507f1f77bcf86cd799439011",
                "title": "Implement user authentication",
                "description": "Add JWT-based authentication to the API",
                "status": "in_progress",
                "priority": "high",
                "assignee_id": "507f1f77bcf86cd799439011",
                "project_id": "507f1f77bcf86cd799439012",
                "due_date": "2024-12-31T23:59:59Z",
                "created_at": "2024-01-01T00:00:00Z",
                "updated_at": "2024-01-02T00:00:00Z",
                "is_deleted": False
            }
        }


# Project Schemas
class ProjectCreate(BaseModel):
    """Schema for creating a new project."""
    
    name: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = Field(None, max_length=2000)
    owner_id: str = Field(...)
    
    class Config:
        json_schema_extra = {
            "example": {
                "name": "Website Redesign",
                "description": "Complete redesign of company website",
                "owner_id": "507f1f77bcf86cd799439011"
            }
        }


class ProjectUpdate(BaseModel):
    """Schema for updating an existing project."""
    
    name: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = Field(None, max_length=2000)
    is_active: Optional[bool] = None
    
    class Config:
        json_schema_extra = {
            "example": {
                "name": "Website Redesign v2",
                "is_active": True
            }
        }


class ProjectResponse(BaseModel):
    """Schema for project response."""
    
    id: str = Field(alias="_id")
    name: str
    description: Optional[str] = None
    owner_id: str
    created_at: datetime
    updated_at: datetime
    is_active: bool
    
    class Config:
        populate_by_name = True
        json_schema_extra = {
            "example": {
                "_id": "507f1f77bcf86cd799439012",
                "name": "Website Redesign",
                "description": "Complete redesign of company website",
                "owner_id": "507f1f77bcf86cd799439011",
                "created_at": "2024-01-01T00:00:00Z",
                "updated_at": "2024-01-02T00:00:00Z",
                "is_active": True
            }
        }


# Dashboard Schemas
class TaskStatistics(BaseModel):
    """Schema for task statistics in dashboard."""
    
    total_tasks: int
    pending_tasks: int
    in_progress_tasks: int
    completed_tasks: int
    cancelled_tasks: int
    overdue_tasks: int
    tasks_by_priority: dict[str, int]
    tasks_by_project: dict[str, int]
    
    class Config:
        json_schema_extra = {
            "example": {
                "total_tasks": 100,
                "pending_tasks": 25,
                "in_progress_tasks": 40,
                "completed_tasks": 30,
                "cancelled_tasks": 5,
                "overdue_tasks": 10,
                "tasks_by_priority": {
                    "low": 20,
                    "medium": 40,
                    "high": 30,
                    "urgent": 10
                },
                "tasks_by_project": {
                    "507f1f77bcf86cd799439012": 50,
                    "507f1f77bcf86cd799439013": 30
                }
            }
        }