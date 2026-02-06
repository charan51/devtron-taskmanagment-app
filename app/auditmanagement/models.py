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
    user_id: str  # Reference to User
    action: str  # Action performed
    entity_type: str  # Type of entity affected
    entity_id: Optional[str] = None  # ID of affected entity
    old_values: Optional[str] = None  # JSON of old values
    new_values: Optional[str] = None  # JSON of new values
    ip_address: Optional[str] = None  # User IP address
    created_at: datetime  # Log creation timestamp
    user_id: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Settings:
        name = "auditmanagement"
        
    class Config:
        json_schema_extra = {
            "example": {
                    "user_id": "example_user_id",
                    "action": "example_action",
                    "entity_type": "example_entity_type",
                    "entity_id": "example_entity_id",
                    "old_values": "example_old_values",
                    "new_values": "example_new_values",
                    "ip_address": "example_ip_address"
                }
        }
