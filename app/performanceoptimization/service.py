from datetime import datetime, timedelta
from typing import Optional
from beanie import PydanticObjectId
from app.performanceoptimization.models import (
    PerformanceMetric,
    CacheConfiguration,
    OptimizationRecommendation,
    LoadTestResult,
    MetricType,
    CacheStrategy,
    OptimizationStatus,
)
from app.performanceoptimization.schemas import (
    PerformanceMetricCreate,
    CacheConfigurationCreate,
    CacheConfigurationUpdate,
    OptimizationRecommendationCreate,
    OptimizationRecommendationUpdate,
    LoadTestResultCreate,
    MetricAggregation,
    PerformanceDashboard,
    PerformanceReport,
)
import statistics
from collections import defaultdict


class PerformanceMetricService:
    """Service for managing performance metrics."""
    
    @staticmethod
    async def create(data: PerformanceMetricCreate) -> PerformanceMetric:
        """Create a new performance metric."""
        metric = PerformanceMetric(**data.model_dump())
        await metric.insert()
        
        # Trigger optimization analysis if metric exceeds thresholds
        await PerformanceMetricService._check_thresholds(metric)
        
        return metric
    
    @staticmethod
    async def get_by_id(id: str) -> PerformanceMetric | None:
        """Get a performance metric by ID."""
        return await PerformanceMetric.get(id)
    
    @staticmethod
    async def get_all(
        skip: int = 0,
        limit: int = 100,
        metric_type: Optional[MetricType] = None,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None,
    ) -> list[PerformanceMetric]:
        """Get all performance metrics with optional filtering."""
        query = PerformanceMetric.find()
        
        if metric_type:
            query = query.find(PerformanceMetric.metric_type == metric_type)
        
        if start_date:
            query = query.find(PerformanceMetric.timestamp >= start_date)
        
        if end_date:
            query = query.find(PerformanceMetric.timestamp <= end_date)
        
        return await query.skip(skip).limit(limit).sort("-timestamp").to_list()
    
    @staticmethod
    async def delete(id: str) -> bool:
        """Delete a performance metric."""
        metric = await PerformanceMetric.get(id)
        if metric:
            await metric.delete()
            return True
        return False
    
    @staticmethod
    async def get_aggregated_metrics(
        metric_type: MetricType,
        start_date: datetime,
        end_date: datetime,
    ) -> MetricAggregation:
        """Get aggregated metrics for a specific type and time period."""
        metrics = await PerformanceMetric.find(
            PerformanceMetric.metric_type == metric_type,
            PerformanceMetric.timestamp >= start_date,
            PerformanceMetric.timestamp <= end_date,
        ).to_list()
        
        if not metrics:
            return MetricAggregation(
                metric_type=metric_type,
                avg_value=0.0,
                min_value=0.0,
                max_value=0.0,
                count=0,
                period_start=start_date,
                period_end=end_date,
            )
        
        values = [m.value for m in metrics]
        
        return MetricAggregation(
            metric_type=metric_type,
            avg_value=statistics.mean(values),
            min_value=min(values),
            max_value=max(values),
            count=len(values),
            period_start=start_date,
            period_end=end_date,
        )
    
    @staticmethod
    async def _check_thresholds(metric: PerformanceMetric) -> None:
        """Check if metric exceeds thresholds and create recommendations."""
        thresholds = {
            MetricType.API_RESPONSE_TIME: 1000,  # 1 second
            MetricType.DATABASE_QUERY_TIME: 500,  # 500ms
            MetricType.ERROR_RATE: 5,  # 5%
            MetricType.MEMORY_USAGE: 80,  # 80%
            MetricType.CPU_USAGE: 80,  # 80%
        }
        
        threshold = thresholds.get(metric.metric_type)
        if threshold and metric.value > threshold:
            # Create optimization recommendation
            recommendation = OptimizationRecommendationCreate(
                title=f"High {metric.metric_type.value} detected",
                description=f"The {metric.metric_type.value} has exceeded the threshold of {threshold}. Current value: {metric.value}",
                metric_type=metric.metric_type,
                current_value=metric.value,
                target_value=threshold * 0.8,  # Target 80% of threshold
                priority=2 if metric.value > threshold * 1.5 else 3,
                estimated_impact=f"Reduce {metric.metric_type.value} by {((metric.value - threshold) / metric.value * 100):.1f}%",
                implementation_steps=[
                    "Analyze current bottlenecks",
                    "Implement caching strategy",
                    "Optimize database queries",
                    "Monitor improvements",
                ],
            )
            await OptimizationRecommendationService.create(recommendation)


class CacheConfigurationService:
    """Service for managing cache configurations."""
    
    @staticmethod
    async def create(data: CacheConfigurationCreate) -> CacheConfiguration:
        """Create a new cache configuration."""
        # Check if cache key already exists
        existing = await CacheConfiguration.find_one(
            CacheConfiguration.cache_key == data.cache_key
        )
        if existing:
            raise ValueError(f"Cache configuration with key '{data.cache_key}' already exists")
        
        cache_config = CacheConfiguration(**data.model_dump())
        await cache_config.insert()
        return cache_config
    
    @staticmethod
    async def get_by_id(id: str) -> CacheConfiguration | None:
        """Get a cache configuration by ID."""
        return await CacheConfiguration.get(id)
    
    @staticmethod
    async def get_by_key(cache_key: str) -> CacheConfiguration | None:
        """Get a cache configuration by cache key."""
        return await CacheConfiguration.find_one(
            CacheConfiguration.cache_key == cache_key
        )
    
    @staticmethod
    async def get_all(
        skip: int = 0,
        limit: int = 100,
        enabled_only: bool = False,
    ) -> list[CacheConfiguration]:
        """Get all cache configurations."""
        query = CacheConfiguration.find()
        
        if enabled_only:
            query = query.find(CacheConfiguration.enabled == True)
        
        return await query.skip(skip).limit(limit).sort("-created_at").to_list()
    
    @staticmethod
    async def update(id: str, data: CacheConfigurationUpdate) -> CacheConfiguration | None:
        """Update a cache configuration."""
        cache_config = await CacheConfiguration.get(id)
        if cache_config:
            update_data = data.model_dump(exclude_unset=True)
            update_data["updated_at"] = datetime.utcnow()
            await cache_config.update({"$set": update_data})
            return await CacheConfiguration.get(id)
        return None
    
    @staticmethod
    async def delete(id: str) -> bool:
        """Delete a cache configuration."""
        cache_config = await CacheConfiguration.get(id)
        if cache_config:
            await cache_config.delete()
            return True
        return False
    
    @staticmethod
    async def record_cache_hit(cache_key: str) -> None:
        """Record a cache hit for statistics."""
        cache_config = await CacheConfigurationService.get_by_key(cache_key)
        if cache_config:
            await cache_config.update({
                "$inc": {"hit_count": 1},
                "$set": {"last_accessed": datetime.utcnow()},
            })
    
    @staticmethod
    async def record_cache_miss(cache_key: str) -> None:
        """Record a cache miss for statistics."""
        cache_config = await CacheConfigurationService.get_by_key(cache_key)
        if cache_config:
            await cache_config.update({
                "$inc": {"miss_count": 1},
                "$set": {"last_accessed": datetime.utcnow()},
            })
    
    @staticmethod
    async def get_cache_statistics() -> dict:
        """Get overall cache statistics."""
        configs = await CacheConfiguration.find_all().to_list()
        
        total_hits = sum(c.hit_count for c in configs)
        total_misses = sum(c.miss_count for c in configs)
        total_requests = total_hits + total_misses
        
        return {
            "total_cache_configs": len(configs),
            "enabled_configs": len([c for c in configs if c.enabled]),
            "total_hits": total_hits,
            "total_misses": total_misses,
            "overall_hit_rate": (total_hits / total_requests * 100) if total_requests > 0 else 0,
            "strategies": defaultdict(int, {c.strategy: configs.count(c) for c in configs}),
        }


class OptimizationRecommendationService:
    """Service for managing optimization recommendations."""
    
    @staticmethod
    async def create(data: OptimizationRecommendationCreate) -> OptimizationRecommendation:
        """Create a new optimization recommendation."""
        recommendation = OptimizationRecommendation(**data.model_dump())
        await recommendation.insert()
        return recommendation
    
    @staticmethod
    async def get_by_id(id: str) -> OptimizationRecommendation | None:
        """Get an optimization recommendation by ID."""
        return await OptimizationRecommendation.get(id)
    
    @staticmethod
    async def get_all(
        skip: int = 0,
        limit: int = 100,
        status: Optional[OptimizationStatus] = None,
        priority: Optional[int] = None,
    ) -> list[OptimizationRecommendation]:
        """Get all optimization recommendations with optional filtering."""
        query = OptimizationRecommendation.find()
        
        if status:
            query = query.find(OptimizationRecommendation.status == status)
        
        if priority:
            query = query.find(OptimizationRecommendation.priority == priority)
        
        return await query.skip(skip).limit(limit).sort("priority", "-created_at").to_list()
    
    @staticmethod
    async def update(id: str, data: OptimizationRecommendationUpdate) -> OptimizationRecommendation | None:
        """Update an optimization recommendation."""
        recommendation = await OptimizationRecommendation.get(id)
        if recommendation:
            update_data = data.model_dump(exclude_unset=True)
            update_data["updated_at"] = datetime.utcnow()
            await recommendation.update({"$set": update_data})
            return await OptimizationRecommendation.get(id)
        return None
    
    @staticmethod
    async def delete(id: str) -> bool:
        """Delete an optimization recommendation."""
        recommendation = await OptimizationRecommendation.get(id)
        if recommendation:
            await recommendation.delete()
            return True
        return False
    
    @staticmethod
    async def apply_recommendation(id: str, user_id: str) -> OptimizationRecommendation | None:
        """Mark a recommendation as applied."""
        recommendation = await OptimizationRecommendation.get(id)
        if recommendation:
            await recommendation.update({
                "$set": {
                    "status": OptimizationStatus.APPLIED,
                    "applied_at": datetime.utcnow(),
                    "applied_by": PydanticObjectId(user_id),
                    "updated_at": datetime.utcnow(),
                }
            })
            return await OptimizationRecommendation.get(id)
        return None
    
    @staticmethod
    async def get_pending_recommendations() -> list[OptimizationRecommendation]:
        """Get all pending recommendations sorted by priority."""
        return await OptimizationRecommendation.find(
            OptimizationRecommendation.status == OptimizationStatus.PENDING
        ).sort("priority").to_list()


class LoadTestResultService:
    """Service for managing load test results."""
    
    @staticmethod
    async def create(data: LoadTestResultCreate) -> LoadTestResult:
        """Create a new load test result."""
        load_test = LoadTestResult(**data.model_dump())
        await load_test.insert()
        
        # Analyze results and create recommendations if needed
        await LoadTestResultService._analyze_results(load_test)
        
        return load_test
    
    @staticmethod
    async def get_by_id(id: str) -> LoadTestResult | None:
        """Get a load test result by ID."""
        return await LoadTestResult.get(id)
    
    @staticmethod
    async def get_all(
        skip: int = 0,
        limit: int = 100,
        passed_only: bool = False,
    ) -> list[LoadTestResult]:
        """Get all load test results."""
        query = LoadTestResult.find()
        
        if passed_only:
            query = query.find(LoadTestResult.passed == True)
        
        return await query.skip(skip).limit(limit).sort("-created_at").to_list()
    
    @staticmethod
    async def delete(id: str) -> bool:
        """Delete a load test result."""
        load_test = await LoadTestResult.get(id)
        if load_test:
            await load_test.delete()
            return True
        return False
    
    @staticmethod
    async def get_by_test_name(test_name: str) -> list[LoadTestResult]:
        """Get all results for a specific test name."""
        return await LoadTestResult.find(
            LoadTestResult.test_name == test_name
        ).sort("-created_at").to_list()
    
    @staticmethod
    async def _analyze_results(load_test: LoadTestResult) -> None:
        """Analyze load test results and create recommendations."""
        recommendations = []
        
        # Check success rate
        if load_test.success_rate < 95:
            recommendations.append(
                OptimizationRecommendationCreate(
                    title="Low success rate in load test",
                    description=f"Load test '{load_test.test_name}' achieved only {load_test.success_rate}% success rate with {load_test.concurrent_users} concurrent users.",
                    metric_type=MetricType.ERROR_RATE,
                    current_value=100 - load_test.success_rate,
                    target_value=5.0,
                    priority=1,
                    estimated_impact="Improve system stability under load",
                    implementation_steps=[
                        "Review error logs",
                        "Identify bottlenecks",
                        "Increase resource allocation",
                        "Implement circuit breakers",
                    ],
                )
            )
        
        # Check response time
        if load_test.avg_response_time_ms > 1000:
            recommendations.append(
                OptimizationRecommendationCreate(
                    title="High response time under load",
                    description=f"Average response time of {load_test.avg_response_time_ms}ms exceeds acceptable threshold.",
                    metric_type=MetricType.API_RESPONSE_TIME,
                    current_value=load_test.avg_response_time_ms,
                    target_value=500.0,
                    priority=2,
                    estimated_impact="Reduce response time by 50%",
                    implementation_steps=[
                        "Implement caching",
                        "Optimize database queries",
                        "Add load balancing",
                        "Use CDN for static assets",
                    ],
                )
            )
        
        # Create recommendations
        for rec_data in recommendations:
            await OptimizationRecommendationService.create(rec_data)


class PerformanceDashboardService:
    """Service for generating performance dashboard data."""
    
    @staticmethod
    async def get_dashboard() -> PerformanceDashboard:
        """Get comprehensive performance dashboard data."""
        # Get current metrics (last hour)
        one_hour_ago = datetime.utcnow() - timedelta(hours=1)
        recent_metrics = await PerformanceMetric.find(
            PerformanceMetric.timestamp >= one_hour_ago
        ).to_list()
        
        # Calculate current metric values
        current_metrics = {}
        for metric_type in MetricType:
            type_metrics = [m for m in recent_metrics if m.metric_type == metric_type]
            if type_metrics:
                current_metrics[metric_type.value] = statistics.mean([m.value for m in type_metrics])
        
        # Get cache statistics
        cache_stats = await CacheConfigurationService.get_cache_statistics()
        
        # Get optimization counts
        active_optimizations = await OptimizationRecommendation.find(
            OptimizationRecommendation.status == OptimizationStatus.APPLIED
        ).count()
        
        pending_recommendations = await OptimizationRecommendation.find(
            OptimizationRecommendation.status == OptimizationStatus.PENDING
        ).count()
        
        # Get recent load tests
        recent_tests = await LoadTestResult.find_all().sort("-created_at").limit(5).to_list()
        
        # Calculate system health score (0-100)
        health_score = await PerformanceDashboardService._calculate_health_score(
            current_metrics, cache_stats, pending_recommendations
        )
        
        # Generate alerts
        alerts = await PerformanceDashboardService._generate_alerts(
            current_metrics, pending_recommendations
        )
        
        return PerformanceDashboard(
            current_metrics=current_metrics,
            cache_statistics=cache_stats,
            active_optimizations=active_optimizations,
            pending_recommendations=pending_recommendations,
            recent_load_tests=[],  # Converted in router
            system_health_score=health_score,
            alerts=alerts,
        )
    
    @staticmethod
    async def _calculate_health_score(
        current_metrics: dict,
        cache_stats: dict,
        pending_recommendations: int,
    ) -> float:
        """Calculate overall system health score."""
        score = 100.0
        
        # Deduct for high response times
        if MetricType.API_RESPONSE_TIME.value in current_metrics:
            response_time = current_metrics[MetricType.API_RESPONSE_TIME.value]
            if response_time > 1000:
                score -= min(20, (response_time - 1000) / 100)
        
        # Deduct for low cache hit rate
        if cache_stats.get("overall_hit_rate", 0) < 70:
            score -= (70 - cache_stats["overall_hit_rate"]) / 2
        
        # Deduct for pending recommendations
        score -= min(15, pending_recommendations * 2)
        
        # Deduct for high error rate
        if MetricType.ERROR_RATE.value in current_metrics:
            error_rate = current_metrics[MetricType.ERROR_RATE.value]
            if error_rate > 1:
                score -= min(25, error_rate * 5)
        
        return max(0, min(100, score))
    
    @staticmethod
    async def _generate_alerts(current_metrics: dict, pending_recommendations: int) -> list[str]:
        """Generate system alerts based on current state."""
        alerts = []
        
        if MetricType.API_RESPONSE_TIME.value in current_metrics:
            if current_metrics[MetricType.API_RESPONSE_TIME.value] > 2000:
                alerts.append("CRITICAL: API response time exceeds 2 seconds")
            elif current_metrics[MetricType.API_RESPONSE_TIME.value] > 1000:
                alerts.append("WARNING: API response time exceeds 1 second")
        
        if MetricType.ERROR_RATE.value in current_metrics:
            if current_metrics[MetricType.ERROR_RATE.value] > 5:
                alerts.append("CRITICAL: Error rate exceeds 5%")
        
        if pending_recommendations > 5:
            alerts.append(f"INFO: {pending_recommendations} optimization recommendations pending review")
        
        return alerts
    
    @staticmethod
    async def generate_report(
        start_date: datetime,
        end_date: datetime,
    ) -> PerformanceReport:
        """Generate a comprehensive performance report for a time period."""
        # Get aggregated metrics for all types
        aggregations = []
        for metric_type in MetricType:
            agg = await PerformanceMetricService.get_aggregated_metrics(
                metric_type, start_date, end_date
            )
            if agg.count > 0:
                aggregations.append(agg)
        
        # Calculate cache efficiency
        cache_stats = await CacheConfigurationService.get_cache_statistics()
        cache_efficiency = cache_stats.get("overall_hit_rate", 0)
        
        # Get optimization impact
        applied_optimizations = await OptimizationRecommendation.find(
            OptimizationRecommendation.status == OptimizationStatus.APPLIED,
            OptimizationRecommendation.applied_at >= start_date,
            OptimizationRecommendation.applied_at <= end_date,
        ).to_list()
        
        optimization_impact = {
            "total_applied": len(applied_optimizations),
            "by_priority": defaultdict(int),
            "by_metric_type": defaultdict(int),
        }
        
        for opt in applied_optimizations:
            optimization_impact["by_priority"][opt.priority] += 1
            optimization_impact["by_metric_type"][opt.metric_type.value] += 1
        
        # Generate recommendations
        recommendations = [
            "Continue monitoring API response times",
            "Review and apply pending optimization recommendations",
            "Conduct regular load testing to ensure scalability",
        ]
        
        if cache_efficiency < 70:
            recommendations.append("Improve cache hit rate by reviewing cache strategies")
        
        # Generate summary
        summary = f"Performance report for period {start_date.date()} to {end_date.date()}. "
        summary += f"Tracked {len(aggregations)} metric types. "
        summary += f"Cache efficiency: {cache_efficiency:.1f}%. "
        summary += f"Applied {len(applied_optimizations)} optimizations."
        
        return PerformanceReport(
            period_start=start_date,
            period_end=end_date,
            metric_aggregations=aggregations,
            cache_efficiency=cache_efficiency,
            optimization_impact=dict(optimization_impact),
            recommendations=recommendations,
            summary=summary,
        )