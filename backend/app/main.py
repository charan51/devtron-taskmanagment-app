from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.database import init_db, close_db

# 1. IMPORT ALL ROUTERS
from app.auth.router import router as auth_router
from app.usermanagement.router import router as usermanagement_router
from app.subscriptionmanagement.router import router as subscriptionmanagement_router
from app.analyticsdashboard.router import router as analyticsdashboard_router
from app.apiintegration.router import router as apiintegration_router
from app.securityaudit.router import router as securityaudit_router
from app.performanceoptimization.router import router as performanceoptimization_router
from app.integrations.sso.router import router as sso_integration_router

# 2. IMPORT ALL DOCUMENT MODELS
from app.auth.models import User
from app.subscriptionmanagement.models import SubscriptionTier
from app.subscriptionmanagement.models import UserSubscription
from app.subscriptionmanagement.models import BillingInvoice
from app.analyticsdashboard.models import AnalyticsEvent
from app.analyticsdashboard.models import DashboardReport
from app.apiintegration.models import ApiKey
from app.apiintegration.models import ApiCallLog
from app.apiintegration.models import WebhookEvent
from app.securityaudit.models import AuditLog
from app.securityaudit.models import SecurityEncryptionKey

# 3. LIST ALL DOCUMENT MODELS
ALL_DOCUMENT_MODELS = [
    User,
    SubscriptionTier,
    UserSubscription,
    BillingInvoice,
    AnalyticsEvent,
    DashboardReport,
    ApiKey,
    ApiCallLog,
    WebhookEvent,
    AuditLog,
    SecurityEncryptionKey,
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
    title="SaaS Platform",
    description="Modern SaaS platform with user management, subscription tiers, analytics dashboard, and API access for integrations.",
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
app.include_router(subscriptionmanagement_router)
app.include_router(analyticsdashboard_router)
app.include_router(apiintegration_router)
app.include_router(securityaudit_router)
app.include_router(performanceoptimization_router)
app.include_router(sso_integration_router)


@app.get("/api/health")
async def health_check():
    """Health check endpoint for monitoring."""
    return {"status": "healthy", "service": "SaaS Platform API"}
