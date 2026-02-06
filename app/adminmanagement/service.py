from datetime import datetime, timedelta
from typing import Optional, List, Dict, Any
from beanie import PydanticObjectId
import json

from app.adminmanagement.models import User, Task, AuditLog
from app.adminmanagement.schemas import (
    UserCreate, UserUpdate, TaskUpdate, AuditLogCreate,
    DashboardStats, StatisticsResponse
)
from app.core.security import get_password_hash, encrypt_ssn

# Cross-module imports for relationship validation
from app.usermanagement.models import UserProfile, UserSettings
from app.usermanagement.service import UserProfileService, UserSettingsService
from app.taskmanagement.models import Project as TaskProject
from app.taskmanagement.service import ProjectService as TaskProjectService
from app.projectmanagement.models import Project
from app.projectmanagement.service import ProjectService
from app.notificationmanagement.models import Notification
from app.notificationmanagement.service import NotificationService
from app.auth.models import PasswordReset
from app.auth.service import PasswordResetService
from app.helpandsupport.models import SupportTicket
from app.helpandsupport.service import SupportTicketService


class UserAdminService:
    """Service for admin user management operations."""

    @staticmethod
    async def create(data: UserCreate) -> User:
        """Create a new user (admin only)."""
        # Check if user with email already exists
        existing_user = await User.find_one(User.email == data.email)
        if existing_user:
            raise ValueError(f"User with email {data.email} already exists")

        # Hash password and encrypt SSN
        password_hash = get_password_hash(data.password)
        ssn_encrypted = encrypt_ssn(data.ssn)

        user = User(
            email=data.email,
            name=data.name,
            password_hash=password_hash,
            ssn_encrypted=ssn_encrypted,
            role=data.role,
            is_active=data.is_active,
            email_notifications_enabled=data.email_notifications_enabled
        )
        await user.insert()
        return user

    @staticmethod
    async def get_by_id(id: str) -> Optional[User]:
        """Get user by ID."""
        try:
            return await User.get(id)
        except Exception:
            return None

    @staticmethod
    async def get_all(
        skip: int = 0,
        limit: int = 100,
        role: Optional[str] = None,
        is_active: Optional[bool] = None,
        search: Optional[str] = None
    ) -> List[User]:
        """Get all users with filtering."""
        query = User.find()

        if role:
            query = query.find(User.role == role)
        if is_active is not None:
            query = query.find(User.is_active == is_active)
        if search:
            query = query.find(
                {"$or": [
                    {"email": {"$regex": search, "$options": "i"}},
                    {"name": {"$regex": search, "$options": "i"}}
                ]}
            )

        return await query.skip(skip).limit(limit).to_list()

    @staticmethod
    async def update(id: str, data: UserUpdate) -> Optional[User]:
        """Update user (admin only)."""
        user = await User.get(id)
        if not user:
            return None

        update_data = data.model_dump(exclude_unset=True)
        update_data["updated_at"] = datetime.utcnow()

        # Check email uniqueness if being updated
        if "email" in update_data:
            existing = await User.find_one(
                User.email == update_data["email"],
                User.id != PydanticObjectId(id)
            )
            if existing:
                raise ValueError(f"Email {update_data['email']} is already in use")

        await user.update({"$set": update_data})
        return await User.get(id)

    @staticmethod
    async def delete(id: str) -> bool:
        """Delete user (admin only)."""
        user = await User.get(id)
        if user:
            await user.delete()
            return True
        return False

    @staticmethod
    async def get_by_role(role: str) -> List[User]:
        """Get all users by role."""
        return await User.find(User.role == role).to_list()

    @staticmethod
    async def count_users(
        role: Optional[str] = None,
        is_active: Optional[bool] = None
    ) -> int:
        """Count users with optional filters."""
        query = User.find()
        if role:
            query = query.find(User.role == role)
        if is_active is not None:
            query = query.find(User.is_active == is_active)
        return await query.count()


class TaskAdminService:
    """Service for admin task management operations."""

    @staticmethod
    async def get_by_id(id: str) -> Optional[Task]:
        """Get task by ID."""
        try:
            return await Task.get(id)
        except Exception:
            return None

    @staticmethod
    async def get_all(
        skip: int = 0,
        limit: int = 100,
        status: Optional[str] = None,
        priority: Optional[str] = None,
        assignee_id: Optional[str] = None,
        project_id: Optional[str] = None,
        is_deleted: Optional[bool] = None,
        include_deleted: bool = False
    ) -> List[Task]:
        """Get all tasks with filtering."""
        query = Task.find()

        if not include_deleted:
            query = query.find(Task.is_deleted == False)
        elif is_deleted is not None:
            query = query.find(Task.is_deleted == is_deleted)

        if status:
            query = query.find(Task.status == status)
        if priority:
            query = query.find(Task.priority == priority)
        if assignee_id:
            query = query.find(Task.assignee_id == PydanticObjectId(assignee_id))
        if project_id:
            query = query.find(Task.project_id == PydanticObjectId(project_id))

        return await query.skip(skip).limit(limit).to_list()

    @staticmethod
    async def update(id: str, data: TaskUpdate) -> Optional[Task]:
        """Update task (admin only)."""
        task = await Task.get(id)
        if not task:
            return None

        # Validate assignee exists if being updated
        if data.assignee_id:
            assignee = await UserAdminService.get_by_id(data.assignee_id)
            if not assignee:
                raise ValueError(f"Assignee user {data.assignee_id} not found")

        # Validate project exists if being updated
        if data.project_id:
            try:
                project = await ProjectService.get_by_id(data.project_id)
                if not project:
                    raise ValueError(f"Project {data.project_id} not found")
            except Exception:
                raise ValueError(f"Project {data.project_id} not found")

        update_data = data.model_dump(exclude_unset=True)
        update_data["updated_at"] = datetime.utcnow()

        # Convert string IDs to ObjectId if present
        if "assignee_id" in update_data and update_data["assignee_id"]:
            update_data["assignee_id"] = PydanticObjectId(update_data["assignee_id"])
        if "project_id" in update_data and update_data["project_id"]:
            update_data["project_id"] = PydanticObjectId(update_data["project_id"])

        await task.update({"$set": update_data})
        return await Task.get(id)

    @staticmethod
    async def delete(id: str, soft_delete: bool = True) -> bool:
        """Delete task (admin only)."""
        task = await Task.get(id)
        if not task:
            return False

        if soft_delete:
            await task.update({"$set": {"is_deleted": True, "updated_at": datetime.utcnow()}})
        else:
            await task.delete()
        return True

    @staticmethod
    async def restore(id: str) -> Optional[Task]:
        """Restore soft-deleted task."""
        task = await Task.get(id)
        if task and task.is_deleted:
            await task.update({"$set": {"is_deleted": False, "updated_at": datetime.utcnow()}})
            return await Task.get(id)
        return None

    @staticmethod
    async def count_tasks(
        status: Optional[str] = None,
        priority: Optional[str] = None,
        is_deleted: bool = False
    ) -> int:
        """Count tasks with optional filters."""
        query = Task.find(Task.is_deleted == is_deleted)
        if status:
            query = query.find(Task.status == status)
        if priority:
            query = query.find(Task.priority == priority)
        return await query.count()

    @staticmethod
    async def get_overdue_tasks() -> List[Task]:
        """Get all overdue tasks."""
        now = datetime.utcnow()
        return await Task.find(
            Task.is_deleted == False,
            Task.status.not_in(["completed", "cancelled"]),
            Task.due_date < now
        ).to_list()


class AuditLogService:
    """Service for audit log operations."""

    @staticmethod
    async def create(data: AuditLogCreate) -> AuditLog:
        """Create audit log entry."""
        # Validate user exists
        user = await UserAdminService.get_by_id(data.user_id)
        if not user:
            raise ValueError(f"User {data.user_id} not found")

        audit_log = AuditLog(
            user_id=PydanticObjectId(data.user_id),
            action=data.action,
            entity_type=data.entity_type,
            entity_id=PydanticObjectId(data.entity_id) if data.entity_id else None,
            old_values=data.old_values,
            new_values=data.new_values,
            ip_address=data.ip_address
        )
        await audit_log.insert()
        return audit_log

    @staticmethod
    async def get_by_id(id: str) -> Optional[AuditLog]:
        """Get audit log by ID."""
        try:
            return await AuditLog.get(id)
        except Exception:
            return None

    @staticmethod
    async def get_all(
        skip: int = 0,
        limit: int = 100,
        user_id: Optional[str] = None,
        action: Optional[str] = None,
        entity_type: Optional[str] = None,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None
    ) -> List[AuditLog]:
        """Get all audit logs with filtering."""
        query = AuditLog.find()

        if user_id:
            query = query.find(AuditLog.user_id == PydanticObjectId(user_id))
        if action:
            query = query.find(AuditLog.action == action)
        if entity_type:
            query = query.find(AuditLog.entity_type == entity_type)
        if start_date:
            query = query.find(AuditLog.created_at >= start_date)
        if end_date:
            query = query.find(AuditLog.created_at <= end_date)

        return await query.sort(-AuditLog.created_at).skip(skip).limit(limit).to_list()

    @staticmethod
    async def get_by_user(user_id: str, limit: int = 100) -> List[AuditLog]:
        """Get audit logs for a specific user."""
        return await AuditLog.find(
            AuditLog.user_id == PydanticObjectId(user_id)
        ).sort(-AuditLog.created_at).limit(limit).to_list()

    @staticmethod
    async def get_by_entity(entity_type: str, entity_id: str) -> List[AuditLog]:
        """Get audit logs for a specific entity."""
        return await AuditLog.find(
            AuditLog.entity_type == entity_type,
            AuditLog.entity_id == PydanticObjectId(entity_id)
        ).sort(-AuditLog.created_at).to_list()

    @staticmethod
    async def count_logs(
        user_id: Optional[str] = None,
        action: Optional[str] = None,
        start_date: Optional[datetime] = None
    ) -> int:
        """Count audit logs with optional filters."""
        query = AuditLog.find()
        if user_id:
            query = query.find(AuditLog.user_id == PydanticObjectId(user_id))
        if action:
            query = query.find(AuditLog.action == action)
        if start_date:
            query = query.find(AuditLog.created_at >= start_date)
        return await query.count()


class DashboardService:
    """Service for admin dashboard statistics."""

    @staticmethod
    async def get_dashboard_stats() -> DashboardStats:
        """Get comprehensive dashboard statistics."""
        # User statistics
        total_users = await UserAdminService.count_users()
        active_users = await UserAdminService.count_users(is_active=True)
        inactive_users = await UserAdminService.count_users(is_active=False)

        # Task statistics
        total_tasks = await TaskAdminService.count_tasks()
        pending_tasks = await TaskAdminService.count_tasks(status="pending")
        in_progress_tasks = await TaskAdminService.count_tasks(status="in_progress")
        completed_tasks = await TaskAdminService.count_tasks(status="completed")
        cancelled_tasks = await TaskAdminService.count_tasks(status="cancelled")
        high_priority_tasks = await TaskAdminService.count_tasks(priority="high")
        
        # Overdue tasks
        overdue_tasks_list = await TaskAdminService.get_overdue_tasks()
        overdue_tasks = len(overdue_tasks_list)

        # Recent audit logs (last 24 hours)
        yesterday = datetime.utcnow() - timedelta(days=1)
        recent_audit_logs = await AuditLogService.count_logs(start_date=yesterday)

        return DashboardStats(
            total_users=total_users,
            active_users=active_users,
            inactive_users=inactive_users,
            total_tasks=total_tasks,
            pending_tasks=pending_tasks,
            in_progress_tasks=in_progress_tasks,
            completed_tasks=completed_tasks,
            cancelled_tasks=cancelled_tasks,
            overdue_tasks=overdue_tasks,
            high_priority_tasks=high_priority_tasks,
            recent_audit_logs=recent_audit_logs
        )

    @staticmethod
    async def get_statistics() -> StatisticsResponse:
        """Get detailed statistics for reporting."""
        # Users by role
        users_by_role = {}
        for role in ["user", "admin", "superadmin"]:
            count = await UserAdminService.count_users(role=role)
            users_by_role[role] = count

        # Tasks by status
        tasks_by_status = {}
        for status in ["pending", "in_progress", "completed", "cancelled"]:
            count = await TaskAdminService.count_tasks(status=status)
            tasks_by_status[status] = count

        # Tasks by priority
        tasks_by_priority = {}
        for priority in ["low", "medium", "high", "urgent"]:
            count = await TaskAdminService.count_tasks(priority=priority)
            tasks_by_priority[priority] = count

        # User activity (last 7 days)
        week_ago = datetime.utcnow() - timedelta(days=7)
        user_activity = {}
        for action in ["login", "create", "update", "delete"]:
            count = await AuditLogService.count_logs(action=action, start_date=week_ago)
            user_activity[action] = count

        # Task completion rate
        total_tasks = await TaskAdminService.count_tasks()
        completed_tasks = await TaskAdminService.count_tasks(status="completed")
        task_completion_rate = (completed_tasks / total_tasks * 100) if total_tasks > 0 else 0.0

        # Average task completion time (simplified - would need more complex query in production)
        average_task_completion_time = None  # Placeholder for complex calculation

        return StatisticsResponse(
            users_by_role=users_by_role,
            tasks_by_status=tasks_by_status,
            tasks_by_priority=tasks_by_priority,
            user_activity=user_activity,
            task_completion_rate=round(task_completion_rate, 2),
            average_task_completion_time=average_task_completion_time
        )
