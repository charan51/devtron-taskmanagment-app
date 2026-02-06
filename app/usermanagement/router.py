from fastapi import APIRouter, HTTPException, Depends, status, Query
from typing import Optional

from app.usermanagement.schemas import (
    UserResponse,
    UserUpdate,
    UserProfileResponse,
    UserProfileUpdate,
    UserSettingsResponse,
    UserSettingsUpdate,
)
from app.usermanagement.service import (
    UserService,
    UserProfileService,
    UserSettingsService,
)
from app.core.security import get_current_user
from app.usermanagement.models import User

router = APIRouter(prefix="/api/users", tags=["User Management"])


# User Profile Endpoints
@router.get(
    "/profile",
    response_model=UserProfileResponse,
    summary="Get current user's profile",
    description="Retrieve the profile information for the currently authenticated user.",
)
async def get_current_user_profile(
    current_user: User = Depends(get_current_user),
):
    """Get the current user's profile."""
    profile = await UserProfileService.get_by_user_id(str(current_user.id))
    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile not found",
        )
    return profile


@router.put(
    "/profile",
    response_model=UserProfileResponse,
    summary="Update current user's profile",
    description="Update the profile information for the currently authenticated user.",
)
async def update_current_user_profile(
    data: UserProfileUpdate,
    current_user: User = Depends(get_current_user),
):
    """Update the current user's profile."""
    profile = await UserProfileService.update(str(current_user.id), data)
    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile not found",
        )
    return profile


@router.delete(
    "/profile",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete current user's account",
    description="Permanently delete the current user's account, profile, and settings. This action cannot be undone.",
)
async def delete_current_user_account(
    current_user: User = Depends(get_current_user),
):
    """Delete the current user's account and all associated data."""
    success = await UserService.delete(str(current_user.id))
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )
    return None


# User Settings Endpoints
@router.get(
    "/settings",
    response_model=UserSettingsResponse,
    summary="Get current user's settings",
    description="Retrieve the settings and preferences for the currently authenticated user.",
)
async def get_current_user_settings(
    current_user: User = Depends(get_current_user),
):
    """Get the current user's settings."""
    settings = await UserSettingsService.get_by_user_id(str(current_user.id))
    if not settings:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Settings not found",
        )
    return settings


@router.put(
    "/settings",
    response_model=UserSettingsResponse,
    summary="Update current user's settings",
    description="Update the settings and preferences for the currently authenticated user.",
)
async def update_current_user_settings(
    data: UserSettingsUpdate,
    current_user: User = Depends(get_current_user),
):
    """Update the current user's settings."""
    settings = await UserSettingsService.update(str(current_user.id), data)
    if not settings:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Settings not found",
        )
    return settings


@router.post(
    "/settings/reset",
    response_model=UserSettingsResponse,
    summary="Reset current user's settings to defaults",
    description="Reset all settings to their default values for the currently authenticated user.",
)
async def reset_current_user_settings(
    current_user: User = Depends(get_current_user),
):
    """Reset the current user's settings to default values."""
    settings = await UserSettingsService.reset_to_defaults(str(current_user.id))
    if not settings:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Settings not found",
        )
    return settings


# Admin User Management Endpoints
@router.get(
    "/",
    response_model=list[UserResponse],
    summary="List all users (Admin)",
    description="Retrieve a list of all users with optional filtering. Requires admin privileges.",
)
async def list_users(
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(100, ge=1, le=1000, description="Maximum number of records to return"),
    is_active: Optional[bool] = Query(None, description="Filter by active status"),
    role: Optional[str] = Query(None, description="Filter by role"),
    current_user: User = Depends(get_current_user),
):
    """List all users with optional filtering (admin only)."""
    if current_user.role not in ["admin", "superadmin"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access this resource",
        )
    
    users = await UserService.get_all(
        skip=skip,
        limit=limit,
        is_active=is_active,
        role=role,
    )
    return users


@router.get(
    "/{user_id}",
    response_model=UserResponse,
    summary="Get user by ID (Admin)",
    description="Retrieve a specific user by their ID. Requires admin privileges.",
)
async def get_user(
    user_id: str,
    current_user: User = Depends(get_current_user),
):
    """Get a specific user by ID (admin only)."""
    if current_user.role not in ["admin", "superadmin"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access this resource",
        )
    
    user = await UserService.get_by_id(user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )
    return user


@router.put(
    "/{user_id}",
    response_model=UserResponse,
    summary="Update user by ID (Admin)",
    description="Update a specific user's information. Requires admin privileges.",
)
async def update_user(
    user_id: str,
    data: UserUpdate,
    current_user: User = Depends(get_current_user),
):
    """Update a specific user (admin only)."""
    if current_user.role not in ["admin", "superadmin"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access this resource",
        )
    
    user = await UserService.update(user_id, data)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )
    return user


@router.delete(
    "/{user_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete user by ID (Admin)",
    description="Permanently delete a user and all associated data. Requires admin privileges.",
)
async def delete_user(
    user_id: str,
    current_user: User = Depends(get_current_user),
):
    """Delete a specific user (admin only)."""
    if current_user.role not in ["admin", "superadmin"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access this resource",
        )
    
    # Prevent self-deletion
    if str(current_user.id) == user_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete your own account",
        )
    
    success = await UserService.delete(user_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )
    return None


@router.post(
    "/{user_id}/deactivate",
    response_model=UserResponse,
    summary="Deactivate user (Admin)",
    description="Deactivate a user account. Requires admin privileges.",
)
async def deactivate_user(
    user_id: str,
    current_user: User = Depends(get_current_user),
):
    """Deactivate a user account (admin only)."""
    if current_user.role not in ["admin", "superadmin"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access this resource",
        )
    
    # Prevent self-deactivation
    if str(current_user.id) == user_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot deactivate your own account",
        )
    
    user = await UserService.deactivate(user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )
    return user


@router.post(
    "/{user_id}/activate",
    response_model=UserResponse,
    summary="Activate user (Admin)",
    description="Activate a user account. Requires admin privileges.",
)
async def activate_user(
    user_id: str,
    current_user: User = Depends(get_current_user),
):
    """Activate a user account (admin only)."""
    if current_user.role not in ["admin", "superadmin"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access this resource",
        )
    
    user = await UserService.activate(user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )
    return user


@router.get(
    "/{user_id}/profile",
    response_model=UserProfileResponse,
    summary="Get user profile by ID (Admin)",
    description="Retrieve a specific user's profile. Requires admin privileges.",
)
async def get_user_profile(
    user_id: str,
    current_user: User = Depends(get_current_user),
):
    """Get a specific user's profile (admin only)."""
    if current_user.role not in ["admin", "superadmin"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access this resource",
        )
    
    profile = await UserProfileService.get_by_user_id(user_id)
    if not profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile not found",
        )
    return profile


@router.get(
    "/{user_id}/settings",
    response_model=UserSettingsResponse,
    summary="Get user settings by ID (Admin)",
    description="Retrieve a specific user's settings. Requires admin privileges.",
)
async def get_user_settings(
    user_id: str,
    current_user: User = Depends(get_current_user),
):
    """Get a specific user's settings (admin only)."""
    if current_user.role not in ["admin", "superadmin"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access this resource",
        )
    
    settings = await UserSettingsService.get_by_user_id(user_id)
    if not settings:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Settings not found",
        )
    return settings