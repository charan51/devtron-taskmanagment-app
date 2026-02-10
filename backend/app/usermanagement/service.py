"""
User Service - Business logic layer
"""
from typing import List, Optional
from beanie import PydanticObjectId
from beanie.operators import In, RegEx

from app.usermanagement.models import User
from app.usermanagement.schemas import UserCreate, UserUpdate



class UserService:
    """Service class for User operations."""
    
    @staticmethod
    async def create(data: UserCreate) -> User:
        """
        Create a new user.
        
        Args:
            data: User creation data
            
        Returns:
            Created user
            
        Raises:
            ValueError: If validation fails
        """
        user = User(**data.model_dump())
        await user.insert()
        return user
    
    @staticmethod
    async def get_by_id(id: str) -> Optional[User]:
        """
        Get user by ID.
        
        Args:
            id: User ID
            
        Returns:
            User if found, None otherwise
        """
        try:
            return await User.get(PydanticObjectId(id))
        except Exception:
            return None
    
    @staticmethod
    async def list(
        skip: int = 0,
        limit: int = 100,
        search: Optional[str] = None
    ) -> tuple[List[User], int]:
        """
        List users with pagination.
        
        Args:
            skip: Number of items to skip
            limit: Maximum number of items to return
            search: Optional search query
            
        Returns:
            Tuple of (user list, total count)
        """
        query = {}
        
        if search:
            # Search across text fields
            query = {"$or": [{"id": RegEx(search, "i")}, {"email": RegEx(search, "i")}, {"password_hash": RegEx(search, "i")}, {"first_name": RegEx(search, "i")}, {"last_name": RegEx(search, "i")}, {"phone": RegEx(search, "i")}, {"role": RegEx(search, "i")}]}
        
        items = await User.find(query).skip(skip).limit(limit).to_list()
        total = await User.find(query).count()
        
        return items, total
    
    @staticmethod
    async def update(id: str, data: UserUpdate) -> Optional[User]:
        """
        Update user.
        
        Args:
            id: User ID
            data: Update data
            
        Returns:
            Updated user if found, None otherwise
        """
        user = await UserService.get_by_id(id)
        if not user:
            return None
        
        update_data = data.model_dump(exclude_unset=True)
        if update_data:
            await user.set(update_data)
        
        return user
    
    @staticmethod
    async def delete(id: str) -> bool:
        """
        Delete user.
        
        Args:
            id: User ID
            
        Returns:
            True if deleted, False if not found
        """
        user = await UserService.get_by_id(id)
        if not user:
            return False
        
        await user.delete()
        return True
    
    @staticmethod
    async def exists(id: str) -> bool:
        """
        Check if user exists.
        
        Args:
            id: User ID
            
        Returns:
            True if exists, False otherwise
        """
        return await UserService.get_by_id(id) is not None
