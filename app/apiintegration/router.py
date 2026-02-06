"""
Task Router - FastAPI endpoints
"""
from typing import Optional
from fastapi import APIRouter, HTTPException, Query, Depends

from app.apiintegration.models import Task
from app.apiintegration.schemas import (
    TaskCreate,
    TaskUpdate,
    TaskResponse,
    TaskListResponse
)
from app.apiintegration.service import TaskService
from app.core.security import get_current_user

router = APIRouter(prefix="/apiintegration", tags=["Task"])


@router.post("", response_model=TaskResponse, status_code=201)
async def create_task(
    data: TaskCreate,
    current_user: dict = Depends(get_current_user)
):
    """Create a new task."""
    try:
        task = await TaskService.create(data)
        return TaskResponse.model_validate(task)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to create task: {str(e)}")


@router.get("", response_model=TaskListResponse)
async def list_tasks(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    search: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """List tasks with pagination and search."""
    try:
        items, total = await TaskService.list(skip=skip, limit=limit, search=search)
        
        page = (skip // limit) + 1 if limit > 0 else 1
        pages = (total + limit - 1) // limit if limit > 0 else 1
        
        return TaskListResponse(
            items=[TaskResponse.model_validate(item) for item in items],
            total=total,
            page=page,
            page_size=limit,
            pages=pages
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to list tasks: {str(e)}")


@router.get("/{id}", response_model=TaskResponse)
async def get_task(
    id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get task by ID."""
    task = await TaskService.get_by_id(id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    return TaskResponse.model_validate(task)


@router.put("/{id}", response_model=TaskResponse)
async def update_task(
    id: str,
    data: TaskUpdate,
    current_user: dict = Depends(get_current_user)
):
    """Update task."""
    task = await TaskService.update(id, data)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    return TaskResponse.model_validate(task)


@router.delete("/{id}", status_code=204)
async def delete_task(
    id: str,
    current_user: dict = Depends(get_current_user)
):
    """Delete task."""
    deleted = await TaskService.delete(id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Task not found")
    
    return None
