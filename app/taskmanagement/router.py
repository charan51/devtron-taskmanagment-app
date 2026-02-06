from fastapi import APIRouter, HTTPException, Depends, Query, status
from typing import Optional
from datetime import datetime

from app.taskmanagement.schemas import (
    TaskCreate,
    TaskUpdate,
    TaskResponse,
    ProjectCreate,
    ProjectUpdate,
    ProjectResponse,
    TaskStatistics
)
from app.taskmanagement.service import TaskService, ProjectService
from app.core.security import get_current_user


router = APIRouter(prefix="/api/tasks", tags=["Tasks"])
project_router = APIRouter(prefix="/api/projects", tags=["Projects"])


# ============================================================================
# TASK ENDPOINTS
# ============================================================================

@router.post("/", response_model=TaskResponse, status_code=status.HTTP_201_CREATED)
async def create_task(
    data: TaskCreate,
    current_user: dict = Depends(get_current_user)
):
    """Create a new task.
    
    Requires authentication. Validates assignee and project references.
    """
    try:
        task = await TaskService.create(data, current_user["id"])
        return TaskResponse(
            _id=str(task.id),
            title=task.title,
            description=task.description,
            status=task.status,
            priority=task.priority,
            assignee_id=str(task.assignee_id) if task.assignee_id else None,
            project_id=str(task.project_id) if task.project_id else None,
            due_date=task.due_date,
            created_at=task.created_at,
            updated_at=task.updated_at,
            is_deleted=task.is_deleted
        )
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create task: {str(e)}"
        )


@router.get("/", response_model=list[TaskResponse])
async def list_tasks(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    include_deleted: bool = Query(False)
):
    """List all tasks with pagination.
    
    Optional query parameters:
    - skip: Number of records to skip (default: 0)
    - limit: Maximum number of records to return (default: 100, max: 1000)
    - include_deleted: Include soft-deleted tasks (default: false)
    """
    try:
        tasks = await TaskService.get_all(skip=skip, limit=limit, include_deleted=include_deleted)
        return [
            TaskResponse(
                _id=str(task.id),
                title=task.title,
                description=task.description,
                status=task.status,
                priority=task.priority,
                assignee_id=str(task.assignee_id) if task.assignee_id else None,
                project_id=str(task.project_id) if task.project_id else None,
                due_date=task.due_date,
                created_at=task.created_at,
                updated_at=task.updated_at,
                is_deleted=task.is_deleted
            )
            for task in tasks
        ]
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve tasks: {str(e)}"
        )


@router.get("/search", response_model=list[TaskResponse])
async def search_tasks(
    q: str = Query(..., min_length=1, description="Search query"),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000)
):
    """Search tasks by title and description.
    
    Uses MongoDB text search for efficient full-text search.
    """
    try:
        tasks = await TaskService.search(query=q, skip=skip, limit=limit)
        return [
            TaskResponse(
                _id=str(task.id),
                title=task.title,
                description=task.description,
                status=task.status,
                priority=task.priority,
                assignee_id=str(task.assignee_id) if task.assignee_id else None,
                project_id=str(task.project_id) if task.project_id else None,
                due_date=task.due_date,
                created_at=task.created_at,
                updated_at=task.updated_at,
                is_deleted=task.is_deleted
            )
            for task in tasks
        ]
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Search failed: {str(e)}"
        )


@router.get("/filter", response_model=list[TaskResponse])
async def filter_tasks(
    status: Optional[str] = Query(None, pattern="^(pending|in_progress|completed|cancelled)$"),
    priority: Optional[str] = Query(None, pattern="^(low|medium|high|urgent)$"),
    assignee_id: Optional[str] = None,
    project_id: Optional[str] = None,
    due_date_from: Optional[datetime] = None,
    due_date_to: Optional[datetime] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000)
):
    """Filter tasks by multiple criteria.
    
    Optional filters:
    - status: Task status (pending, in_progress, completed, cancelled)
    - priority: Task priority (low, medium, high, urgent)
    - assignee_id: Filter by assigned user
    - project_id: Filter by project
    - due_date_from: Filter tasks due after this date
    - due_date_to: Filter tasks due before this date
    """
    try:
        tasks = await TaskService.filter_tasks(
            status=status,
            priority=priority,
            assignee_id=assignee_id,
            project_id=project_id,
            due_date_from=due_date_from,
            due_date_to=due_date_to,
            skip=skip,
            limit=limit
        )
        return [
            TaskResponse(
                _id=str(task.id),
                title=task.title,
                description=task.description,
                status=task.status,
                priority=task.priority,
                assignee_id=str(task.assignee_id) if task.assignee_id else None,
                project_id=str(task.project_id) if task.project_id else None,
                due_date=task.due_date,
                created_at=task.created_at,
                updated_at=task.updated_at,
                is_deleted=task.is_deleted
            )
            for task in tasks
        ]
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Filter failed: {str(e)}"
        )


@router.get("/dashboard", response_model=TaskStatistics)
async def get_dashboard(
    user_id: Optional[str] = None,
    project_id: Optional[str] = None,
    current_user: dict = Depends(get_current_user)
):
    """Get task statistics for dashboard.
    
    Optional filters:
    - user_id: Get statistics for specific user's tasks
    - project_id: Get statistics for specific project's tasks
    
    If no filters provided, returns statistics for all tasks.
    """
    try:
        # If user_id not provided, use current user's ID
        if not user_id:
            user_id = current_user["id"]
        
        stats = await TaskService.get_dashboard_statistics(
            user_id=user_id,
            project_id=project_id
        )
        return stats
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve dashboard statistics: {str(e)}"
        )


@router.get("/by-assignee/{assignee_id}", response_model=list[TaskResponse])
async def get_tasks_by_assignee(assignee_id: str):
    """Get all tasks assigned to a specific user."""
    try:
        tasks = await TaskService.get_by_assignee(assignee_id)
        return [
            TaskResponse(
                _id=str(task.id),
                title=task.title,
                description=task.description,
                status=task.status,
                priority=task.priority,
                assignee_id=str(task.assignee_id) if task.assignee_id else None,
                project_id=str(task.project_id) if task.project_id else None,
                due_date=task.due_date,
                created_at=task.created_at,
                updated_at=task.updated_at,
                is_deleted=task.is_deleted
            )
            for task in tasks
        ]
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve tasks: {str(e)}"
        )


@router.get("/by-project/{project_id}", response_model=list[TaskResponse])
async def get_tasks_by_project(project_id: str):
    """Get all tasks for a specific project."""
    try:
        tasks = await TaskService.get_by_project(project_id)
        return [
            TaskResponse(
                _id=str(task.id),
                title=task.title,
                description=task.description,
                status=task.status,
                priority=task.priority,
                assignee_id=str(task.assignee_id) if task.assignee_id else None,
                project_id=str(task.project_id) if task.project_id else None,
                due_date=task.due_date,
                created_at=task.created_at,
                updated_at=task.updated_at,
                is_deleted=task.is_deleted
            )
            for task in tasks
        ]
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve tasks: {str(e)}"
        )


@router.get("/overdue", response_model=list[TaskResponse])
async def get_overdue_tasks():
    """Get all overdue tasks."""
    try:
        tasks = await TaskService.get_overdue_tasks()
        return [
            TaskResponse(
                _id=str(task.id),
                title=task.title,
                description=task.description,
                status=task.status,
                priority=task.priority,
                assignee_id=str(task.assignee_id) if task.assignee_id else None,
                project_id=str(task.project_id) if task.project_id else None,
                due_date=task.due_date,
                created_at=task.created_at,
                updated_at=task.updated_at,
                is_deleted=task.is_deleted
            )
            for task in tasks
        ]
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve overdue tasks: {str(e)}"
        )


@router.get("/{id}", response_model=TaskResponse)
async def get_task(id: str):
    """Get a specific task by ID."""
    task = await TaskService.get_by_id(id)
    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Task with ID {id} not found"
        )
    
    return TaskResponse(
        _id=str(task.id),
        title=task.title,
        description=task.description,
        status=task.status,
        priority=task.priority,
        assignee_id=str(task.assignee_id) if task.assignee_id else None,
        project_id=str(task.project_id) if task.project_id else None,
        due_date=task.due_date,
        created_at=task.created_at,
        updated_at=task.updated_at,
        is_deleted=task.is_deleted
    )


@router.put("/{id}", response_model=TaskResponse)
async def update_task(
    id: str,
    data: TaskUpdate,
    current_user: dict = Depends(get_current_user)
):
    """Update a task.
    
    Requires authentication. Validates assignee and project references if updated.
    """
    try:
        task = await TaskService.update(id, data)
        if not task:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Task with ID {id} not found"
            )
        
        return TaskResponse(
            _id=str(task.id),
            title=task.title,
            description=task.description,
            status=task.status,
            priority=task.priority,
            assignee_id=str(task.assignee_id) if task.assignee_id else None,
            project_id=str(task.project_id) if task.project_id else None,
            due_date=task.due_date,
            created_at=task.created_at,
            updated_at=task.updated_at,
            is_deleted=task.is_deleted
        )
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update task: {str(e)}"
        )


@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_task(
    id: str,
    hard_delete: bool = Query(False, description="Permanently delete the task"),
    current_user: dict = Depends(get_current_user)
):
    """Delete a task.
    
    Requires authentication.
    By default performs soft delete (sets is_deleted=true).
    Use hard_delete=true to permanently delete.
    """
    success = await TaskService.delete(id, soft_delete=not hard_delete)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Task with ID {id} not found"
        )


# ============================================================================
# PROJECT ENDPOINTS
# ============================================================================

@project_router.post("/", response_model=ProjectResponse, status_code=status.HTTP_201_CREATED)
async def create_project(
    data: ProjectCreate,
    current_user: dict = Depends(get_current_user)
):
    """Create a new project.
    
    Requires authentication. Validates owner reference.
    """
    try:
        project = await ProjectService.create(data)
        return ProjectResponse(
            _id=str(project.id),
            name=project.name,
            description=project.description,
            owner_id=str(project.owner_id),
            created_at=project.created_at,
            updated_at=project.updated_at,
            is_active=project.is_active
        )
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create project: {str(e)}"
        )


@project_router.get("/", response_model=list[ProjectResponse])
async def list_projects(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    active_only: bool = Query(True)
):
    """List all projects with pagination."""
    try:
        projects = await ProjectService.get_all(skip=skip, limit=limit, active_only=active_only)
        return [
            ProjectResponse(
                _id=str(project.id),
                name=project.name,
                description=project.description,
                owner_id=str(project.owner_id),
                created_at=project.created_at,
                updated_at=project.updated_at,
                is_active=project.is_active
            )
            for project in projects
        ]
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve projects: {str(e)}"
        )


@project_router.get("/by-owner/{owner_id}", response_model=list[ProjectResponse])
async def get_projects_by_owner(owner_id: str):
    """Get all projects owned by a specific user."""
    try:
        projects = await ProjectService.get_by_owner(owner_id)
        return [
            ProjectResponse(
                _id=str(project.id),
                name=project.name,
                description=project.description,
                owner_id=str(project.owner_id),
                created_at=project.created_at,
                updated_at=project.updated_at,
                is_active=project.is_active
            )
            for project in projects
        ]
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve projects: {str(e)}"
        )


@project_router.get("/{id}", response_model=ProjectResponse)
async def get_project(id: str):
    """Get a specific project by ID."""
    project = await ProjectService.get_by_id(id)
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Project with ID {id} not found"
        )
    
    return ProjectResponse(
        _id=str(project.id),
        name=project.name,
        description=project.description,
        owner_id=str(project.owner_id),
        created_at=project.created_at,
        updated_at=project.updated_at,
        is_active=project.is_active
    )


@project_router.get("/{id}/tasks", response_model=list[TaskResponse])
async def get_project_tasks(id: str):
    """Get all tasks for a specific project."""
    try:
        # Verify project exists
        project = await ProjectService.get_by_id(id)
        if not project:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Project with ID {id} not found"
            )
        
        tasks = await ProjectService.get_project_tasks(id)
        return [
            TaskResponse(
                _id=str(task.id),
                title=task.title,
                description=task.description,
                status=task.status,
                priority=task.priority,
                assignee_id=str(task.assignee_id) if task.assignee_id else None,
                project_id=str(task.project_id) if task.project_id else None,
                due_date=task.due_date,
                created_at=task.created_at,
                updated_at=task.updated_at,
                is_deleted=task.is_deleted
            )
            for task in tasks
        ]
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve project tasks: {str(e)}"
        )


@project_router.put("/{id}", response_model=ProjectResponse)
async def update_project(
    id: str,
    data: ProjectUpdate,
    current_user: dict = Depends(get_current_user)
):
    """Update a project.
    
    Requires authentication.
    """
    try:
        project = await ProjectService.update(id, data)
        if not project:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Project with ID {id} not found"
            )
        
        return ProjectResponse(
            _id=str(project.id),
            name=project.name,
            description=project.description,
            owner_id=str(project.owner_id),
            created_at=project.created_at,
            updated_at=project.updated_at,
            is_active=project.is_active
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update project: {str(e)}"
        )


@project_router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_project(
    id: str,
    current_user: dict = Depends(get_current_user)
):
    """Delete a project.
    
    Requires authentication.
    If project has tasks, it will be deactivated instead of deleted.
    """
    success = await ProjectService.delete(id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Project with ID {id} not found"
        )