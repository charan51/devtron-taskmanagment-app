from fastapi import APIRouter, HTTPException, Depends, Query, status
from typing import Optional

from app.core.security import get_current_user
from app.helpandsupport.schemas import (
    HelpArticleCreate,
    HelpArticleUpdate,
    HelpArticleResponse,
    HelpArticleListResponse,
    SupportTicketCreate,
    SupportTicketUpdate,
    SupportTicketResponse,
    ContactFormRequest,
    SearchQuery,
)
from app.helpandsupport.service import HelpArticleService, SupportTicketService

router = APIRouter()

# Help Article Endpoints

@router.get("/docs", response_model=list[HelpArticleListResponse], tags=["Help"])
async def list_help_articles(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    category: Optional[str] = Query(None, description="Filter by category"),
):
    """Get all published help articles."""
    articles = await HelpArticleService.get_all(
        skip=skip,
        limit=limit,
        category=category,
        published_only=True
    )
    return articles


@router.get("/docs/categories", response_model=list[str], tags=["Help"])
async def get_categories():
    """Get all available help article categories."""
    return await HelpArticleService.get_categories()


@router.get("/docs/{id}", response_model=HelpArticleResponse, tags=["Help"])
async def get_help_article(id: str):
    """Get a specific help article by ID."""
    article = await HelpArticleService.get_by_id(id)
    if not article:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Help article not found"
        )
    
    # Only return published articles to non-admin users
    if not article.is_published:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Help article not found"
        )
    
    return article


@router.get("/search", response_model=list[HelpArticleResponse], tags=["Help"])
async def search_help_articles(
    query: str = Query(..., min_length=1, description="Search query"),
    category: Optional[str] = Query(None, description="Filter by category"),
    tags: Optional[str] = Query(None, description="Comma-separated tags"),
):
    """Search help articles by text query, category, and tags."""
    search_query = SearchQuery(
        query=query,
        category=category,
        tags=tags.split(",") if tags else None
    )
    
    articles = await HelpArticleService.search(search_query)
    return articles


# Admin endpoints for help articles

@router.post("/admin/docs", response_model=HelpArticleResponse, status_code=status.HTTP_201_CREATED, tags=["Help Admin"])
async def create_help_article(
    data: HelpArticleCreate,
    current_user = Depends(get_current_user)
):
    """Create a new help article (admin only)."""
    # TODO: Add admin role check
    article = await HelpArticleService.create(data)
    return article


@router.put("/admin/docs/{id}", response_model=HelpArticleResponse, tags=["Help Admin"])
async def update_help_article(
    id: str,
    data: HelpArticleUpdate,
    current_user = Depends(get_current_user)
):
    """Update a help article (admin only)."""
    # TODO: Add admin role check
    article = await HelpArticleService.update(id, data)
    if not article:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Help article not found"
        )
    return article


@router.post("/admin/docs/{id}/publish", response_model=HelpArticleResponse, tags=["Help Admin"])
async def publish_help_article(
    id: str,
    current_user = Depends(get_current_user)
):
    """Publish a help article (admin only)."""
    # TODO: Add admin role check
    article = await HelpArticleService.publish(id)
    if not article:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Help article not found"
        )
    return article


@router.post("/admin/docs/{id}/unpublish", response_model=HelpArticleResponse, tags=["Help Admin"])
async def unpublish_help_article(
    id: str,
    current_user = Depends(get_current_user)
):
    """Unpublish a help article (admin only)."""
    # TODO: Add admin role check
    article = await HelpArticleService.unpublish(id)
    if not article:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Help article not found"
        )
    return article


@router.delete("/admin/docs/{id}", status_code=status.HTTP_204_NO_CONTENT, tags=["Help Admin"])
async def delete_help_article(
    id: str,
    current_user = Depends(get_current_user)
):
    """Delete a help article (admin only)."""
    # TODO: Add admin role check
    success = await HelpArticleService.delete(id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Help article not found"
        )


# Support Ticket Endpoints

@router.post("/contact", response_model=SupportTicketResponse, status_code=status.HTTP_201_CREATED, tags=["Support"])
async def submit_contact_form(
    data: ContactFormRequest,
    current_user = Depends(get_current_user)
):
    """Submit a contact/support request."""
    try:
        ticket_data = SupportTicketCreate(
            subject=data.subject,
            description=data.message,
            priority=data.priority
        )
        ticket = await SupportTicketService.create(str(current_user.id), ticket_data)
        return ticket
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )


@router.get("/tickets", response_model=list[SupportTicketResponse], tags=["Support"])
async def get_my_tickets(
    current_user = Depends(get_current_user)
):
    """Get all support tickets for the current user."""
    tickets = await SupportTicketService.get_by_user_id(str(current_user.id))
    return tickets


@router.get("/tickets/{id}", response_model=SupportTicketResponse, tags=["Support"])
async def get_ticket(
    id: str,
    current_user = Depends(get_current_user)
):
    """Get a specific support ticket."""
    ticket = await SupportTicketService.get_by_id(id)
    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Support ticket not found"
        )
    
    # Users can only view their own tickets
    if str(ticket.user_id) != str(current_user.id):
        # TODO: Allow admins to view all tickets
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only view your own tickets"
        )
    
    return ticket


# Admin endpoints for support tickets

@router.get("/admin/tickets", response_model=list[SupportTicketResponse], tags=["Support Admin"])
async def list_all_tickets(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    status: Optional[str] = Query(None, description="Filter by status"),
    priority: Optional[str] = Query(None, description="Filter by priority"),
    current_user = Depends(get_current_user)
):
    """Get all support tickets (admin only)."""
    # TODO: Add admin role check
    tickets = await SupportTicketService.get_all(
        skip=skip,
        limit=limit,
        status=status,
        priority=priority
    )
    return tickets


@router.get("/admin/tickets/statistics", response_model=dict, tags=["Support Admin"])
async def get_ticket_statistics(
    current_user = Depends(get_current_user)
):
    """Get support ticket statistics (admin only)."""
    # TODO: Add admin role check
    return await SupportTicketService.get_statistics()


@router.put("/admin/tickets/{id}", response_model=SupportTicketResponse, tags=["Support Admin"])
async def update_ticket(
    id: str,
    data: SupportTicketUpdate,
    current_user = Depends(get_current_user)
):
    """Update a support ticket (admin only)."""
    # TODO: Add admin role check
    try:
        ticket = await SupportTicketService.update(id, data)
        if not ticket:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Support ticket not found"
            )
        return ticket
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )


@router.put("/admin/tickets/{id}/status", response_model=SupportTicketResponse, tags=["Support Admin"])
async def update_ticket_status(
    id: str,
    status: str = Query(..., description="New status"),
    current_user = Depends(get_current_user)
):
    """Update ticket status (admin only)."""
    # TODO: Add admin role check
    try:
        ticket = await SupportTicketService.update_status(id, status)
        if not ticket:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Support ticket not found"
            )
        return ticket
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )


@router.put("/admin/tickets/{id}/priority", response_model=SupportTicketResponse, tags=["Support Admin"])
async def update_ticket_priority(
    id: str,
    priority: str = Query(..., description="New priority"),
    current_user = Depends(get_current_user)
):
    """Update ticket priority (admin only)."""
    # TODO: Add admin role check
    try:
        ticket = await SupportTicketService.update_priority(id, priority)
        if not ticket:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Support ticket not found"
            )
        return ticket
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )


@router.delete("/admin/tickets/{id}", status_code=status.HTTP_204_NO_CONTENT, tags=["Support Admin"])
async def delete_ticket(
    id: str,
    current_user = Depends(get_current_user)
):
    """Delete a support ticket (admin only)."""
    # TODO: Add admin role check
    success = await SupportTicketService.delete(id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Support ticket not found"
        )