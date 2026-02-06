from beanie import Document, PydanticObjectId
from pydantic import Field
from datetime import datetime
from typing import Optional, Dict, Any
from enum import Enum


class MetricType(str, Enum):
    """Types of performance metrics tracked."""
    API_RESPONSE_TIME = "api_response_time"
    DATABASE_QUERY_TIME = "database_query_time"
    CACHE_HIT_RATE = "cache_hit_rate"
    MEMORY_USAGE = "memory_usage"
    CPU_USAGE = "cpu_usage"
    TASK_PROCESSING_TIME = "task_processing_time"
    CONCURRENT_USERS = "concurrent_users"
    ERROR_RATE = "error_rate"


class CacheStrategy(str, Enum):
    """Caching strategies available."""
    LRU = "lru"  # Least Recently Used
    LFU = "lfu"  # Least Frequently Used
    FIFO = "fifo"  # First In First Out
    TTL = "ttl"  # Time To Live


class OptimizationStatus(str, Enum):
    """Status of optimization recommendations."""
    PENDING = "pending"
    APPLIED = "applied"
    REJECTED = "rejected"
    MONITORING = "monitoring"


class PerformanceMetric(Document):
    """Performance metrics tracking for monitoring system health and performance."""
    metric_type: MetricType
    value: float
    unit: str  # e.g., "ms", "MB", "%", "count"
    endpoint: Optional[str] = None  # API endpoint if applicable
    user_id: Optional[PydanticObjectId] = None  # User associated with metric
    metadata: Dict[str, Any] = Field(default_factory=dict)  # Additional context
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Settings:
        name = "performance_metrics"
        indexes = [
            "metric_type",
            "timestamp",
            "endpoint",
            [("metric_type", 1), ("timestamp", -1)],
        ]


class CacheConfiguration(Document):
    """Cache configuration for different data types and endpoints."""
    cache_key: str  # Unique identifier for cached data
    strategy: CacheStrategy
    ttl_seconds: int = 300  # Default 5 minutes
    max_size_mb: Optional[int] = None  # Maximum cache size
    enabled: bool = True
    hit_count: int = 0
    miss_count: int = 0
    last_accessed: Optional[datetime] = None
    metadata: Dict[str, Any] = Field(default_factory=dict)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Settings:
        name = "cache_configurations"
        indexes = [
            "cache_key",
            "strategy",
            "enabled",
        ]


class OptimizationRecommendation(Document):
    """AI-generated optimization recommendations based on performance analysis."""
    title: str
    description: str
    metric_type: MetricType
    current_value: float
    target_value: float
    priority: int = Field(ge=1, le=5)  # 1=highest, 5=lowest
    status: OptimizationStatus = OptimizationStatus.PENDING
    estimated_impact: str  # e.g., "20% improvement", "Reduce latency by 100ms"
    implementation_steps: list[str] = Field(default_factory=list)
    applied_at: Optional[datetime] = None
    applied_by: Optional[PydanticObjectId] = None
    results: Optional[Dict[str, Any]] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Settings:
        name = "optimization_recommendations"
        indexes = [
            "status",
            "priority",
            "metric_type",
            [("priority", 1), ("created_at", -1)],
        ]


class LoadTestResult(Document):
    """Results from load testing to validate system scalability."""
    test_name: str
    concurrent_users: int
    total_requests: int
    duration_seconds: int
    success_rate: float  # Percentage
    avg_response_time_ms: float
    max_response_time_ms: float
    min_response_time_ms: float
    requests_per_second: float
    error_count: int
    error_details: list[Dict[str, Any]] = Field(default_factory=list)
    resource_usage: Dict[str, Any] = Field(default_factory=dict)  # CPU, memory, etc.
    passed: bool  # Whether test met acceptance criteria
    notes: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Settings:
        name = "load_test_results"
        indexes = [
            "test_name",
            "concurrent_users",
            "passed",
            "created_at",
        ]