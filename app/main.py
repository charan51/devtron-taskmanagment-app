from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.database import init_db, close_db

# 1. IMPORT ALL ROUTERS
from app.auth.router import router as auth_router
from app.usermanagement.router import router as usermanagement_router
from app.taskmanagement.router import router as taskmanagement_router
from app.projectmanagement.router import router as projectmanagement_router
from app.notificationmanagement.router import router as notificationmanagement_router
from app.adminmanagement.router import router as adminmanagement_router
from app.auditmanagement.router import router as auditmanagement_router
from app.helpandsupport.router import router as helpandsupport_router
from app.performanceoptimization.router import router as performanceoptimization_router
from app.apiintegration.router import router as apiintegration_router
from app.integrations.sso.router import router as sso_integration_router

# 2. IMPORT ALL DOCUMENT MODELS
from app.auth.models import User as AuthUser
from app.usermanagement.models import User, UserProfile, UserSettings
from app.taskmanagement.models import Task as TaskManagementTask, Project as TaskManagementProject
from app.projectmanagement.models import Project
from app.notificationmanagement.models import Notification
from app.adminmanagement.models import User as AdminUser, Task as AdminTask, AuditLog as AdminAuditLog
from app.auditmanagement.models import AuditLog
from app.helpandsupport.models import HelpArticle, SupportTicket
from app.apiintegration.models import Task as APIIntegrationTask

# 3. LIST ALL DOCUMENT MODELS (deduplicated)
ALL_DOCUMENT_MODELS = [
    AuthUser,
    User,
    UserProfile,
    UserSettings,
    TaskManagementTask,
    TaskManagementProject,
    Project,
    Notification,
    AdminAuditLog,
    AuditLog,
    HelpArticle,
    SupportTicket,
    APIIntegrationTask,
]


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Manage application lifecycle - startup and shutdown."""
    # Startup: Initialize database with all document models
    await init_db(ALL_DOCUMENT_MODELS)
    yield
    # Shutdown: Close database connection
    await close_db()


app = FastAPI(
    title="GOA - Task Management",
    description="A simple task management application for small teams. Help teams organize and track their daily tasks.",
    version="1.0.0",
    lifespan=lifespan,
)

# Configure CORS for Angular frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 4. INCLUDE ALL ROUTERS
app.include_router(auth_router)
app.include_router(usermanagement_router)
app.include_router(taskmanagement_router)
app.include_router(projectmanagement_router)
app.include_router(notificationmanagement_router)
app.include_router(adminmanagement_router)
app.include_router(auditmanagement_router)
app.include_router(helpandsupport_router)
app.include_router(performanceoptimization_router)
app.include_router(apiintegration_router)
app.include_router(sso_integration_router)


@app.get("/api/health")
async def health_check():
    """Health check endpoint for monitoring application status."""
    return {"status": "healthy", "service": "GOA Task Management API"}
