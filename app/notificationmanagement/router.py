"""
Notification Router - FastAPI endpoints
"""
from typing import Optional
from fastapi import APIRouter, HTTPException, Query, Depends

from app.notificationmanagement.models import Notification
from app.notificationmanagement.schemas import (
    NotificationCreate,
    NotificationUpdate,
    NotificationResponse,
    NotificationListResponse
)
from app.notificationmanagement.service import NotificationService
from app.core.security import get_current_user

router = APIRouter(prefix="/notificationmanagement", tags=["Notification"])


@router.post("", response_model=NotificationResponse, status_code=201)
async def create_notification(
    data: NotificationCreate,
    current_user: dict = Depends(get_current_user)
):
    """Create a new notification."""
    try:
        notification = await NotificationService.create(data)
        return NotificationResponse.model_validate(notification)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to create notification: {str(e)}")


@router.get("", response_model=NotificationListResponse)
async def list_notifications(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    search: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user)
):
    """List notifications with pagination and search."""
    try:
        items, total = await NotificationService.list(skip=skip, limit=limit, search=search)
        
        page = (skip // limit) + 1 if limit > 0 else 1
        pages = (total + limit - 1) // limit if limit > 0 else 1
        
        return NotificationListResponse(
            items=[NotificationResponse.model_validate(item) for item in items],
            total=total,
            page=page,
            page_size=limit,
            pages=pages
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to list notifications: {str(e)}")


@router.get("/{id}", response_model=NotificationResponse)
async def get_notification(
    id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get notification by ID."""
    notification = await NotificationService.get_by_id(id)
    if not notification:
        raise HTTPException(status_code=404, detail="Notification not found")
    
    return NotificationResponse.model_validate(notification)


@router.put("/{id}", response_model=NotificationResponse)
async def update_notification(
    id: str,
    data: NotificationUpdate,
    current_user: dict = Depends(get_current_user)
):
    """Update notification."""
    notification = await NotificationService.update(id, data)
    if not notification:
        raise HTTPException(status_code=404, detail="Notification not found")
    
    return NotificationResponse.model_validate(notification)


@router.delete("/{id}", status_code=204)
async def delete_notification(
    id: str,
    current_user: dict = Depends(get_current_user)
):
    """Delete notification."""
    deleted = await NotificationService.delete(id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Notification not found")
    
    return None
