import { Injectable, inject } from '@angular/core';
import { ApiService } from '@core/services/api.service';
import {
  AnalyticsDashboard,
  CreateAnalyticsDashboard,
  UpdateAnalyticsDashboard,
  MetricData,
  ChartData,
  ExportOptions,
  RealtimeData,
  DateRange
} from './models/analytics-dashboard.model';

@Injectable({ providedIn: 'root' })
export class AnalyticsDashboardService {
  private api = inject(ApiService);
  private basePath = '/api/analyticsdashboard';

  /**
   * Get all analytics dashboards
   */
  getAll() {
    return this.api.get<AnalyticsDashboard[]>(this.basePath);
  }

  /**
   * Get analytics dashboard by ID
   */
  getById(id: string) {
    return this.api.get<AnalyticsDashboard>(`${this.basePath}/${id}`);
  }

  /**
   * Create new analytics dashboard
   */
  create(data: CreateAnalyticsDashboard) {
    return this.api.post<AnalyticsDashboard>(this.basePath, data);
  }

  /**
   * Update existing analytics dashboard
   */
  update(id: string, data: UpdateAnalyticsDashboard) {
    return this.api.put<AnalyticsDashboard>(`${this.basePath}/${id}`, data);
  }

  /**
   * Delete analytics dashboard
   */
  delete(id: string) {
    return this.api.delete<void>(`${this.basePath}/${id}`);
  }

  /**
   * Get metrics data for dashboard
   */
  getMetrics(dashboardId: string, dateRange: DateRange) {
    return this.api.post<MetricData[]>(`${this.basePath}/${dashboardId}/metrics`, dateRange);
  }

  /**
   * Get chart data for specific widget
   */
  getChartData(dashboardId: string, widgetId: string, dateRange: DateRange) {
    return this.api.post<ChartData>(
      `${this.basePath}/${dashboardId}/widgets/${widgetId}/data`,
      dateRange
    );
  }

  /**
   * Export dashboard data
   */
  exportDashboard(dashboardId: string, options: ExportOptions) {
    return this.api.post<Blob>(
      `${this.basePath}/${dashboardId}/export`,
      options,
      { responseType: 'blob' as any }
    );
  }

  /**
   * Get realtime data stream
   */
  getRealtimeData(dashboardId: string, widgetId: string) {
    return this.api.get<RealtimeData[]>(
      `${this.basePath}/${dashboardId}/widgets/${widgetId}/realtime`
    );
  }

  /**
   * Update widget position
   */
  updateWidgetPosition(dashboardId: string, widgetId: string, position: any) {
    return this.api.put<void>(
      `${this.basePath}/${dashboardId}/widgets/${widgetId}/position`,
      position
    );
  }

  /**
   * Add widget to dashboard
   */
  addWidget(dashboardId: string, widget: any) {
    return this.api.post<AnalyticsDashboard>(
      `${this.basePath}/${dashboardId}/widgets`,
      widget
    );
  }

  /**
   * Remove widget from dashboard
   */
  removeWidget(dashboardId: string, widgetId: string) {
    return this.api.delete<void>(
      `${this.basePath}/${dashboardId}/widgets/${widgetId}`
    );
  }
}