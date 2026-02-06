from pydantic import BaseModel, Field, EmailStr, validator
from datetime import datetime
from typing import Optional


# User Schemas
class UserBase(BaseModel):
    """Base user schema."""
    email: EmailStr
    name: str
    role: str = "user"
    is_active: bool = True
    email_notifications_enabled: bool = True

    @validator('role')
    def validate_role(cls, v):
        allowed_roles = ['user', 'admin', 'superadmin']
        if v not in allowed_roles:
            raise ValueError(f'Role must be one of {allowed_roles}')
        return v


class UserCreate(UserBase):
    """Schema for creating a user (admin only)."""
    password: str
    ssn: str

    @validator('password')
    def validate_password(cls, v):
        if len(v) < 8:
            raise ValueError('Password must be at least 8 characters')
        return v


class UserUpdate(BaseModel):
    """Schema for updating a user (admin only)."""
    email: Optional[EmailStr] = None
    name: Optional[str] = None
    role: Optional[str] = None
    is_active: Optional[bool] = None
    email_notifications_enabled: Optional[bool] = None

    @validator('role')
    def validate_role(cls, v):
        if v is not None:
            allowed_roles = ['user', 'admin', 'superadmin']
            if v not in allowed_roles:
                raise ValueError(f'Role must be one of {allowed_roles}')
        return v


class UserResponse(BaseModel):
    """Schema for user response."""
    id: str = Field(alias="_id")
    email: EmailStr
    name: str
    role: str
    is_active: bool
    email_notifications_enabled: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        populate_by_name = True


# Task Schemas
class TaskBase(BaseModel):
    """Base task schema."""
    title: str
    description: Optional[str] = None
    status: str = "pending"
    priority: str = "medium"
    assignee_id: Optional[str] = None
    project_id: Optional[str] = None
    due_date: Optional[datetime] = None

    @validator('status')
    def validate_status(cls, v):
        allowed_statuses = ['pending', 'in_progress', 'completed', 'cancelled']
        if v not in allowed_statuses:
            raise ValueError(f'Status must be one of {allowed_statuses}')
        return v

    @validator('priority')
    def validate_priority(cls, v):
        allowed_priorities = ['low', 'medium', 'high', 'urgent']
        if v not in allowed_priorities:
            raise ValueError(f'Priority must be one of {allowed_priorities}')
        return v


class TaskUpdate(BaseModel):
    """Schema for updating a task (admin only)."""
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    priority: Optional[str] = None
    assignee_id: Optional[str] = None
    project_id: Optional[str] = None
    due_date: Optional[datetime] = None
    is_deleted: Optional[bool] = None

    @validator('status')
    def validate_status(cls, v):
        if v is not None:
            allowed_statuses = ['pending', 'in_progress', 'completed', 'cancelled']
            if v not in allowed_statuses:
                raise ValueError(f'Status must be one of {allowed_statuses}')
        return v

    @validator('priority')
    def validate_priority(cls, v):
        if v is not None:
            allowed_priorities = ['low', 'medium', 'high', 'urgent']
            if v not in allowed_priorities:
                raise ValueError(f'Priority must be one of {allowed_priorities}')
        return v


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


# AuditLog Schemas
class AuditLogCreate(BaseModel):
    """Schema for creating an audit log entry."""
    user_id: str
    action: str
    entity_type: str
    entity_id: Optional[str] = None
    old_values: Optional[str] = None
    new_values: Optional[str] = None
    ip_address: Optional[str] = None


class AuditLogResponse(BaseModel):
    """Schema for audit log response."""
    id: str = Field(alias="_id")
    user_id: str
    action: str
    entity_type: str
    entity_id: Optional[str] = None
    old_values: Optional[str] = None
    new_values: Optional[str] = None
    ip_address: Optional[str] = None
    created_at: datetime

    class Config:
        populate_by_name = True


# Dashboard Schemas
class DashboardStats(BaseModel):
    """Schema for dashboard statistics."""
    total_users: int
    active_users: int
    inactive_users: int
    total_tasks: int
    pending_tasks: int
    in_progress_tasks: int
    completed_tasks: int
    cancelled_tasks: int
    overdue_tasks: int
    high_priority_tasks: int
    recent_audit_logs: int


class StatisticsResponse(BaseModel):
    """Schema for detailed statistics response."""
    users_by_role: dict
    tasks_by_status: dict
    tasks_by_priority: dict
    user_activity: dict
    task_completion_rate: float
    average_task_completion_time: Optional[float] = None
