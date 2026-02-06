from beanie import Document, PydanticObjectId
from pydantic import Field, EmailStr
from datetime import datetime
from typing import Optional


class User(Document):
    """User model for admin management."""
    email: EmailStr
    name: str
    password_hash: str
    ssn_encrypted: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    is_active: bool = True
    email_notifications_enabled: bool = True
    role: str = "user"  # user, admin, superadmin

    class Settings:
        name = "users"
        indexes = [
            "email",
            "role",
            "is_active",
            "created_at"
        ]


class Task(Document):
    """Task model for admin management."""
    title: str
    description: Optional[str] = None
    status: str = "pending"  # pending, in_progress, completed, cancelled
    priority: str = "medium"  # low, medium, high, urgent
    assignee_id: Optional[PydanticObjectId] = None
    project_id: Optional[PydanticObjectId] = None
    due_date: Optional[datetime] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    is_deleted: bool = False

    class Settings:
        name = "tasks"
        indexes = [
            "status",
            "priority",
            "assignee_id",
            "project_id",
            "due_date",
            "is_deleted",
            "created_at"
        ]


class AuditLog(Document):
    """Audit log model for tracking all admin actions."""
    user_id: PydanticObjectId
    action: str  # create, update, delete, login, logout, etc.
    entity_type: str  # user, task, project, etc.
    entity_id: Optional[PydanticObjectId] = None
    old_values: Optional[str] = None  # JSON string of old values
    new_values: Optional[str] = None  # JSON string of new values
    ip_address: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "audit_logs"
        indexes = [
            "user_id",
            "action",
            "entity_type",
            "entity_id",
            "created_at"
        ]
