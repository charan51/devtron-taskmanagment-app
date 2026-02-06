"""
Project Model - Beanie ODM
"""
from datetime import datetime
from typing import Optional, List
from beanie import Document
from pydantic import Field
from bson import ObjectId


class Project(Document):
    """Project document model."""
    name: str  # Project name
    description: Optional[str] = None  # Project description
    owner_id: str  # Reference to User who owns project
    created_at: datetime  # Project creation timestamp
    updated_at: datetime  # Last update timestamp
    is_active: bool  # Project active status
    owner_id: Optional[str] = None
    project_id: Optional[List[str]] = []
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Settings:
        name = "projectmanagement"
        
    class Config:
        json_schema_extra = {
            "example": {
                    "name": "example_name",
                    "description": "example_description",
                    "owner_id": "example_owner_id",
                    "is_active": true
                }
        }
