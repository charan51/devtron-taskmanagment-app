from datetime import datetime
from typing import Optional
from beanie import PydanticObjectId
from beanie.operators import In

from app.usermanagement.models import User, UserProfile, UserSettings
from app.usermanagement.schemas import (
    UserCreate,
    UserUpdate,
    UserProfileCreate,
    UserProfileUpdate,
    UserSettingsCreate,
    UserSettingsUpdate,
)
from app.core.security import get_password_hash, encrypt_ssn


class UserService:
    """Service layer for User operations."""

    @staticmethod
    async def create(data: UserCreate) -> User:
        """Create a new user with hashed password and encrypted SSN."""
        # Hash password
        password_hash = get_password_hash(data.password)
        
        # Encrypt SSN
        ssn_encrypted = encrypt_ssn(data.ssn)
        
        # Create user
        user = User(
            email=data.email,
            name=data.name,
            password_hash=password_hash,
            ssn_encrypted=ssn_encrypted,
            role=data.role,
            is_active=True,
            email_notifications_enabled=True,
        )
        await user.insert()
        
        # Create default profile
        profile = UserProfile(user_id=user.id)
        await profile.insert()
        
        # Create default settings
        settings = UserSettings(
            user_id=user.id,
            theme="light",
            timezone="UTC",
            mobile_notifications=True,
            language="en",
        )
        await settings.insert()
        
        return user

    @staticmethod
    async def get_by_id(id: str) -> Optional[User]:
        """Get user by ID."""
        try:
            return await User.get(PydanticObjectId(id))
        except Exception:
            return None

    @staticmethod
    async def get_by_email(email: str) -> Optional[User]:
        """Get user by email."""
        return await User.find_one(User.email == email)

    @staticmethod
    async def get_all(
        skip: int = 0,
        limit: int = 100,
        is_active: Optional[bool] = None,
        role: Optional[str] = None,
    ) -> list[User]:
        """Get all users with optional filtering."""
        query = User.find()
        
        if is_active is not None:
            query = query.find(User.is_active == is_active)
        
        if role is not None:
            query = query.find(User.role == role)
        
        return await query.skip(skip).limit(limit).to_list()

    @staticmethod
    async def update(id: str, data: UserUpdate) -> Optional[User]:
        """Update user information."""
        user = await UserService.get_by_id(id)
        if not user:
            return None
        
        update_data = data.model_dump(exclude_unset=True)
        if update_data:
            update_data["updated_at"] = datetime.utcnow()
            await user.update({"$set": update_data})
            # Refresh to get updated data
            user = await UserService.get_by_id(id)
        
        return user

    @staticmethod
    async def delete(id: str) -> bool:
        """Delete user and associated profile and settings."""
        user = await UserService.get_by_id(id)
        if not user:
            return False
        
        # Delete associated profile
        profile = await UserProfileService.get_by_user_id(id)
        if profile:
            await profile.delete()
        
        # Delete associated settings
        settings = await UserSettingsService.get_by_user_id(id)
        if settings:
            await settings.delete()
        
        # Delete user
        await user.delete()
        return True

    @staticmethod
    async def deactivate(id: str) -> Optional[User]:
        """Deactivate user account (soft delete)."""
        return await UserService.update(id, UserUpdate(is_active=False))

    @staticmethod
    async def activate(id: str) -> Optional[User]:
        """Activate user account."""
        return await UserService.update(id, UserUpdate(is_active=True))

    @staticmethod
    async def get_by_ids(ids: list[str]) -> list[User]:
        """Get multiple users by IDs."""
        try:
            object_ids = [PydanticObjectId(id) for id in ids]
            return await User.find(In(User.id, object_ids)).to_list()
        except Exception:
            return []


class UserProfileService:
    """Service layer for UserProfile operations."""

    @staticmethod
    async def create(user_id: str, data: UserProfileCreate) -> UserProfile:
        """Create a user profile."""
        # Validate user exists
        user = await UserService.get_by_id(user_id)
        if not user:
            raise ValueError(f"User {user_id} not found")
        
        # Check if profile already exists
        existing = await UserProfileService.get_by_user_id(user_id)
        if existing:
            raise ValueError(f"Profile already exists for user {user_id}")
        
        profile = UserProfile(
            user_id=PydanticObjectId(user_id),
            **data.model_dump(exclude_unset=True),
        )
        await profile.insert()
        return profile

    @staticmethod
    async def get_by_id(id: str) -> Optional[UserProfile]:
        """Get profile by ID."""
        try:
            return await UserProfile.get(PydanticObjectId(id))
        except Exception:
            return None

    @staticmethod
    async def get_by_user_id(user_id: str) -> Optional[UserProfile]:
        """Get profile by user ID."""
        try:
            return await UserProfile.find_one(
                UserProfile.user_id == PydanticObjectId(user_id)
            )
        except Exception:
            return None

    @staticmethod
    async def update(user_id: str, data: UserProfileUpdate) -> Optional[UserProfile]:
        """Update user profile."""
        profile = await UserProfileService.get_by_user_id(user_id)
        if not profile:
            return None
        
        update_data = data.model_dump(exclude_unset=True)
        if update_data:
            update_data["updated_at"] = datetime.utcnow()
            await profile.update({"$set": update_data})
            # Refresh to get updated data
            profile = await UserProfileService.get_by_user_id(user_id)
        
        return profile

    @staticmethod
    async def delete(user_id: str) -> bool:
        """Delete user profile."""
        profile = await UserProfileService.get_by_user_id(user_id)
        if not profile:
            return False
        
        await profile.delete()
        return True


class UserSettingsService:
    """Service layer for UserSettings operations."""

    @staticmethod
    async def create(user_id: str, data: UserSettingsCreate) -> UserSettings:
        """Create user settings."""
        # Validate user exists
        user = await UserService.get_by_id(user_id)
        if not user:
            raise ValueError(f"User {user_id} not found")
        
        # Check if settings already exist
        existing = await UserSettingsService.get_by_user_id(user_id)
        if existing:
            raise ValueError(f"Settings already exist for user {user_id}")
        
        settings = UserSettings(
            user_id=PydanticObjectId(user_id),
            theme=data.theme or "light",
            timezone=data.timezone or "UTC",
            mobile_notifications=data.mobile_notifications if data.mobile_notifications is not None else True,
            language=data.language or "en",
        )
        await settings.insert()
        return settings

    @staticmethod
    async def get_by_id(id: str) -> Optional[UserSettings]:
        """Get settings by ID."""
        try:
            return await UserSettings.get(PydanticObjectId(id))
        except Exception:
            return None

    @staticmethod
    async def get_by_user_id(user_id: str) -> Optional[UserSettings]:
        """Get settings by user ID."""
        try:
            return await UserSettings.find_one(
                UserSettings.user_id == PydanticObjectId(user_id)
            )
        except Exception:
            return None

    @staticmethod
    async def update(user_id: str, data: UserSettingsUpdate) -> Optional[UserSettings]:
        """Update user settings."""
        settings = await UserSettingsService.get_by_user_id(user_id)
        if not settings:
            return None
        
        update_data = data.model_dump(exclude_unset=True)
        if update_data:
            update_data["updated_at"] = datetime.utcnow()
            await settings.update({"$set": update_data})
            # Refresh to get updated data
            settings = await UserSettingsService.get_by_user_id(user_id)
        
        return settings

    @staticmethod
    async def reset_to_defaults(user_id: str) -> Optional[UserSettings]:
        """Reset user settings to default values."""
        settings = await UserSettingsService.get_by_user_id(user_id)
        if not settings:
            return None
        
        default_data = {
            "theme": "light",
            "timezone": "UTC",
            "mobile_notifications": True,
            "language": "en",
            "updated_at": datetime.utcnow(),
        }
        await settings.update({"$set": default_data})
        # Refresh to get updated data
        settings = await UserSettingsService.get_by_user_id(user_id)
        return settings

    @staticmethod
    async def delete(user_id: str) -> bool:
        """Delete user settings."""
        settings = await UserSettingsService.get_by_user_id(user_id)
        if not settings:
            return False
        
        await settings.delete()
        return True