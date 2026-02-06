from fastapi import APIRouter, HTTPException, Depends, Query, Path
from datetime import datetime, timedelta
from typing import Optional
from app.core.security import get_current_user
from app.performanceoptimization.service import (
    PerformanceMetricService,
    CacheConfigurationService,
    OptimizationRecommendationService,
    LoadTestResultService,
    PerformanceDashboardService,
)
from app.performanceoptimization.schemas import (
    PerformanceMetricCreate,
    PerformanceMetricResponse,
    MetricAggregation,
    CacheConfigurationCreate,
    CacheConfigurationUpdate,
    CacheConfigurationResponse,
    OptimizationRecommendationCreate,
    OptimizationRecommendationUpdate,
    OptimizationRecommendationResponse,
    LoadTestResultCreate,
    LoadTestResultResponse,
    PerformanceDashboard,
    PerformanceReport,
)
from app.performanceoptimization.models import MetricType, OptimizationStatus

router = APIRouter(prefix="/api/performance", tags=["Performance Optimization"])


# ============= Performance Metrics Endpoints =============

@router.post("/metrics", response_model=PerformanceMetricResponse, status_code=201)
async def create_metric(
    data: PerformanceMetricCreate,
    current_user=Depends(get_current_user),
):
    """Create a new performance metric."""
    try:
        metric = await PerformanceMetricService.create(data)
        return PerformanceMetricResponse(
            id=str(metric.id),
            metric_type=metric.metric_type,
            value=metric.value,
            unit=metric.unit,
            endpoint=metric.endpoint,
            user_id=str(metric.user_id) if metric.user_id else None,
            metadata=metric.metadata,
            timestamp=metric.timestamp,
            created_at=metric.created_at,
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/metrics", response_model=list[PerformanceMetricResponse])
async def list_metrics(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    metric_type: Optional[MetricType] = None,
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    current_user=Depends(get_current_user),
):
    """List performance metrics with optional filtering."""
    metrics = await PerformanceMetricService.get_all(
        skip=skip,
        limit=limit,
        metric_type=metric_type,
        start_date=start_date,
        end_date=end_date,
    )
    return [
        PerformanceMetricResponse(
            id=str(m.id),
            metric_type=m.metric_type,
            value=m.value,
            unit=m.unit,
            endpoint=m.endpoint,
            user_id=str(m.user_id) if m.user_id else None,
            metadata=m.metadata,
            timestamp=m.timestamp,
            created_at=m.created_at,
        )
        for m in metrics
    ]


@router.get("/metrics/{id}", response_model=PerformanceMetricResponse)
async def get_metric(
    id: str = Path(..., description="Metric ID"),
    current_user=Depends(get_current_user),
):
    """Get a specific performance metric."""
    metric = await PerformanceMetricService.get_by_id(id)
    if not metric:
        raise HTTPException(status_code=404, detail="Metric not found")
    
    return PerformanceMetricResponse(
        id=str(metric.id),
        metric_type=metric.metric_type,
        value=metric.value,
        unit=metric.unit,
        endpoint=metric.endpoint,
        user_id=str(metric.user_id) if metric.user_id else None,
        metadata=metric.metadata,
        timestamp=metric.timestamp,
        created_at=metric.created_at,
    )


@router.get("/metrics/aggregate/{metric_type}", response_model=MetricAggregation)
async def get_aggregated_metrics(
    metric_type: MetricType,
    start_date: datetime = Query(..., description="Start date for aggregation"),
    end_date: datetime = Query(..., description="End date for aggregation"),
    current_user=Depends(get_current_user),
):
    """Get aggregated metrics for a specific type and time period."""
    return await PerformanceMetricService.get_aggregated_metrics(
        metric_type, start_date, end_date
    )


@router.delete("/metrics/{id}", status_code=204)
async def delete_metric(
    id: str = Path(..., description="Metric ID"),
    current_user=Depends(get_current_user),
):
    """Delete a performance metric."""
    success = await PerformanceMetricService.delete(id)
    if not success:
        raise HTTPException(status_code=404, detail="Metric not found")


# ============= Cache Configuration Endpoints =============

@router.post("/cache", response_model=CacheConfigurationResponse, status_code=201)
async def create_cache_config(
    data: CacheConfigurationCreate,
    current_user=Depends(get_current_user),
):
    """Create a new cache configuration."""
    try:
        cache_config = await CacheConfigurationService.create(data)
        total_requests = cache_config.hit_count + cache_config.miss_count
        hit_rate = (cache_config.hit_count / total_requests * 100) if total_requests > 0 else 0.0
        
        return CacheConfigurationResponse(
            id=str(cache_config.id),
            cache_key=cache_config.cache_key,
            strategy=cache_config.strategy,
            ttl_seconds=cache_config.ttl_seconds,
            max_size_mb=cache_config.max_size_mb,
            enabled=cache_config.enabled,
            hit_count=cache_config.hit_count,
            miss_count=cache_config.miss_count,
            hit_rate=hit_rate,
            last_accessed=cache_config.last_accessed,
            metadata=cache_config.metadata,
            created_at=cache_config.created_at,
            updated_at=cache_config.updated_at,
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/cache", response_model=list[CacheConfigurationResponse])
async def list_cache_configs(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    enabled_only: bool = Query(False),
    current_user=Depends(get_current_user),
):
    """List cache configurations."""
    configs = await CacheConfigurationService.get_all(
        skip=skip, limit=limit, enabled_only=enabled_only
    )
    return [
        CacheConfigurationResponse(
            id=str(c.id),
            cache_key=c.cache_key,
            strategy=c.strategy,
            ttl_seconds=c.ttl_seconds,
            max_size_mb=c.max_size_mb,
            enabled=c.enabled,
            hit_count=c.hit_count,
            miss_count=c.miss_count,
            hit_rate=(c.hit_count / (c.hit_count + c.miss_count) * 100) if (c.hit_count + c.miss_count) > 0 else 0.0,
            last_accessed=c.last_accessed,
            metadata=c.metadata,
            created_at=c.created_at,
            updated_at=c.updated_at,
        )
        for c in configs
    ]


@router.get("/cache/{id}", response_model=CacheConfigurationResponse)
async def get_cache_config(
    id: str = Path(..., description="Cache configuration ID"),
    current_user=Depends(get_current_user),
):
    """Get a specific cache configuration."""
    cache_config = await CacheConfigurationService.get_by_id(id)
    if not cache_config:
        raise HTTPException(status_code=404, detail="Cache configuration not found")
    
    total_requests = cache_config.hit_count + cache_config.miss_count
    hit_rate = (cache_config.hit_count / total_requests * 100) if total_requests > 0 else 0.0
    
    return CacheConfigurationResponse(
        id=str(cache_config.id),
        cache_key=cache_config.cache_key,
        strategy=cache_config.strategy,
        ttl_seconds=cache_config.ttl_seconds,
        max_size_mb=cache_config.max_size_mb,
        enabled=cache_config.enabled,
        hit_count=cache_config.hit_count,
        miss_count=cache_config.miss_count,
        hit_rate=hit_rate,
        last_accessed=cache_config.last_accessed,
        metadata=cache_config.metadata,
        created_at=cache_config.created_at,
        updated_at=cache_config.updated_at,
    )


@router.put("/cache/{id}", response_model=CacheConfigurationResponse)
async def update_cache_config(
    id: str,
    data: CacheConfigurationUpdate,
    current_user=Depends(get_current_user),
):
    """Update a cache configuration."""
    cache_config = await CacheConfigurationService.update(id, data)
    if not cache_config:
        raise HTTPException(status_code=404, detail="Cache configuration not found")
    
    total_requests = cache_config.hit_count + cache_config.miss_count
    hit_rate = (cache_config.hit_count / total_requests * 100) if total_requests > 0 else 0.0
    
    return CacheConfigurationResponse(
        id=str(cache_config.id),
        cache_key=cache_config.cache_key,
        strategy=cache_config.strategy,
        ttl_seconds=cache_config.ttl_seconds,
        max_size_mb=cache_config.max_size_mb,
        enabled=cache_config.enabled,
        hit_count=cache_config.hit_count,
        miss_count=cache_config.miss_count,
        hit_rate=hit_rate,
        last_accessed=cache_config.last_accessed,
        metadata=cache_config.metadata,
        created_at=cache_config.created_at,
        updated_at=cache_config.updated_at,
    )


@router.delete("/cache/{id}", status_code=204)
async def delete_cache_config(
    id: str = Path(..., description="Cache configuration ID"),
    current_user=Depends(get_current_user),
):
    """Delete a cache configuration."""
    success = await CacheConfigurationService.delete(id)
    if not success:
        raise HTTPException(status_code=404, detail="Cache configuration not found")


@router.get("/cache/statistics/overview")
async def get_cache_statistics(current_user=Depends(get_current_user)):
    """Get overall cache statistics."""
    return await CacheConfigurationService.get_cache_statistics()


# ============= Optimization Recommendations Endpoints =============

@router.post("/optimizations", response_model=OptimizationRecommendationResponse, status_code=201)
async def create_optimization(
    data: OptimizationRecommendationCreate,
    current_user=Depends(get_current_user),
):
    """Create a new optimization recommendation."""
    try:
        optimization = await OptimizationRecommendationService.create(data)
        return OptimizationRecommendationResponse(
            id=str(optimization.id),
            title=optimization.title,
            description=optimization.description,
            metric_type=optimization.metric_type,
            current_value=optimization.current_value,
            target_value=optimization.target_value,
            priority=optimization.priority,
            status=optimization.status,
            estimated_impact=optimization.estimated_impact,
            implementation_steps=optimization.implementation_steps,
            applied_at=optimization.applied_at,
            applied_by=str(optimization.applied_by) if optimization.applied_by else None,
            results=optimization.results,
            created_at=optimization.created_at,
            updated_at=optimization.updated_at,
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/optimizations", response_model=list[OptimizationRecommendationResponse])
async def list_optimizations(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    status: Optional[OptimizationStatus] = None,
    priority: Optional[int] = Query(None, ge=1, le=5),
    current_user=Depends(get_current_user),
):
    """List optimization recommendations with optional filtering."""
    optimizations = await OptimizationRecommendationService.get_all(
        skip=skip, limit=limit, status=status, priority=priority
    )
    return [
        OptimizationRecommendationResponse(
            id=str(o.id),
            title=o.title,
            description=o.description,
            metric_type=o.metric_type,
            current_value=o.current_value,
            target_value=o.target_value,
            priority=o.priority,
            status=o.status,
            estimated_impact=o.estimated_impact,
            implementation_steps=o.implementation_steps,
            applied_at=o.applied_at,
            applied_by=str(o.applied_by) if o.applied_by else None,
            results=o.results,
            created_at=o.created_at,
            updated_at=o.updated_at,
        )
        for o in optimizations
    ]


@router.get("/optimizations/pending", response_model=list[OptimizationRecommendationResponse])
async def get_pending_optimizations(current_user=Depends(get_current_user)):
    """Get all pending optimization recommendations sorted by priority."""
    optimizations = await OptimizationRecommendationService.get_pending_recommendations()
    return [
        OptimizationRecommendationResponse(
            id=str(o.id),
            title=o.title,
            description=o.description,
            metric_type=o.metric_type,
            current_value=o.current_value,
            target_value=o.target_value,
            priority=o.priority,
            status=o.status,
            estimated_impact=o.estimated_impact,
            implementation_steps=o.implementation_steps,
            applied_at=o.applied_at,
            applied_by=str(o.applied_by) if o.applied_by else None,
            results=o.results,
            created_at=o.created_at,
            updated_at=o.updated_at,
        )
        for o in optimizations
    ]


@router.get("/optimizations/{id}", response_model=OptimizationRecommendationResponse)
async def get_optimization(
    id: str = Path(..., description="Optimization recommendation ID"),
    current_user=Depends(get_current_user),
):
    """Get a specific optimization recommendation."""
    optimization = await OptimizationRecommendationService.get_by_id(id)
    if not optimization:
        raise HTTPException(status_code=404, detail="Optimization recommendation not found")
    
    return OptimizationRecommendationResponse(
        id=str(optimization.id),
        title=optimization.title,
        description=optimization.description,
        metric_type=optimization.metric_type,
        current_value=optimization.current_value,
        target_value=optimization.target_value,
        priority=optimization.priority,
        status=optimization.status,
        estimated_impact=optimization.estimated_impact,
        implementation_steps=optimization.implementation_steps,
        applied_at=optimization.applied_at,
        applied_by=str(optimization.applied_by) if optimization.applied_by else None,
        results=optimization.results,
        created_at=optimization.created_at,
        updated_at=optimization.updated_at,
    )


@router.put("/optimizations/{id}", response_model=OptimizationRecommendationResponse)
async def update_optimization(
    id: str,
    data: OptimizationRecommendationUpdate,
    current_user=Depends(get_current_user),
):
    """Update an optimization recommendation."""
    optimization = await OptimizationRecommendationService.update(id, data)
    if not optimization:
        raise HTTPException(status_code=404, detail="Optimization recommendation not found")
    
    return OptimizationRecommendationResponse(
        id=str(optimization.id),
        title=optimization.title,
        description=optimization.description,
        metric_type=optimization.metric_type,
        current_value=optimization.current_value,
        target_value=optimization.target_value,
        priority=optimization.priority,
        status=optimization.status,
        estimated_impact=optimization.estimated_impact,
        implementation_steps=optimization.implementation_steps,
        applied_at=optimization.applied_at,
        applied_by=str(optimization.applied_by) if optimization.applied_by else None,
        results=optimization.results,
        created_at=optimization.created_at,
        updated_at=optimization.updated_at,
    )


@router.post("/optimizations/{id}/apply", response_model=OptimizationRecommendationResponse)
async def apply_optimization(
    id: str = Path(..., description="Optimization recommendation ID"),
    current_user=Depends(get_current_user),
):
    """Mark an optimization recommendation as applied."""
    optimization = await OptimizationRecommendationService.apply_recommendation(
        id, str(current_user["_id"])
    )
    if not optimization:
        raise HTTPException(status_code=404, detail="Optimization recommendation not found")
    
    return OptimizationRecommendationResponse(
        id=str(optimization.id),
        title=optimization.title,
        description=optimization.description,
        metric_type=optimization.metric_type,
        current_value=optimization.current_value,
        target_value=optimization.target_value,
        priority=optimization.priority,
        status=optimization.status,
        estimated_impact=optimization.estimated_impact,
        implementation_steps=optimization.implementation_steps,
        applied_at=optimization.applied_at,
        applied_by=str(optimization.applied_by) if optimization.applied_by else None,
        results=optimization.results,
        created_at=optimization.created_at,
        updated_at=optimization.updated_at,
    )


@router.delete("/optimizations/{id}", status_code=204)
async def delete_optimization(
    id: str = Path(..., description="Optimization recommendation ID"),
    current_user=Depends(get_current_user),
):
    """Delete an optimization recommendation."""
    success = await OptimizationRecommendationService.delete(id)
    if not success:
        raise HTTPException(status_code=404, detail="Optimization recommendation not found")


# ============= Load Test Results Endpoints =============

@router.post("/load-tests", response_model=LoadTestResultResponse, status_code=201)
async def create_load_test(
    data: LoadTestResultCreate,
    current_user=Depends(get_current_user),
):
    """Create a new load test result."""
    try:
        load_test = await LoadTestResultService.create(data)
        return LoadTestResultResponse(
            id=str(load_test.id),
            test_name=load_test.test_name,
            concurrent_users=load_test.concurrent_users,
            total_requests=load_test.total_requests,
            duration_seconds=load_test.duration_seconds,
            success_rate=load_test.success_rate,
            avg_response_time_ms=load_test.avg_response_time_ms,
            max_response_time_ms=load_test.max_response_time_ms,
            min_response_time_ms=load_test.min_response_time_ms,
            requests_per_second=load_test.requests_per_second,
            error_count=load_test.error_count,
            error_details=load_test.error_details,
            resource_usage=load_test.resource_usage,
            passed=load_test.passed,
            notes=load_test.notes,
            created_at=load_test.created_at,
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/load-tests", response_model=list[LoadTestResultResponse])
async def list_load_tests(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    passed_only: bool = Query(False),
    current_user=Depends(get_current_user),
):
    """List load test results."""
    load_tests = await LoadTestResultService.get_all(
        skip=skip, limit=limit, passed_only=passed_only
    )
    return [
        LoadTestResultResponse(
            id=str(lt.id),
            test_name=lt.test_name,
            concurrent_users=lt.concurrent_users,
            total_requests=lt.total_requests,
            duration_seconds=lt.duration_seconds,
            success_rate=lt.success_rate,
            avg_response_time_ms=lt.avg_response_time_ms,
            max_response_time_ms=lt.max_response_time_ms,
            min_response_time_ms=lt.min_response_time_ms,
            requests_per_second=lt.requests_per_second,
            error_count=lt.error_count,
            error_details=lt.error_details,
            resource_usage=lt.resource_usage,
            passed=lt.passed,
            notes=lt.notes,
            created_at=lt.created_at,
        )
        for lt in load_tests
    ]


@router.get("/load-tests/{id}", response_model=LoadTestResultResponse)
async def get_load_test(
    id: str = Path(..., description="Load test result ID"),
    current_user=Depends(get_current_user),
):
    """Get a specific load test result."""
    load_test = await LoadTestResultService.get_by_id(id)
    if not load_test:
        raise HTTPException(status_code=404, detail="Load test result not found")
    
    return LoadTestResultResponse(
        id=str(load_test.id),
        test_name=load_test.test_name,
        concurrent_users=load_test.concurrent_users,
        total_requests=load_test.total_requests,
        duration_seconds=load_test.duration_seconds,
        success_rate=load_test.success_rate,
        avg_response_time_ms=load_test.avg_response_time_ms,
        max_response_time_ms=load_test.max_response_time_ms,
        min_response_time_ms=load_test.min_response_time_ms,
        requests_per_second=load_test.requests_per_second,
        error_count=load_test.error_count,
        error_details=load_test.error_details,
        resource_usage=load_test.resource_usage,
        passed=load_test.passed,
        notes=load_test.notes,
        created_at=load_test.created_at,
    )


@router.get("/load-tests/by-name/{test_name}", response_model=list[LoadTestResultResponse])
async def get_load_tests_by_name(
    test_name: str = Path(..., description="Test name"),
    current_user=Depends(get_current_user),
):
    """Get all load test results for a specific test name."""
    load_tests = await LoadTestResultService.get_by_test_name(test_name)
    return [
        LoadTestResultResponse(
            id=str(lt.id),
            test_name=lt.test_name,
            concurrent_users=lt.concurrent_users,
            total_requests=lt.total_requests,
            duration_seconds=lt.duration_seconds,
            success_rate=lt.success_rate,
            avg_response_time_ms=lt.avg_response_time_ms,
            max_response_time_ms=lt.max_response_time_ms,
            min_response_time_ms=lt.min_response_time_ms,
            requests_per_second=lt.requests_per_second,
            error_count=lt.error_count,
            error_details=lt.error_details,
            resource_usage=lt.resource_usage,
            passed=lt.passed,
            notes=lt.notes,
            created_at=lt.created_at,
        )
        for lt in load_tests
    ]


@router.delete("/load-tests/{id}", status_code=204)
async def delete_load_test(
    id: str = Path(..., description="Load test result ID"),
    current_user=Depends(get_current_user),
):
    """Delete a load test result."""
    success = await LoadTestResultService.delete(id)
    if not success:
        raise HTTPException(status_code=404, detail="Load test result not found")


# ============= Dashboard and Reporting Endpoints =============

@router.get("/dashboard", response_model=PerformanceDashboard)
async def get_dashboard(current_user=Depends(get_current_user)):
    """Get comprehensive performance dashboard data."""
    dashboard = await PerformanceDashboardService.get_dashboard()
    
    # Get recent load tests for dashboard
    recent_tests = await LoadTestResult.find_all().sort("-created_at").limit(5).to_list()
    dashboard.recent_load_tests = [
        LoadTestResultResponse(
            id=str(lt.id),
            test_name=lt.test_name,
            concurrent_users=lt.concurrent_users,
            total_requests=lt.total_requests,
            duration_seconds=lt.duration_seconds,
            success_rate=lt.success_rate,
            avg_response_time_ms=lt.avg_response_time_ms,
            max_response_time_ms=lt.max_response_time_ms,
            min_response_time_ms=lt.min_response_time_ms,
            requests_per_second=lt.requests_per_second,
            error_count=lt.error_count,
            error_details=lt.error_details,
            resource_usage=lt.resource_usage,
            passed=lt.passed,
            notes=lt.notes,
            created_at=lt.created_at,
        )
        for lt in recent_tests
    ]
    
    return dashboard


@router.get("/report", response_model=PerformanceReport)
async def generate_report(
    start_date: datetime = Query(..., description="Report start date"),
    end_date: datetime = Query(..., description="Report end date"),
    current_user=Depends(get_current_user),
):
    """Generate a comprehensive performance report for a time period."""
    if end_date <= start_date:
        raise HTTPException(status_code=400, detail="End date must be after start date")
    
    if (end_date - start_date).days > 90:
        raise HTTPException(status_code=400, detail="Report period cannot exceed 90 days")
    
    return await PerformanceDashboardService.generate_report(start_date, end_date)