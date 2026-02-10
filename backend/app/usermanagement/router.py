"""
User Router - FastAPI endpoints
"""
from typing import Optional
from fastapi import APIRouter, HTTPException, Query, Depends

from app.usermanagement.models import User
from app.usermanagement.schemas import (
    UserCreate,
    UserUpdate,
    UserResponse,
    UserListResponse
)
from app.usermanagement.service import UserService
from app.core.security import get_current_user

router = APIRouter(prefix="/usermanagement", tags=["User"])


@router.post("", response_model=UserResponse, status_code=201)
async def create_user(
    data: UserCreate,
    current_user: dict = Depends(get_current_user)
):
    """Create a new user."""
    try:
        user = await UserService.create(data)
        return UserResponse.model_validate(user)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to create user: {str(e)}")


@router.get("", response_model=UserListResponse)
async def list_users(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    search: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """List users with pagination and search."""
    try:
        items, total = await UserService.list(skip=skip, limit=limit, search=search)
        
        page = (skip // limit) + 1 if limit > 0 else 1
        pages = (total + limit - 1) // limit if limit > 0 else 1
        
        return UserListResponse(
            items=[UserResponse.model_validate(item) for item in items],
            total=total,
            page=page,
            page_size=limit,
            pages=pages
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to list users: {str(e)}")


@router.get("/{id}", response_model=UserResponse)
async def get_user(
    id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get user by ID."""
    user = await UserService.get_by_id(id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return UserResponse.model_validate(user)


@router.put("/{id}", response_model=UserResponse)
async def update_user(
    id: str,
    data: UserUpdate,
    current_user: dict = Depends(get_current_user)
):
    """Update user."""
    user = await UserService.update(id, data)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return UserResponse.model_validate(user)


@router.delete("/{id}", status_code=204)
async def delete_user(
    id: str,
    current_user: dict = Depends(get_current_user)
):
    """Delete user."""
    deleted = await UserService.delete(id)
    if not deleted:
        raise HTTPException(status_code=404, detail="User not found")
    
    return None
