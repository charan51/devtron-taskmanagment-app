"""
Task Service - Business logic layer
"""
from typing import List, Optional
from beanie import PydanticObjectId
from beanie.operators import In, RegEx

from app.apiintegration.models import Task
from app.apiintegration.schemas import TaskCreate, TaskUpdate



class TaskService:
    """Service class for Task operations."""
    
    @staticmethod
    async def create(data: TaskCreate) -> Task:
        """
        Create a new task.
        
        Args:
            data: Task creation data
            
        Returns:
            Created task
            
        Raises:
            ValueError: If validation fails
        """
        task = Task(**data.model_dump())
        await task.insert()
        return task
    
    @staticmethod
    async def get_by_id(id: str) -> Optional[Task]:
        """
        Get task by ID.
        
        Args:
            id: Task ID
            
        Returns:
            Task if found, None otherwise
        """
        try:
            return await Task.get(PydanticObjectId(id))
        except Exception:
            return None
    
    @staticmethod
    async def list(
        skip: int = 0,
        limit: int = 100,
        search: Optional[str] = None
    ) -> tuple[List[Task], int]:
        """
        List tasks with pagination.
        
        Args:
            skip: Number of items to skip
            limit: Maximum number of items to return
            search: Optional search query
            
        Returns:
            Tuple of (task list, total count)
        """
        query = {}
        
        if search:
            # Search across text fields
            query = {"$or": [{"id": RegEx(search, "i")}, {"title": RegEx(search, "i")}, {"description": RegEx(search, "i")}, {"status": RegEx(search, "i")}, {"priority": RegEx(search, "i")}, {"assignee_id": RegEx(search, "i")}, {"project_id": RegEx(search, "i")}]}
        
        items = await Task.find(query).skip(skip).limit(limit).to_list()
        total = await Task.find(query).count()
        
        return items, total
    
    @staticmethod
    async def update(id: str, data: TaskUpdate) -> Optional[Task]:
        """
        Update task.
        
        Args:
            id: Task ID
            data: Update data
            
        Returns:
            Updated task if found, None otherwise
        """
        task = await TaskService.get_by_id(id)
        if not task:
            return None
        
        update_data = data.model_dump(exclude_unset=True)
        if update_data:
            await task.set(update_data)
        
        return task
    
    @staticmethod
    async def delete(id: str) -> bool:
        """
        Delete task.
        
        Args:
            id: Task ID
            
        Returns:
            True if deleted, False if not found
        """
        task = await TaskService.get_by_id(id)
        if not task:
            return False
        
        await task.delete()
        return True
    
    @staticmethod
    async def exists(id: str) -> bool:
        """
        Check if task exists.
        
        Args:
            id: Task ID
            
        Returns:
            True if exists, False otherwise
        """
        return await TaskService.get_by_id(id) is not None
