"""
Project Router - FastAPI endpoints
"""
from typing import Optional
from fastapi import APIRouter, HTTPException, Query, Depends

from app.projectmanagement.models import Project
from app.projectmanagement.schemas import (
    ProjectCreate,
    ProjectUpdate,
    ProjectResponse,
    ProjectListResponse
)
from app.projectmanagement.service import ProjectService
from app.core.security import get_current_user

router = APIRouter(prefix="/projectmanagement", tags=["Project"])


@router.post("", response_model=ProjectResponse, status_code=201)
async def create_project(
    data: ProjectCreate,
    current_user: dict = Depends(get_current_user)
):
    """Create a new project."""
    try:
        project = await ProjectService.create(data)
        return ProjectResponse.model_validate(project)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to create project: {str(e)}")


@router.get("", response_model=ProjectListResponse)
async def list_projects(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    search: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """List projects with pagination and search."""
    try:
        items, total = await ProjectService.list(skip=skip, limit=limit, search=search)
        
        page = (skip // limit) + 1 if limit > 0 else 1
        pages = (total + limit - 1) // limit if limit > 0 else 1
        
        return ProjectListResponse(
            items=[ProjectResponse.model_validate(item) for item in items],
            total=total,
            page=page,
            page_size=limit,
            pages=pages
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to list projects: {str(e)}")


@router.get("/{id}", response_model=ProjectResponse)
async def get_project(
    id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get project by ID."""
    project = await ProjectService.get_by_id(id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    return ProjectResponse.model_validate(project)


@router.put("/{id}", response_model=ProjectResponse)
async def update_project(
    id: str,
    data: ProjectUpdate,
    current_user: dict = Depends(get_current_user)
):
    """Update project."""
    project = await ProjectService.update(id, data)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    return ProjectResponse.model_validate(project)


@router.delete("/{id}", status_code=204)
async def delete_project(
    id: str,
    current_user: dict = Depends(get_current_user)
):
    """Delete project."""
    deleted = await ProjectService.delete(id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Project not found")
    
    return None
