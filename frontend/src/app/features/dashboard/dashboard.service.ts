import { Injectable, inject } from '@angular/core';
import { ApiService } from '@core/services/api.service';
import {
  DashboardStats,
  AnalyticsMetric,
  ChartData,
  DashboardLayout,
  RecentActivity,
  SubscriptionTier,
  PerformanceMetric,
  ExportOptions,
  DashboardConfig,
  ApiAccessStats
} from './models/dashboard.model';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private api = inject(ApiService);
  private basePath = '/api/dashboard';
  private analyticsPath = '/api/analytics/dashboard';

  // Dashboard Stats
  getDashboardStats() {
    return this.api.get<DashboardStats>(`${this.basePath}/stats`);
  }

  // Analytics Dashboard
  getAnalyticsDashboard() {
    return this.api.get<DashboardLayout>(this.analyticsPath);
  }

  createCustomDashboard(layout: Partial<DashboardLayout>) {
    return this.api.post<DashboardLayout>(this.analyticsPath, layout);
  }

  updateDashboardLayout(id: string, layout: Partial<DashboardLayout>) {
    return this.api.put<DashboardLayout>(`${this.analyticsPath}/${id}`, layout);
  }

  deleteDashboardLayout(id: string) {
    return this.api.delete(`${this.analyticsPath}/${id}`);
  }

  // Analytics Metrics
  getAnalyticsMetrics(period: string = '30d') {
    return this.api.get<AnalyticsMetric[]>(`${this.basePath}/metrics`, { period });
  }

  getChartData(metricId: string, period: string = '30d') {
    return this.api.get<ChartData>(`${this.basePath}/charts/${metricId}`, { period });
  }

  // Recent Activity
  getRecentActivity(limit: number = 10) {
    return this.api.get<RecentActivity[]>(`${this.basePath}/activity`, { limit: limit.toString() });
  }

  // Subscription Tiers
  getSubscriptionTiers() {
    return this.api.get<SubscriptionTier[]>(`${this.basePath}/subscriptions`);
  }

  getSubscriptionStats() {
    return this.api.get<any>(`${this.basePath}/subscriptions/stats`);
  }

  // Performance Metrics
  getPerformanceMetrics() {
    return this.api.get<PerformanceMetric[]>(`${this.basePath}/performance`);
  }

  getSystemHealth() {
    return this.api.get<any>(`${this.basePath}/health`);
  }

  // API Access Stats
  getApiAccessStats(period: string = '24h') {
    return this.api.get<ApiAccessStats>(`${this.basePath}/api-stats`, { period });
  }

  // Export Functionality
  exportAnalytics(options: ExportOptions) {
    return this.api.post<Blob>(`${this.basePath}/export`, options, {
      responseType: 'blob' as any
    });
  }

  // Dashboard Configuration
  getDashboardConfig() {
    return this.api.get<DashboardConfig>(`${this.basePath}/config`);
  }

  updateDashboardConfig(config: Partial<DashboardConfig>) {
    return this.api.put<DashboardConfig>(`${this.basePath}/config`, config);
  }

  // Real-time Updates
  refreshDashboard() {
    return this.api.post<void>(`${this.basePath}/refresh`, {});
  }

  // Navigation Quick Links
  getQuickLinks() {
    return this.api.get<any[]>(`${this.basePath}/quick-links`);
  }
}