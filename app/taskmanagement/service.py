from datetime import datetime
from typing import Optional
from beanie import PydanticObjectId
from beanie.operators import In, RegEx, And, Or

from app.taskmanagement.models import Task, Project
from app.taskmanagement.schemas import (
    TaskCreate,
    TaskUpdate,
    ProjectCreate,
    ProjectUpdate,
    TaskStatistics
)

# Cross-module imports for relationship validation
from app.auth.models import User
from app.auth.service import UserService


class TaskService:
    """Service layer for Task operations with business logic."""
    
    @staticmethod
    async def create(data: TaskCreate, current_user_id: str) -> Task:
        """Create a new task with validation of foreign key references."""
        
        # Validate assignee exists if provided
        if data.assignee_id:
            try:
                assignee = await User.get(PydanticObjectId(data.assignee_id))
                if not assignee:
                    raise ValueError(f"Assignee with ID {data.assignee_id} not found")
            except Exception as e:
                raise ValueError(f"Invalid assignee_id: {str(e)}")
        
        # Validate project exists if provided
        if data.project_id:
            try:
                project = await Project.get(PydanticObjectId(data.project_id))
                if not project:
                    raise ValueError(f"Project with ID {data.project_id} not found")
                if not project.is_active:
                    raise ValueError(f"Cannot assign task to inactive project")
            except Exception as e:
                raise ValueError(f"Invalid project_id: {str(e)}")
        
        # Create task
        task_data = data.model_dump(exclude_unset=True)
        if data.assignee_id:
            task_data["assignee_id"] = PydanticObjectId(data.assignee_id)
        if data.project_id:
            task_data["project_id"] = PydanticObjectId(data.project_id)
        
        task = Task(**task_data)
        await task.insert()
        
        return task
    
    @staticmethod
    async def get_by_id(id: str) -> Optional[Task]:
        """Get a task by ID, excluding soft-deleted tasks."""
        try:
            task = await Task.get(PydanticObjectId(id))
            if task and not task.is_deleted:
                return task
            return None
        except Exception:
            return None
    
    @staticmethod
    async def get_all(
        skip: int = 0,
        limit: int = 100,
        include_deleted: bool = False
    ) -> list[Task]:
        """Get all tasks with pagination."""
        query = Task.find()
        if not include_deleted:
            query = query.find(Task.is_deleted == False)
        
        return await query.skip(skip).limit(limit).to_list()
    
    @staticmethod
    async def update(id: str, data: TaskUpdate) -> Optional[Task]:
        """Update a task with validation of foreign key references."""
        task = await TaskService.get_by_id(id)
        if not task:
            return None
        
        update_data = data.model_dump(exclude_unset=True)
        
        # Validate assignee exists if being updated
        if "assignee_id" in update_data and update_data["assignee_id"]:
            try:
                assignee = await User.get(PydanticObjectId(update_data["assignee_id"]))
                if not assignee:
                    raise ValueError(f"Assignee with ID {update_data['assignee_id']} not found")
                update_data["assignee_id"] = PydanticObjectId(update_data["assignee_id"])
            except Exception as e:
                raise ValueError(f"Invalid assignee_id: {str(e)}")
        
        # Validate project exists if being updated
        if "project_id" in update_data and update_data["project_id"]:
            try:
                project = await Project.get(PydanticObjectId(update_data["project_id"]))
                if not project:
                    raise ValueError(f"Project with ID {update_data['project_id']} not found")
                if not project.is_active:
                    raise ValueError(f"Cannot assign task to inactive project")
                update_data["project_id"] = PydanticObjectId(update_data["project_id"])
            except Exception as e:
                raise ValueError(f"Invalid project_id: {str(e)}")
        
        update_data["updated_at"] = datetime.utcnow()
        
        await task.update({"$set": update_data})
        return await TaskService.get_by_id(id)
    
    @staticmethod
    async def delete(id: str, soft_delete: bool = True) -> bool:
        """Delete a task (soft delete by default)."""
        task = await TaskService.get_by_id(id)
        if not task:
            return False
        
        if soft_delete:
            task.is_deleted = True
            task.updated_at = datetime.utcnow()
            await task.save()
        else:
            await task.delete()
        
        return True
    
    @staticmethod
    async def search(
        query: str,
        skip: int = 0,
        limit: int = 100
    ) -> list[Task]:
        """Search tasks by title and description using text search."""
        if not query:
            return await TaskService.get_all(skip=skip, limit=limit)
        
        # Use MongoDB text search
        tasks = await Task.find(
            {"$text": {"$search": query}, "is_deleted": False}
        ).skip(skip).limit(limit).to_list()
        
        return tasks
    
    @staticmethod
    async def filter_tasks(
        status: Optional[str] = None,
        priority: Optional[str] = None,
        assignee_id: Optional[str] = None,
        project_id: Optional[str] = None,
        due_date_from: Optional[datetime] = None,
        due_date_to: Optional[datetime] = None,
        skip: int = 0,
        limit: int = 100
    ) -> list[Task]:
        """Filter tasks by multiple criteria."""
        filters = {"is_deleted": False}
        
        if status:
            filters["status"] = status
        
        if priority:
            filters["priority"] = priority
        
        if assignee_id:
            try:
                filters["assignee_id"] = PydanticObjectId(assignee_id)
            except Exception:
                raise ValueError(f"Invalid assignee_id: {assignee_id}")
        
        if project_id:
            try:
                filters["project_id"] = PydanticObjectId(project_id)
            except Exception:
                raise ValueError(f"Invalid project_id: {project_id}")
        
        # Date range filtering
        if due_date_from or due_date_to:
            date_filter = {}
            if due_date_from:
                date_filter["$gte"] = due_date_from
            if due_date_to:
                date_filter["$lte"] = due_date_to
            filters["due_date"] = date_filter
        
        return await Task.find(filters).skip(skip).limit(limit).to_list()
    
    @staticmethod
    async def get_dashboard_statistics(
        user_id: Optional[str] = None,
        project_id: Optional[str] = None
    ) -> TaskStatistics:
        """Get task statistics for dashboard."""
        filters = {"is_deleted": False}
        
        # Filter by user if provided
        if user_id:
            try:
                filters["assignee_id"] = PydanticObjectId(user_id)
            except Exception:
                raise ValueError(f"Invalid user_id: {user_id}")
        
        # Filter by project if provided
        if project_id:
            try:
                filters["project_id"] = PydanticObjectId(project_id)
            except Exception:
                raise ValueError(f"Invalid project_id: {project_id}")
        
        # Get all tasks matching filters
        tasks = await Task.find(filters).to_list()
        
        # Calculate statistics
        total_tasks = len(tasks)
        pending_tasks = sum(1 for t in tasks if t.status == "pending")
        in_progress_tasks = sum(1 for t in tasks if t.status == "in_progress")
        completed_tasks = sum(1 for t in tasks if t.status == "completed")
        cancelled_tasks = sum(1 for t in tasks if t.status == "cancelled")
        
        # Calculate overdue tasks
        now = datetime.utcnow()
        overdue_tasks = sum(
            1 for t in tasks
            if t.due_date and t.due_date < now and t.status not in ["completed", "cancelled"]
        )
        
        # Tasks by priority
        tasks_by_priority = {
            "low": sum(1 for t in tasks if t.priority == "low"),
            "medium": sum(1 for t in tasks if t.priority == "medium"),
            "high": sum(1 for t in tasks if t.priority == "high"),
            "urgent": sum(1 for t in tasks if t.priority == "urgent"),
        }
        
        # Tasks by project
        tasks_by_project = {}
        for task in tasks:
            if task.project_id:
                project_id_str = str(task.project_id)
                tasks_by_project[project_id_str] = tasks_by_project.get(project_id_str, 0) + 1
        
        return TaskStatistics(
            total_tasks=total_tasks,
            pending_tasks=pending_tasks,
            in_progress_tasks=in_progress_tasks,
            completed_tasks=completed_tasks,
            cancelled_tasks=cancelled_tasks,
            overdue_tasks=overdue_tasks,
            tasks_by_priority=tasks_by_priority,
            tasks_by_project=tasks_by_project
        )
    
    @staticmethod
    async def get_by_assignee(assignee_id: str) -> list[Task]:
        """Get all tasks assigned to a specific user."""
        try:
            return await Task.find(
                Task.assignee_id == PydanticObjectId(assignee_id),
                Task.is_deleted == False
            ).to_list()
        except Exception:
            raise ValueError(f"Invalid assignee_id: {assignee_id}")
    
    @staticmethod
    async def get_by_project(project_id: str) -> list[Task]:
        """Get all tasks for a specific project."""
        try:
            return await Task.find(
                Task.project_id == PydanticObjectId(project_id),
                Task.is_deleted == False
            ).to_list()
        except Exception:
            raise ValueError(f"Invalid project_id: {project_id}")
    
    @staticmethod
    async def get_overdue_tasks() -> list[Task]:
        """Get all overdue tasks."""
        now = datetime.utcnow()
        return await Task.find(
            Task.due_date < now,
            Task.status.not_in(["completed", "cancelled"]),
            Task.is_deleted == False
        ).to_list()


class ProjectService:
    """Service layer for Project operations with business logic."""
    
    @staticmethod
    async def create(data: ProjectCreate) -> Project:
        """Create a new project with validation of owner."""
        
        # Validate owner exists
        try:
            owner = await User.get(PydanticObjectId(data.owner_id))
            if not owner:
                raise ValueError(f"Owner with ID {data.owner_id} not found")
        except Exception as e:
            raise ValueError(f"Invalid owner_id: {str(e)}")
        
        # Create project
        project_data = data.model_dump()
        project_data["owner_id"] = PydanticObjectId(data.owner_id)
        
        project = Project(**project_data)
        await project.insert()
        
        return project
    
    @staticmethod
    async def get_by_id(id: str) -> Optional[Project]:
        """Get a project by ID."""
        try:
            return await Project.get(PydanticObjectId(id))
        except Exception:
            return None
    
    @staticmethod
    async def get_all(
        skip: int = 0,
        limit: int = 100,
        active_only: bool = True
    ) -> list[Project]:
        """Get all projects with pagination."""
        query = Project.find()
        if active_only:
            query = query.find(Project.is_active == True)
        
        return await query.skip(skip).limit(limit).to_list()
    
    @staticmethod
    async def update(id: str, data: ProjectUpdate) -> Optional[Project]:
        """Update a project."""
        project = await ProjectService.get_by_id(id)
        if not project:
            return None
        
        update_data = data.model_dump(exclude_unset=True)
        update_data["updated_at"] = datetime.utcnow()
        
        await project.update({"$set": update_data})
        return await ProjectService.get_by_id(id)
    
    @staticmethod
    async def delete(id: str) -> bool:
        """Delete a project and optionally handle related tasks."""
        project = await ProjectService.get_by_id(id)
        if not project:
            return False
        
        # Check if project has tasks
        tasks = await TaskService.get_by_project(id)
        if tasks:
            # Deactivate project instead of deleting if it has tasks
            project.is_active = False
            project.updated_at = datetime.utcnow()
            await project.save()
        else:
            await project.delete()
        
        return True
    
    @staticmethod
    async def get_by_owner(owner_id: str) -> list[Project]:
        """Get all projects owned by a specific user."""
        try:
            return await Project.find(
                Project.owner_id == PydanticObjectId(owner_id)
            ).to_list()
        except Exception:
            raise ValueError(f"Invalid owner_id: {owner_id}")
    
    @staticmethod
    async def get_project_tasks(project_id: str) -> list[Task]:
        """Get all tasks for a specific project."""
        return await TaskService.get_by_project(project_id)