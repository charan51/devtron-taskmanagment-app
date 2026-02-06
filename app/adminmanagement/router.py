from fastapi import APIRouter, HTTPException, Depends, Query, Request
from typing import Optional, List
from datetime import datetime
import json

from app.adminmanagement.schemas import (
    UserCreate, UserUpdate, UserResponse,
    TaskUpdate, TaskResponse,
    AuditLogResponse, AuditLogCreate,
    DashboardStats, StatisticsResponse
)
from app.adminmanagement.service import (
    UserAdminService, TaskAdminService,
    AuditLogService, DashboardService
)
from app.core.security import get_current_user, require_admin
from app.adminmanagement.models import User

router = APIRouter(prefix="/api/admin", tags=["Admin Management"])


# Helper function to create audit log
async def create_audit_log(
    user_id: str,
    action: str,
    entity_type: str,
    entity_id: Optional[str] = None,
    old_values: Optional[dict] = None,
    new_values: Optional[dict] = None,
    ip_address: Optional[str] = None
):
    """Helper to create audit log entries."""
    try:
        audit_data = AuditLogCreate(
            user_id=user_id,
            action=action,
            entity_type=entity_type,
            entity_id=entity_id,
            old_values=json.dumps(old_values) if old_values else None,
            new_values=json.dumps(new_values) if new_values else None,
            ip_address=ip_address
        )
        await AuditLogService.create(audit_data)
    except Exception as e:
        # Log error but don't fail the main operation
        print(f"Failed to create audit log: {e}")


# Dashboard Endpoints
@router.get("/dashboard", response_model=DashboardStats)
async def get_dashboard(
    current_user: User = Depends(require_admin)
):
    """Get admin dashboard statistics."""
    try:
        stats = await DashboardService.get_dashboard_stats()
        return stats
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/statistics", response_model=StatisticsResponse)
async def get_statistics(
    current_user: User = Depends(require_admin)
):
    """Get detailed statistics for reporting."""
    try:
        stats = await DashboardService.get_statistics()
        return stats
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# User Management Endpoints
@router.get("/users", response_model=List[UserResponse])
async def list_users(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    role: Optional[str] = Query(None),
    is_active: Optional[bool] = Query(None),
    search: Optional[str] = Query(None),
    current_user: User = Depends(require_admin)
):
    """List all users with filtering options."""
    try:
        users = await UserAdminService.get_all(
            skip=skip,
            limit=limit,
            role=role,
            is_active=is_active,
            search=search
        )
        return users
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/users/{id}", response_model=UserResponse)
async def get_user(
    id: str,
    current_user: User = Depends(require_admin)
):
    """Get user by ID."""
    user = await UserAdminService.get_by_id(id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


@router.post("/users", response_model=UserResponse, status_code=201)
async def create_user(
    data: UserCreate,
    request: Request,
    current_user: User = Depends(require_admin)
):
    """Create a new user (admin only)."""
    try:
        user = await UserAdminService.create(data)
        
        # Create audit log
        await create_audit_log(
            user_id=str(current_user.id),
            action="create",
            entity_type="user",
            entity_id=str(user.id),
            new_values={"email": user.email, "role": user.role},
            ip_address=request.client.host if request.client else None
        )
        
        return user
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/users/{id}", response_model=UserResponse)
async def update_user(
    id: str,
    data: UserUpdate,
    request: Request,
    current_user: User = Depends(require_admin)
):
    """Update user (admin only)."""
    try:
        # Get old values for audit
        old_user = await UserAdminService.get_by_id(id)
        if not old_user:
            raise HTTPException(status_code=404, detail="User not found")
        
        old_values = {
            "email": old_user.email,
            "role": old_user.role,
            "is_active": old_user.is_active
        }
        
        user = await UserAdminService.update(id, data)
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        # Create audit log
        new_values = data.model_dump(exclude_unset=True)
        await create_audit_log(
            user_id=str(current_user.id),
            action="update",
            entity_type="user",
            entity_id=id,
            old_values=old_values,
            new_values=new_values,
            ip_address=request.client.host if request.client else None
        )
        
        return user
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/users/{id}", status_code=204)
async def delete_user(
    id: str,
    request: Request,
    current_user: User = Depends(require_admin)
):
    """Delete user (admin only)."""
    try:
        # Get user for audit
        user = await UserAdminService.get_by_id(id)
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        # Prevent self-deletion
        if str(user.id) == str(current_user.id):
            raise HTTPException(status_code=400, detail="Cannot delete your own account")
        
        old_values = {"email": user.email, "role": user.role}
        
        success = await UserAdminService.delete(id)
        if not success:
            raise HTTPException(status_code=404, detail="User not found")
        
        # Create audit log
        await create_audit_log(
            user_id=str(current_user.id),
            action="delete",
            entity_type="user",
            entity_id=id,
            old_values=old_values,
            ip_address=request.client.host if request.client else None
        )
        
        return None
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# Task Management Endpoints
@router.get("/tasks", response_model=List[TaskResponse])
async def list_tasks(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    status: Optional[str] = Query(None),
    priority: Optional[str] = Query(None),
    assignee_id: Optional[str] = Query(None),
    project_id: Optional[str] = Query(None),
    include_deleted: bool = Query(False),
    current_user: User = Depends(require_admin)
):
    """List all tasks with filtering options."""
    try:
        tasks = await TaskAdminService.get_all(
            skip=skip,
            limit=limit,
            status=status,
            priority=priority,
            assignee_id=assignee_id,
            project_id=project_id,
            include_deleted=include_deleted
        )
        return tasks
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/tasks/{id}", response_model=TaskResponse)
async def get_task(
    id: str,
    current_user: User = Depends(require_admin)
):
    """Get task by ID."""
    task = await TaskAdminService.get_by_id(id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return task


@router.put("/tasks/{id}", response_model=TaskResponse)
async def update_task(
    id: str,
    data: TaskUpdate,
    request: Request,
    current_user: User = Depends(require_admin)
):
    """Update task (admin only)."""
    try:
        # Get old values for audit
        old_task = await TaskAdminService.get_by_id(id)
        if not old_task:
            raise HTTPException(status_code=404, detail="Task not found")
        
        old_values = {
            "status": old_task.status,
            "priority": old_task.priority,
            "assignee_id": str(old_task.assignee_id) if old_task.assignee_id else None
        }
        
        task = await TaskAdminService.update(id, data)
        if not task:
            raise HTTPException(status_code=404, detail="Task not found")
        
        # Create audit log
        new_values = data.model_dump(exclude_unset=True)
        await create_audit_log(
            user_id=str(current_user.id),
            action="update",
            entity_type="task",
            entity_id=id,
            old_values=old_values,
            new_values=new_values,
            ip_address=request.client.host if request.client else None
        )
        
        return task
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/tasks/{id}", status_code=204)
async def delete_task(
    id: str,
    request: Request,
    soft_delete: bool = Query(True),
    current_user: User = Depends(require_admin)
):
    """Delete task (admin only). Supports soft delete."""
    try:
        # Get task for audit
        task = await TaskAdminService.get_by_id(id)
        if not task:
            raise HTTPException(status_code=404, detail="Task not found")
        
        old_values = {
            "title": task.title,
            "status": task.status,
            "is_deleted": task.is_deleted
        }
        
        success = await TaskAdminService.delete(id, soft_delete=soft_delete)
        if not success:
            raise HTTPException(status_code=404, detail="Task not found")
        
        # Create audit log
        await create_audit_log(
            user_id=str(current_user.id),
            action="soft_delete" if soft_delete else "delete",
            entity_type="task",
            entity_id=id,
            old_values=old_values,
            ip_address=request.client.host if request.client else None
        )
        
        return None
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/tasks/{id}/restore", response_model=TaskResponse)
async def restore_task(
    id: str,
    request: Request,
    current_user: User = Depends(require_admin)
):
    """Restore a soft-deleted task."""
    try:
        task = await TaskAdminService.restore(id)
        if not task:
            raise HTTPException(status_code=404, detail="Task not found or not deleted")
        
        # Create audit log
        await create_audit_log(
            user_id=str(current_user.id),
            action="restore",
            entity_type="task",
            entity_id=id,
            new_values={"is_deleted": False},
            ip_address=request.client.host if request.client else None
        )
        
        return task
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# Audit Log Endpoints
@router.get("/audit-logs", response_model=List[AuditLogResponse])
async def list_audit_logs(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    user_id: Optional[str] = Query(None),
    action: Optional[str] = Query(None),
    entity_type: Optional[str] = Query(None),
    start_date: Optional[datetime] = Query(None),
    end_date: Optional[datetime] = Query(None),
    current_user: User = Depends(require_admin)
):
    """List audit logs with filtering options."""
    try:
        logs = await AuditLogService.get_all(
            skip=skip,
            limit=limit,
            user_id=user_id,
            action=action,
            entity_type=entity_type,
            start_date=start_date,
            end_date=end_date
        )
        return logs
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/audit-logs/{id}", response_model=AuditLogResponse)
async def get_audit_log(
    id: str,
    current_user: User = Depends(require_admin)
):
    """Get audit log by ID."""
    log = await AuditLogService.get_by_id(id)
    if not log:
        raise HTTPException(status_code=404, detail="Audit log not found")
    return log


@router.get("/audit-logs/user/{user_id}", response_model=List[AuditLogResponse])
async def get_user_audit_logs(
    user_id: str,
    limit: int = Query(100, ge=1, le=1000),
    current_user: User = Depends(require_admin)
):
    """Get audit logs for a specific user."""
    try:
        logs = await AuditLogService.get_by_user(user_id, limit=limit)
        return logs
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/audit-logs/entity/{entity_type}/{entity_id}", response_model=List[AuditLogResponse])
async def get_entity_audit_logs(
    entity_type: str,
    entity_id: str,
    current_user: User = Depends(require_admin)
):
    """Get audit logs for a specific entity."""
    try:
        logs = await AuditLogService.get_by_entity(entity_type, entity_id)
        return logs
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
