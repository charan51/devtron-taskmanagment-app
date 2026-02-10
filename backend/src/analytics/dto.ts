import { Types } from 'mongoose';

/**
 * AnalyticsEvent DTOs
 */
export interface CreateAnalyticsEventDto {
  userId: string | Types.ObjectId;
  eventType: string;
  eventCategory: 'user_action' | 'system_event' | 'api_call' | 'page_view' | 'error' | 'performance' | 'security';
  eventData: Record<string, any>;
  userAgent: string;
  ipAddress: string;
}

export interface AnalyticsEventResponseDto {
  id: string;
  userId: string;
  eventType: string;
  eventCategory: string;
  eventData: Record<string, any>;
  userAgent: string;
  ipAddress: string;
  createdAt: Date;
}

export interface AnalyticsEventQueryDto {
  userId?: string;
  eventType?: string;
  eventCategory?: string;
  startDate?: Date;
  endDate?: Date;
  skip?: number;
  limit?: number;
}

/**
 * DashboardReport DTOs
 */
export interface CreateDashboardReportDto {
  userId: string | Types.ObjectId;
  reportName: string;
  reportType: 'summary' | 'detailed' | 'comparison' | 'trend' | 'custom' | 'realtime';
  dateRange: 'today' | 'yesterday' | 'last_7_days' | 'last_30_days' | 'last_90_days' | 'this_month' | 'last_month' | 'this_year' | 'custom';
  startDate: Date;
  endDate: Date;
  metrics: string[];
  filters?: Record<string, any>;
}

export interface UpdateDashboardReportDto {
  reportName?: string;
  reportType?: 'summary' | 'detailed' | 'comparison' | 'trend' | 'custom' | 'realtime';
  dateRange?: 'today' | 'yesterday' | 'last_7_days' | 'last_30_days' | 'last_90_days' | 'this_month' | 'last_month' | 'this_year' | 'custom';
  startDate?: Date;
  endDate?: Date;
  metrics?: string[];
  filters?: Record<string, any>;
}

export interface DashboardReportResponseDto {
  id: string;
  userId: string;
  reportName: string;
  reportType: string;
  dateRange: string;
  startDate: Date;
  endDate: Date;
  metrics: string[];
  filters?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Analytics Metrics DTOs
 */
export interface MetricsQueryDto {
  userId?: string;
  startDate?: Date;
  endDate?: Date;
  groupBy?: 'hour' | 'day' | 'week' | 'month';
  eventTypes?: string[];
  eventCategories?: string[];
}

export interface MetricsResponseDto {
  totalEvents: number;
  uniqueUsers: number;
  eventsByType: Record<string, number>;
  eventsByCategory: Record<string, number>;
  timeSeriesData: Array<{
    timestamp: Date;
    count: number;
  }>;
  topEvents: Array<{
    eventType: string;
    count: number;
  }>;
}

/**
 * Chart Data DTOs
 */
export interface ChartQueryDto {
  chartType: 'line' | 'bar' | 'pie' | 'area' | 'scatter';
  metric: string;
  startDate?: Date;
  endDate?: Date;
  groupBy?: 'hour' | 'day' | 'week' | 'month';
  filters?: Record<string, any>;
}

export interface ChartDataResponseDto {
  chartType: string;
  metric: string;
  labels: string[];
  datasets: Array<{
    label: string;
    data: number[];
    backgroundColor?: string;
    borderColor?: string;
  }>;
  metadata: {
    total: number;
    average: number;
    min: number;
    max: number;
  };
}

/**
 * Report Export DTOs
 */
export interface ReportExportDto {
  reportId?: string;
  format: 'pdf' | 'csv' | 'excel' | 'json';
  startDate?: Date;
  endDate?: Date;
  metrics?: string[];
  filters?: Record<string, any>;
  includeCharts?: boolean;
}

export interface ReportExportResponseDto {
  exportId: string;
  format: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  downloadUrl?: string;
  expiresAt?: Date;
  createdAt: Date;
}

/**
 * Real-time Analytics DTOs
 */
export interface RealtimeMetricsDto {
  activeUsers: number;
  eventsPerMinute: number;
  topPages: Array<{
    page: string;
    views: number;
  }>;
  recentEvents: Array<{
    eventType: string;
    timestamp: Date;
    userId: string;
  }>;
  systemHealth: {
    status: 'healthy' | 'degraded' | 'down';
    responseTime: number;
    errorRate: number;
  };
}

/**
 * Dashboard Layout DTOs
 */
export interface DashboardLayoutDto {
  userId: string;
  layoutName: string;
  widgets: Array<{
    id: string;
    type: string;
    position: { x: number; y: number; w: number; h: number };
    config: Record<string, any>;
  }>;
}

/**
 * Validation Error Response
 */
export interface ValidationErrorDto {
  field: string;
  message: string;
  value?: any;
}

export interface ErrorResponseDto {
  message: string;
  errors?: ValidationErrorDto[];
  statusCode: number;
}