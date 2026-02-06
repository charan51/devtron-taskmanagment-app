from pydantic import BaseModel, Field, field_validator
from datetime import datetime
from typing import Optional


# HelpArticle Schemas
class HelpArticleCreate(BaseModel):
    """Schema for creating a help article."""
    
    title: str = Field(..., min_length=1, max_length=200, description="Article title")
    content: str = Field(..., min_length=1, description="Article content")
    category: str = Field(..., min_length=1, max_length=100, description="Article category")
    tags: list[str] = Field(default_factory=list, description="Search tags")
    is_published: bool = Field(default=False, description="Publication status")
    
    @field_validator('tags')
    @classmethod
    def validate_tags(cls, v):
        if v and len(v) > 20:
            raise ValueError("Maximum 20 tags allowed")
        return [tag.strip().lower() for tag in v if tag.strip()]
    
    @field_validator('category')
    @classmethod
    def validate_category(cls, v):
        return v.strip()


class HelpArticleUpdate(BaseModel):
    """Schema for updating a help article."""
    
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    content: Optional[str] = Field(None, min_length=1)
    category: Optional[str] = Field(None, min_length=1, max_length=100)
    tags: Optional[list[str]] = None
    is_published: Optional[bool] = None
    
    @field_validator('tags')
    @classmethod
    def validate_tags(cls, v):
        if v is not None and len(v) > 20:
            raise ValueError("Maximum 20 tags allowed")
        return [tag.strip().lower() for tag in v if tag.strip()] if v else None


class HelpArticleResponse(BaseModel):
    """Schema for help article response."""
    
    id: str = Field(alias="_id")
    title: str
    content: str
    category: str
    tags: list[str]
    is_published: bool
    created_at: datetime
    updated_at: datetime
    
    class Config:
        populate_by_name = True


class HelpArticleListResponse(BaseModel):
    """Schema for help article list item (without full content)."""
    
    id: str = Field(alias="_id")
    title: str
    category: str
    tags: list[str]
    is_published: bool
    created_at: datetime
    updated_at: datetime
    
    class Config:
        populate_by_name = True


# SupportTicket Schemas
class SupportTicketCreate(BaseModel):
    """Schema for creating a support ticket."""
    
    subject: str = Field(..., min_length=1, max_length=200, description="Ticket subject")
    description: str = Field(..., min_length=10, description="Detailed description")
    priority: str = Field(default="medium", description="Priority level")
    
    @field_validator('priority')
    @classmethod
    def validate_priority(cls, v):
        valid_priorities = ['low', 'medium', 'high', 'urgent']
        if v.lower() not in valid_priorities:
            raise ValueError(f"Priority must be one of: {', '.join(valid_priorities)}")
        return v.lower()


class SupportTicketUpdate(BaseModel):
    """Schema for updating a support ticket."""
    
    subject: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = Field(None, min_length=10)
    status: Optional[str] = None
    priority: Optional[str] = None
    admin_notes: Optional[str] = None
    
    @field_validator('status')
    @classmethod
    def validate_status(cls, v):
        if v is not None:
            valid_statuses = ['open', 'in_progress', 'resolved', 'closed']
            if v.lower() not in valid_statuses:
                raise ValueError(f"Status must be one of: {', '.join(valid_statuses)}")
            return v.lower()
        return v
    
    @field_validator('priority')
    @classmethod
    def validate_priority(cls, v):
        if v is not None:
            valid_priorities = ['low', 'medium', 'high', 'urgent']
            if v.lower() not in valid_priorities:
                raise ValueError(f"Priority must be one of: {', '.join(valid_priorities)}")
            return v.lower()
        return v


class SupportTicketResponse(BaseModel):
    """Schema for support ticket response."""
    
    id: str = Field(alias="_id")
    user_id: str
    subject: str
    description: str
    status: str
    priority: str
    created_at: datetime
    updated_at: datetime
    resolved_at: Optional[datetime] = None
    admin_notes: Optional[str] = None
    
    class Config:
        populate_by_name = True


class ContactFormRequest(BaseModel):
    """Schema for contact form submission."""
    
    subject: str = Field(..., min_length=1, max_length=200, description="Message subject")
    message: str = Field(..., min_length=10, description="Message content")
    priority: str = Field(default="medium", description="Priority level")
    
    @field_validator('priority')
    @classmethod
    def validate_priority(cls, v):
        valid_priorities = ['low', 'medium', 'high', 'urgent']
        if v.lower() not in valid_priorities:
            raise ValueError(f"Priority must be one of: {', '.join(valid_priorities)}")
        return v.lower()


class SearchQuery(BaseModel):
    """Schema for help article search."""
    
    query: str = Field(..., min_length=1, description="Search query")
    category: Optional[str] = Field(None, description="Filter by category")
    tags: Optional[list[str]] = Field(None, description="Filter by tags")