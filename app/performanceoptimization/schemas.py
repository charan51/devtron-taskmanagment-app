from pydantic import BaseModel, Field, field_validator
from datetime import datetime
from typing import Optional, Dict, Any
from app.performanceoptimization.models import (
    MetricType,
    CacheStrategy,
    OptimizationStatus,
)


# ============= Performance Metric Schemas =============

class PerformanceMetricCreate(BaseModel):
    """Schema for creating a performance metric."""
    metric_type: MetricType
    value: float = Field(ge=0)
    unit: str = Field(min_length=1, max_length=20)
    endpoint: Optional[str] = Field(None, max_length=500)
    user_id: Optional[str] = None
    metadata: Dict[str, Any] = Field(default_factory=dict)
    
    @field_validator('value')
    @classmethod
    def validate_value(cls, v: float) -> float:
        if v < 0:
            raise ValueError("Metric value cannot be negative")
        return v


class PerformanceMetricResponse(BaseModel):
    """Schema for performance metric response."""
    id: str = Field(alias="_id")
    metric_type: MetricType
    value: float
    unit: str
    endpoint: Optional[str] = None
    user_id: Optional[str] = None
    metadata: Dict[str, Any]
    timestamp: datetime
    created_at: datetime
    
    class Config:
        populate_by_name = True


class MetricAggregation(BaseModel):
    """Aggregated metrics for analysis."""
    metric_type: MetricType
    avg_value: float
    min_value: float
    max_value: float
    count: int
    period_start: datetime
    period_end: datetime


# ============= Cache Configuration Schemas =============

class CacheConfigurationCreate(BaseModel):
    """Schema for creating cache configuration."""
    cache_key: str = Field(min_length=1, max_length=200)
    strategy: CacheStrategy
    ttl_seconds: int = Field(default=300, ge=1, le=86400)  # Max 24 hours
    max_size_mb: Optional[int] = Field(None, ge=1, le=1024)  # Max 1GB
    enabled: bool = True
    metadata: Dict[str, Any] = Field(default_factory=dict)
    
    @field_validator('cache_key')
    @classmethod
    def validate_cache_key(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("Cache key cannot be empty")
        return v.strip()


class CacheConfigurationUpdate(BaseModel):
    """Schema for updating cache configuration."""
    strategy: Optional[CacheStrategy] = None
    ttl_seconds: Optional[int] = Field(None, ge=1, le=86400)
    max_size_mb: Optional[int] = Field(None, ge=1, le=1024)
    enabled: Optional[bool] = None
    metadata: Optional[Dict[str, Any]] = None


class CacheConfigurationResponse(BaseModel):
    """Schema for cache configuration response."""
    id: str = Field(alias="_id")
    cache_key: str
    strategy: CacheStrategy
    ttl_seconds: int
    max_size_mb: Optional[int] = None
    enabled: bool
    hit_count: int
    miss_count: int
    hit_rate: float = 0.0  # Calculated field
    last_accessed: Optional[datetime] = None
    metadata: Dict[str, Any]
    created_at: datetime
    updated_at: datetime
    
    class Config:
        populate_by_name = True


# ============= Optimization Recommendation Schemas =============

class OptimizationRecommendationCreate(BaseModel):
    """Schema for creating optimization recommendation."""
    title: str = Field(min_length=1, max_length=200)
    description: str = Field(min_length=1, max_length=2000)
    metric_type: MetricType
    current_value: float
    target_value: float
    priority: int = Field(ge=1, le=5)
    estimated_impact: str = Field(min_length=1, max_length=500)
    implementation_steps: list[str] = Field(default_factory=list)
    
    @field_validator('implementation_steps')
    @classmethod
    def validate_steps(cls, v: list[str]) -> list[str]:
        if len(v) > 20:
            raise ValueError("Maximum 20 implementation steps allowed")
        return v


class OptimizationRecommendationUpdate(BaseModel):
    """Schema for updating optimization recommendation."""
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = Field(None, min_length=1, max_length=2000)
    status: Optional[OptimizationStatus] = None
    priority: Optional[int] = Field(None, ge=1, le=5)
    results: Optional[Dict[str, Any]] = None


class OptimizationRecommendationResponse(BaseModel):
    """Schema for optimization recommendation response."""
    id: str = Field(alias="_id")
    title: str
    description: str
    metric_type: MetricType
    current_value: float
    target_value: float
    priority: int
    status: OptimizationStatus
    estimated_impact: str
    implementation_steps: list[str]
    applied_at: Optional[datetime] = None
    applied_by: Optional[str] = None
    results: Optional[Dict[str, Any]] = None
    created_at: datetime
    updated_at: datetime
    
    class Config:
        populate_by_name = True


# ============= Load Test Result Schemas =============

class LoadTestResultCreate(BaseModel):
    """Schema for creating load test result."""
    test_name: str = Field(min_length=1, max_length=200)
    concurrent_users: int = Field(ge=1, le=10000)
    total_requests: int = Field(ge=1)
    duration_seconds: int = Field(ge=1)
    success_rate: float = Field(ge=0, le=100)
    avg_response_time_ms: float = Field(ge=0)
    max_response_time_ms: float = Field(ge=0)
    min_response_time_ms: float = Field(ge=0)
    requests_per_second: float = Field(ge=0)
    error_count: int = Field(ge=0)
    error_details: list[Dict[str, Any]] = Field(default_factory=list)
    resource_usage: Dict[str, Any] = Field(default_factory=dict)
    passed: bool
    notes: Optional[str] = Field(None, max_length=2000)
    
    @field_validator('success_rate')
    @classmethod
    def validate_success_rate(cls, v: float) -> float:
        if not 0 <= v <= 100:
            raise ValueError("Success rate must be between 0 and 100")
        return v


class LoadTestResultResponse(BaseModel):
    """Schema for load test result response."""
    id: str = Field(alias="_id")
    test_name: str
    concurrent_users: int
    total_requests: int
    duration_seconds: int
    success_rate: float
    avg_response_time_ms: float
    max_response_time_ms: float
    min_response_time_ms: float
    requests_per_second: float
    error_count: int
    error_details: list[Dict[str, Any]]
    resource_usage: Dict[str, Any]
    passed: bool
    notes: Optional[str] = None
    created_at: datetime
    
    class Config:
        populate_by_name = True


# ============= Dashboard and Analytics Schemas =============

class PerformanceDashboard(BaseModel):
    """Comprehensive performance dashboard data."""
    current_metrics: Dict[str, float]
    cache_statistics: Dict[str, Any]
    active_optimizations: int
    pending_recommendations: int
    recent_load_tests: list[LoadTestResultResponse]
    system_health_score: float = Field(ge=0, le=100)
    alerts: list[str] = Field(default_factory=list)


class PerformanceReport(BaseModel):
    """Performance analysis report."""
    period_start: datetime
    period_end: datetime
    metric_aggregations: list[MetricAggregation]
    cache_efficiency: float
    optimization_impact: Dict[str, Any]
    recommendations: list[str]
    summary: str