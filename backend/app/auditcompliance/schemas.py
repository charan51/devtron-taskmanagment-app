"""
AuditLog Schemas - Pydantic models for validation
"""
from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field


class AuditLogCreate(BaseModel):
    """Schema for creating AuditLog."""
    user_id: str
    action_type: str
    resource_type: str
    resource_id: Optional[int] = None
    old_values: Optional[str] = None
    new_values: Optional[str] = None
    ip_address: str
    user_agent: str
    created_at: datetime
    user_id: Optional[str] = None
    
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


class AuditLogUpdate(BaseModel):
    """Schema for updating AuditLog."""
    user_id: Optional[str] = None
    action_type: Optional[str] = None
    resource_type: Optional[str] = None
    resource_id: Optional[int] = None
    old_values: Optional[str] = None
    new_values: Optional[str] = None
    ip_address: Optional[str] = None
    user_agent: Optional[str] = None
    created_at: Optional[datetime] = None
    user_id: Optional[str] = None


class AuditLogResponse(BaseModel):
    """Schema for AuditLog response."""
    id: str
    user_id: str
    action_type: str
    resource_type: str
    resource_id: int
    old_values: str
    new_values: str
    ip_address: str
    user_agent: str
    created_at: datetime
    user_id: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


class AuditLogListResponse(BaseModel):
    """Schema for paginated AuditLog list."""
    items: List[AuditLogResponse]
    total: int
    page: int
    page_size: int
    pages: int
