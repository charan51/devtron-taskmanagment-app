from datetime import datetime
from typing import Optional
from beanie import PydanticObjectId
from beanie.operators import Text, In, And, Or

from app.helpandsupport.models import HelpArticle, SupportTicket
from app.helpandsupport.schemas import (
    HelpArticleCreate,
    HelpArticleUpdate,
    SupportTicketCreate,
    SupportTicketUpdate,
    SearchQuery,
)

# Cross-module imports for User validation
from app.auth.models import User
from app.auth.service import UserService


class HelpArticleService:
    """Service layer for help article operations."""
    
    @staticmethod
    async def create(data: HelpArticleCreate) -> HelpArticle:
        """Create a new help article."""
        article = HelpArticle(**data.model_dump())
        await article.insert()
        return article
    
    @staticmethod
    async def get_by_id(id: str) -> Optional[HelpArticle]:
        """Get a help article by ID."""
        try:
            return await HelpArticle.get(id)
        except Exception:
            return None
    
    @staticmethod
    async def get_all(
        skip: int = 0,
        limit: int = 100,
        category: Optional[str] = None,
        published_only: bool = True,
    ) -> list[HelpArticle]:
        """Get all help articles with optional filtering."""
        query = HelpArticle.find()
        
        # Filter by publication status
        if published_only:
            query = query.find(HelpArticle.is_published == True)
        
        # Filter by category
        if category:
            query = query.find(HelpArticle.category == category)
        
        return await query.skip(skip).limit(limit).sort("-created_at").to_list()
    
    @staticmethod
    async def get_categories() -> list[str]:
        """Get all unique categories."""
        articles = await HelpArticle.find(HelpArticle.is_published == True).to_list()
        categories = set(article.category for article in articles)
        return sorted(list(categories))
    
    @staticmethod
    async def search(search_query: SearchQuery) -> list[HelpArticle]:
        """Search help articles by text query, category, and tags."""
        query = HelpArticle.find(HelpArticle.is_published == True)
        
        # Text search on title, content, and tags
        if search_query.query:
            query = query.find(
                Text(search_query.query)
            )
        
        # Filter by category
        if search_query.category:
            query = query.find(HelpArticle.category == search_query.category)
        
        # Filter by tags
        if search_query.tags:
            query = query.find(
                In(HelpArticle.tags, search_query.tags)
            )
        
        return await query.sort("-created_at").to_list()
    
    @staticmethod
    async def update(id: str, data: HelpArticleUpdate) -> Optional[HelpArticle]:
        """Update a help article."""
        article = await HelpArticle.get(id)
        if not article:
            return None
        
        update_data = data.model_dump(exclude_unset=True)
        if update_data:
            update_data["updated_at"] = datetime.utcnow()
            await article.update({"$set": update_data})
            # Refresh to get updated data
            article = await HelpArticle.get(id)
        
        return article
    
    @staticmethod
    async def delete(id: str) -> bool:
        """Delete a help article."""
        article = await HelpArticle.get(id)
        if article:
            await article.delete()
            return True
        return False
    
    @staticmethod
    async def publish(id: str) -> Optional[HelpArticle]:
        """Publish a help article."""
        return await HelpArticleService.update(
            id,
            HelpArticleUpdate(is_published=True)
        )
    
    @staticmethod
    async def unpublish(id: str) -> Optional[HelpArticle]:
        """Unpublish a help article."""
        return await HelpArticleService.update(
            id,
            HelpArticleUpdate(is_published=False)
        )


class SupportTicketService:
    """Service layer for support ticket operations."""
    
    @staticmethod
    async def create(user_id: str, data: SupportTicketCreate) -> SupportTicket:
        """Create a new support ticket."""
        # Validate user exists
        user = await UserService.get_by_id(user_id)
        if not user:
            raise ValueError(f"User {user_id} not found")
        
        ticket = SupportTicket(
            user_id=PydanticObjectId(user_id),
            **data.model_dump()
        )
        await ticket.insert()
        return ticket
    
    @staticmethod
    async def get_by_id(id: str) -> Optional[SupportTicket]:
        """Get a support ticket by ID."""
        try:
            return await SupportTicket.get(id)
        except Exception:
            return None
    
    @staticmethod
    async def get_all(
        skip: int = 0,
        limit: int = 100,
        status: Optional[str] = None,
        priority: Optional[str] = None,
    ) -> list[SupportTicket]:
        """Get all support tickets with optional filtering."""
        query = SupportTicket.find()
        
        # Filter by status
        if status:
            query = query.find(SupportTicket.status == status)
        
        # Filter by priority
        if priority:
            query = query.find(SupportTicket.priority == priority)
        
        return await query.skip(skip).limit(limit).sort("-created_at").to_list()
    
    @staticmethod
    async def get_by_user_id(user_id: str) -> list[SupportTicket]:
        """Get all support tickets for a specific user."""
        return await SupportTicket.find(
            SupportTicket.user_id == PydanticObjectId(user_id)
        ).sort("-created_at").to_list()
    
    @staticmethod
    async def update(id: str, data: SupportTicketUpdate) -> Optional[SupportTicket]:
        """Update a support ticket."""
        ticket = await SupportTicket.get(id)
        if not ticket:
            return None
        
        update_data = data.model_dump(exclude_unset=True)
        if update_data:
            update_data["updated_at"] = datetime.utcnow()
            
            # Set resolved_at when status changes to resolved
            if "status" in update_data and update_data["status"] == "resolved":
                if ticket.status != "resolved":
                    update_data["resolved_at"] = datetime.utcnow()
            
            await ticket.update({"$set": update_data})
            # Refresh to get updated data
            ticket = await SupportTicket.get(id)
        
        return ticket
    
    @staticmethod
    async def delete(id: str) -> bool:
        """Delete a support ticket."""
        ticket = await SupportTicket.get(id)
        if ticket:
            await ticket.delete()
            return True
        return False
    
    @staticmethod
    async def update_status(id: str, status: str) -> Optional[SupportTicket]:
        """Update ticket status."""
        valid_statuses = ['open', 'in_progress', 'resolved', 'closed']
        if status.lower() not in valid_statuses:
            raise ValueError(f"Invalid status. Must be one of: {', '.join(valid_statuses)}")
        
        return await SupportTicketService.update(
            id,
            SupportTicketUpdate(status=status.lower())
        )
    
    @staticmethod
    async def update_priority(id: str, priority: str) -> Optional[SupportTicket]:
        """Update ticket priority."""
        valid_priorities = ['low', 'medium', 'high', 'urgent']
        if priority.lower() not in valid_priorities:
            raise ValueError(f"Invalid priority. Must be one of: {', '.join(valid_priorities)}")
        
        return await SupportTicketService.update(
            id,
            SupportTicketUpdate(priority=priority.lower())
        )
    
    @staticmethod
    async def add_admin_notes(id: str, notes: str) -> Optional[SupportTicket]:
        """Add or update admin notes on a ticket."""
        return await SupportTicketService.update(
            id,
            SupportTicketUpdate(admin_notes=notes)
        )
    
    @staticmethod
    async def get_statistics() -> dict:
        """Get support ticket statistics."""
        all_tickets = await SupportTicket.find_all().to_list()
        
        stats = {
            "total": len(all_tickets),
            "by_status": {},
            "by_priority": {},
            "open_tickets": 0,
            "resolved_tickets": 0,
        }
        
        for ticket in all_tickets:
            # Count by status
            stats["by_status"][ticket.status] = stats["by_status"].get(ticket.status, 0) + 1
            
            # Count by priority
            stats["by_priority"][ticket.priority] = stats["by_priority"].get(ticket.priority, 0) + 1
            
            # Count open vs resolved
            if ticket.status in ['open', 'in_progress']:
                stats["open_tickets"] += 1
            elif ticket.status in ['resolved', 'closed']:
                stats["resolved_tickets"] += 1
        
        return stats