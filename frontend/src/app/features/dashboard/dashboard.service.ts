import { Injectable, inject } from '@angular/core';
import { ApiService } from '@core/services/api.service';
import {
  DashboardResponse,
  DashboardData,
  DashboardConfig,
  UpdateDashboardRequest,
  ReportExport,
  AnalyticsMetric,
  SubscriptionTier,
  ApiUsage,
  PerformanceMetric
} from './models/dashboard.model';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private api = inject(ApiService);
  private basePath = '/api/dashboard';

  /**
   * Get dashboard configuration and data
   * Endpoint: GET /api/v1/analytics/dashboard
   */
  getDashboard() {
    return this.api.get<DashboardResponse>('/api/v1/analytics/dashboard');
  }

  /**
   * Update custom dashboard layout
   * Endpoint: PUT /api/v1/analytics/dashboard
   */
  updateDashboard(request: UpdateDashboardRequest) {
    return this.api.put<DashboardConfig>('/api/v1/analytics/dashboard', request);
  }

  /**
   * Get real-time dashboard stats
   */
  getStats() {
    return this.api.get<DashboardData['stats']>(`${this.basePath}/stats`);
  }

  /**
   * Get analytics metrics for specified period
   */
  getMetrics(period: 'day' | 'week' | 'month' | 'year' = 'week') {
    return this.api.get<AnalyticsMetric[]>(`${this.basePath}/metrics`, { period });
  }

  /**
   * Get subscription tiers overview
   */
  getSubscriptionTiers() {
    return this.api.get<SubscriptionTier[]>(`${this.basePath}/subscription-tiers`);
  }

  /**
   * Get API usage statistics
   */
  getApiUsage(limit: number = 10) {
    return this.api.get<ApiUsage[]>(`${this.basePath}/api-usage`, { limit });
  }

  /**
   * Get performance metrics
   */
  getPerformanceMetrics() {
    return this.api.get<PerformanceMetric[]>(`${this.basePath}/performance`);
  }

  /**
   * Export analytics report
   */
  exportReport(exportConfig: ReportExport) {
    return this.api.post<Blob>(`${this.basePath}/export`, exportConfig, {
      responseType: 'blob' as any
    });
  }

  /**
   * Refresh dashboard data
   */
  refreshData() {
    return this.api.post<DashboardData>(`${this.basePath}/refresh`, {});
  }

  /**
   * Get chart data for specific metric
   */
  getChartData(metric: string, period: string = 'week') {
    return this.api.get<any>(`${this.basePath}/charts/${metric}`, { period });
  }

  /**
   * Validate user access to dashboard features
   */
  validateAccess(feature: string) {
    return this.api.get<{ hasAccess: boolean; reason?: string }>(
      `${this.basePath}/validate-access`,
      { feature }
    );
  }
}