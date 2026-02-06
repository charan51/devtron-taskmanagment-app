"""
Project Service - Business logic layer
"""
from typing import List, Optional
from beanie import PydanticObjectId
from beanie.operators import In, RegEx

from app.projectmanagement.models import Project
from app.projectmanagement.schemas import ProjectCreate, ProjectUpdate



class ProjectService:
    """Service class for Project operations."""
    
    @staticmethod
    async def create(data: ProjectCreate) -> Project:
        """
        Create a new project.
        
        Args:
            data: Project creation data
            
        Returns:
            Created project
            
        Raises:
            ValueError: If validation fails
        """
        project = Project(**data.model_dump())
        await project.insert()
        return project
    
    @staticmethod
    async def get_by_id(id: str) -> Optional[Project]:
        """
        Get project by ID.
        
        Args:
            id: Project ID
            
        Returns:
            Project if found, None otherwise
        """
        try:
            return await Project.get(PydanticObjectId(id))
        except Exception:
            return None
    
    @staticmethod
    async def list(
        skip: int = 0,
        limit: int = 100,
        search: Optional[str] = None
    ) -> tuple[List[Project], int]:
        """
        List projects with pagination.
        
        Args:
            skip: Number of items to skip
            limit: Maximum number of items to return
            search: Optional search query
            
        Returns:
            Tuple of (project list, total count)
        """
        query = {}
        
        if search:
            # Search across text fields
            query = {"$or": [{"id": RegEx(search, "i")}, {"name": RegEx(search, "i")}, {"description": RegEx(search, "i")}, {"owner_id": RegEx(search, "i")}]}
        
        items = await Project.find(query).skip(skip).limit(limit).to_list()
        total = await Project.find(query).count()
        
        return items, total
    
    @staticmethod
    async def update(id: str, data: ProjectUpdate) -> Optional[Project]:
        """
        Update project.
        
        Args:
            id: Project ID
            data: Update data
            
        Returns:
            Updated project if found, None otherwise
        """
        project = await ProjectService.get_by_id(id)
        if not project:
            return None
        
        update_data = data.model_dump(exclude_unset=True)
        if update_data:
            await project.set(update_data)
        
        return project
    
    @staticmethod
    async def delete(id: str) -> bool:
        """
        Delete project.
        
        Args:
            id: Project ID
            
        Returns:
            True if deleted, False if not found
        """
        project = await ProjectService.get_by_id(id)
        if not project:
            return False
        
        await project.delete()
        return True
    
    @staticmethod
    async def exists(id: str) -> bool:
        """
        Check if project exists.
        
        Args:
            id: Project ID
            
        Returns:
            True if exists, False otherwise
        """
        return await ProjectService.get_by_id(id) is not None
