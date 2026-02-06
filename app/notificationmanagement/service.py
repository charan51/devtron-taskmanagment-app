"""
Notification Service - Business logic layer
"""
from typing import List, Optional
from beanie import PydanticObjectId
from beanie.operators import In, RegEx

from app.notificationmanagement.models import Notification
from app.notificationmanagement.schemas import NotificationCreate, NotificationUpdate



class NotificationService:
    """Service class for Notification operations."""
    
    @staticmethod
    async def create(data: NotificationCreate) -> Notification:
        """
        Create a new notification.
        
        Args:
            data: Notification creation data
            
        Returns:
            Created notification
            
        Raises:
            ValueError: If validation fails
        """
        notification = Notification(**data.model_dump())
        await notification.insert()
        return notification
    
    @staticmethod
    async def get_by_id(id: str) -> Optional[Notification]:
        """
        Get notification by ID.
        
        Args:
            id: Notification ID
            
        Returns:
            Notification if found, None otherwise
        """
        try:
            return await Notification.get(PydanticObjectId(id))
        except Exception:
            return None
    
    @staticmethod
    async def list(
        skip: int = 0,
        limit: int = 100,
        search: Optional[str] = None
    ) -> tuple[List[Notification], int]:
        """
        List notifications with pagination.
        
        Args:
            skip: Number of items to skip
            limit: Maximum number of items to return
            search: Optional search query
            
        Returns:
            Tuple of (notification list, total count)
        """
        query = {}
        
        if search:
            # Search across text fields
            query = {"$or": [{"id": RegEx(search, "i")}, {"user_id": RegEx(search, "i")}, {"task_id": RegEx(search, "i")}, {"type": RegEx(search, "i")}, {"message": RegEx(search, "i")}]}
        
        items = await Notification.find(query).skip(skip).limit(limit).to_list()
        total = await Notification.find(query).count()
        
        return items, total
    
    @staticmethod
    async def update(id: str, data: NotificationUpdate) -> Optional[Notification]:
        """
        Update notification.
        
        Args:
            id: Notification ID
            data: Update data
            
        Returns:
            Updated notification if found, None otherwise
        """
        notification = await NotificationService.get_by_id(id)
        if not notification:
            return None
        
        update_data = data.model_dump(exclude_unset=True)
        if update_data:
            await notification.set(update_data)
        
        return notification
    
    @staticmethod
    async def delete(id: str) -> bool:
        """
        Delete notification.
        
        Args:
            id: Notification ID
            
        Returns:
            True if deleted, False if not found
        """
        notification = await NotificationService.get_by_id(id)
        if not notification:
            return False
        
        await notification.delete()
        return True
    
    @staticmethod
    async def exists(id: str) -> bool:
        """
        Check if notification exists.
        
        Args:
            id: Notification ID
            
        Returns:
            True if exists, False otherwise
        """
        return await NotificationService.get_by_id(id) is not None
