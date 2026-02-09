import { Injectable, inject, signal } from '@angular/core';
import { ApiService } from '@core/services/api.service';
import {
  AnalyticsMetricsRequest,
  AnalyticsMetricsResponse,
  AnalyticsChartsRequest,
  AnalyticsChartsResponse,
  ReportExportRequest,
  ReportExportResponse,
  DashboardData,
  DashboardConfig,
  RealTimeData,
  CustomEventRequest,
  DateRange,
} from './models/analytics.model';

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private api = inject(ApiService);
  private basePath = '/api/analytics';

  // Real-time data signal
  realTimeData = signal<RealTimeData | null>(null);
  private eventSource: EventSource | null = null;

  /**
   * Get analytics metrics with date range filtering
   * Endpoint: GET /api/v1/analytics/metrics
   */
  getMetrics(request: AnalyticsMetricsRequest): Promise<AnalyticsMetricsResponse> {
    const params = new URLSearchParams();
    params.append('startDate', request.dateRange.startDate);
    params.append('endDate', request.dateRange.endDate);
    
    if (request.metrics?.length) {
      params.append('metrics', request.metrics.join(','));
    }
    if (request.groupBy) {
      params.append('groupBy', request.groupBy);
    }
    if (request.filters) {
      Object.entries(request.filters).forEach(([key, value]) => {
        params.append(`filter_${key}`, String(value));
      });
    }

    return this.api.get<AnalyticsMetricsResponse>(
      `${this.basePath}/v1/analytics/metrics?${params.toString()}`
    );
  }

  /**
   * Get chart data for dashboard visualization
   * Endpoint: GET /api/v1/analytics/charts
   */
  getCharts(request: AnalyticsChartsRequest): Promise<AnalyticsChartsResponse> {
    const params = new URLSearchParams();
    params.append('startDate', request.dateRange.startDate);
    params.append('endDate', request.dateRange.endDate);
    
    if (request.chartTypes?.length) {
      params.append('chartTypes', request.chartTypes.join(','));
    }
    if (request.groupBy) {
      params.append('groupBy', request.groupBy);
    }

    return this.api.get<AnalyticsChartsResponse>(
      `${this.basePath}/v1/analytics/charts?${params.toString()}`
    );
  }

  /**
   * Export analytics report as PDF or CSV
   * Endpoint: POST /api/v1/analytics/reports/export
   */
  exportReport(request: ReportExportRequest): Promise<ReportExportResponse> {
    return this.api.post<ReportExportResponse>(
      `${this.basePath}/v1/analytics/reports/export`,
      request
    );
  }

  /**
   * Get dashboard configuration and data
   * Endpoint: GET /api/v1/analytics/dashboard
   */
  getDashboard(dashboardId?: string): Promise<DashboardData> {
    const url = dashboardId
      ? `${this.basePath}/v1/analytics/dashboard?id=${dashboardId}`
      : `${this.basePath}/v1/analytics/dashboard`;
    return this.api.get<DashboardData>(url);
  }

  /**
   * Update custom dashboard layout
   * Endpoint: PUT /api/v1/analytics/dashboard
   */
  updateDashboard(config: DashboardConfig): Promise<DashboardConfig> {
    return this.api.put<DashboardConfig>(
      `${this.basePath}/v1/analytics/dashboard`,
      config
    );
  }

  /**
   * Get real-time analytics data using Server-Sent Events
   * Endpoint: GET /api/v1/analytics/realtime
   */
  connectRealTime(): void {
    if (this.eventSource) {
      this.eventSource.close();
    }

    this.eventSource = new EventSource(`${this.basePath}/v1/analytics/realtime`);

    this.eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data) as RealTimeData;
        this.realTimeData.set(data);
      } catch (error) {
        console.error('Error parsing real-time data:', error);
      }
    };

    this.eventSource.onerror = (error) => {
      console.error('Real-time connection error:', error);
      this.disconnectRealTime();
    };
  }

  /**
   * Disconnect from real-time analytics stream
   */
  disconnectRealTime(): void {
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }
  }

  /**
   * Track custom analytics event
   * Endpoint: POST /api/v1/analytics/events
   */
  trackEvent(event: CustomEventRequest): Promise<void> {
    return this.api.post<void>(
      `${this.basePath}/v1/analytics/events`,
      event
    );
  }

  /**
   * Helper method to get predefined date ranges
   */
  getDateRangePreset(preset: string): DateRange {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    switch (preset) {
      case 'today':
        return {
          startDate: today.toISOString(),
          endDate: now.toISOString(),
          preset: 'today',
        };
      case 'yesterday':
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        return {
          startDate: yesterday.toISOString(),
          endDate: today.toISOString(),
          preset: 'yesterday',
        };
      case 'last7days':
        const last7 = new Date(today);
        last7.setDate(last7.getDate() - 7);
        return {
          startDate: last7.toISOString(),
          endDate: now.toISOString(),
          preset: 'last7days',
        };
      case 'last30days':
        const last30 = new Date(today);
        last30.setDate(last30.getDate() - 30);
        return {
          startDate: last30.toISOString(),
          endDate: now.toISOString(),
          preset: 'last30days',
        };
      case 'thisMonth':
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        return {
          startDate: monthStart.toISOString(),
          endDate: now.toISOString(),
          preset: 'thisMonth',
        };
      case 'lastMonth':
        const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);
        return {
          startDate: lastMonthStart.toISOString(),
          endDate: lastMonthEnd.toISOString(),
          preset: 'lastMonth',
        };
      default:
        return this.getDateRangePreset('last7days');
    }
  }
}