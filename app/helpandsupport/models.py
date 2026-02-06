from beanie import Document, PydanticObjectId
from pydantic import Field
from datetime import datetime
from typing import Optional


class HelpArticle(Document):
    """Help documentation article model."""
    
    title: str = Field(..., description="Article title")
    content: str = Field(..., description="Article content in markdown or HTML")
    category: str = Field(..., description="Article category (e.g., 'Getting Started', 'Tasks', 'Projects')")
    tags: list[str] = Field(default_factory=list, description="Search tags for the article")
    is_published: bool = Field(default=False, description="Whether the article is published and visible")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Settings:
        name = "help_articles"
        indexes = [
            "category",
            "tags",
            "is_published",
            [("title", "text"), ("content", "text"), ("tags", "text")],  # Text search index
        ]


class SupportTicket(Document):
    """Support ticket model for user inquiries and issues."""
    
    user_id: PydanticObjectId = Field(..., description="Reference to the user who created the ticket")
    subject: str = Field(..., description="Ticket subject/title")
    description: str = Field(..., description="Detailed description of the issue or inquiry")
    status: str = Field(
        default="open",
        description="Ticket status: open, in_progress, resolved, closed"
    )
    priority: str = Field(
        default="medium",
        description="Ticket priority: low, medium, high, urgent"
    )
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    resolved_at: Optional[datetime] = Field(default=None, description="When the ticket was resolved")
    admin_notes: Optional[str] = Field(default=None, description="Internal notes from support staff")
    
    class Settings:
        name = "support_tickets"
        indexes = [
            "user_id",
            "status",
            "priority",
            "created_at",
        ]