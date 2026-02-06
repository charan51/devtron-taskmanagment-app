"""
Project Schemas - Pydantic models for validation
"""
from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field


class ProjectCreate(BaseModel):
    """Schema for creating Project."""
    name: str
    description: Optional[str] = None
    owner_id: str
    created_at: datetime
    updated_at: datetime
    is_active: bool
    owner_id: Optional[str] = None
    project_id: Optional[List[str]] = []
    
    class Config:
        json_schema_extra = {
            "example": {
                    "name": "example_name",
                    "description": "example_description",
                    "owner_id": "example_owner_id",
                    "is_active": true
                }
        }


class ProjectUpdate(BaseModel):
    """Schema for updating Project."""
    name: Optional[str] = None
    description: Optional[str] = None
    owner_id: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    is_active: Optional[bool] = None
    owner_id: Optional[str] = None
    project_id: Optional[List[str]] = None


class ProjectResponse(BaseModel):
    """Schema for Project response."""
    id: str
    name: str
    description: str
    owner_id: str
    created_at: datetime
    updated_at: datetime
    is_active: bool
    owner_id: Optional[str] = None
    project_id: List[str] = []
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


class ProjectListResponse(BaseModel):
    """Schema for paginated Project list."""
    items: List[ProjectResponse]
    total: int
    page: int
    page_size: int
    pages: int
