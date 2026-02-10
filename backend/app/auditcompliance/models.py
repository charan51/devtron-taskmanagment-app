"""
AuditLog Model - Beanie ODM
"""
from datetime import datetime
from typing import Optional, List
from beanie import Document
from pydantic import Field
from bson import ObjectId


class AuditLog(Document):
    """AuditLog document model."""
    user_id: str  # Foreign key to User
    action_type: str  # Type of action performed
    resource_type: str  # Type of resource affected
    resource_id: Optional[int] = None  # ID of affected resource
    old_values: Optional[str] = None  # Old values JSON
    new_values: Optional[str] = None  # New values JSON
    ip_address: str  # Client IP address
    user_agent: str  # Client user agent
    created_at: datetime  # Log creation timestamp
    user_id: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Settings:
        name = "auditcompliance"
        
    class Config:
        json_schema_extra = {
            "example": {
                    "user_id": "example_user_id",
                    "action_type": "example_action_type",
                    "resource_type": "example_resource_type",
                    "resource_id": 1,
                    "old_values": "example_old_values",
                    "new_values": "example_new_values",
                    "ip_address": "example_ip_address",
                    "user_agent": "example_user_agent"
                }
        }
