import { Types } from 'mongoose';

/**
 * AnalyticsEvent DTOs
 */
export interface CreateAnalyticsEventDto {
  userId: string | Types.ObjectId;
  eventType: string;
  eventCategory: string;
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

/**
 * DashboardReport DTOs
 */
export interface CreateDashboardReportDto {
  userId: string | Types.ObjectId;
  reportName: string;
  reportType: 'summary' | 'detailed' | 'comparison' | 'trend' | 'custom';
  dateRange: 'today' | 'yesterday' | 'last7days' | 'last30days' | 'last90days' | 'thisMonth' | 'lastMonth' | 'thisYear' | 'custom';
  startDate: Date | string;
  endDate: Date | string;
  metrics: string[];
  filters?: Record<string, any>;
}

export interface UpdateDashboardReportDto {
  reportName?: string;
  reportType?: 'summary' | 'detailed' | 'comparison' | 'trend' | 'custom';
  dateRange?: 'today' | 'yesterday' | 'last7days' | 'last30days' | 'last90days' | 'thisMonth' | 'lastMonth' | 'thisYear' | 'custom';
  startDate?: Date | string;
  endDate?: Date | string;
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
  startDate?: string;
  endDate?: string;
  userId?: string;
  eventType?: string;
  eventCategory?: string;
  groupBy?: 'hour' | 'day' | 'week' | 'month';
}

export interface MetricsResponseDto {
  totalEvents: number;
  uniqueUsers: number;
  eventsByType: Record<string, number>;
  eventsByCategory: Record<string, number>;
  timeline: Array<{
    date: string;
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
  startDate?: string;
  endDate?: string;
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
    backgroundColor?: string | string[];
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
export interface ExportReportDto {
  reportId?: string;
  format: 'pdf' | 'csv' | 'excel';
  startDate?: string;
  endDate?: string;
  metrics?: string[];
  filters?: Record<string, any>;
  includeCharts?: boolean;
}

export interface ExportReportResponseDto {
  exportId: string;
  format: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  downloadUrl?: string;
  expiresAt?: Date;
  createdAt: Date;
}

/**
 * Dashboard Configuration DTOs
 */
export interface DashboardConfigDto {
  layout: Array<{
    id: string;
    type: 'metric' | 'chart' | 'table' | 'custom';
    position: { x: number; y: number; w: number; h: number };
    config: Record<string, any>;
  }>;
  theme?: 'light' | 'dark';
  refreshInterval?: number;
  defaultDateRange?: string;
}

export interface DashboardConfigResponseDto {
  userId: string;
  layout: Array<{
    id: string;
    type: string;
    position: { x: number; y: number; w: number; h: number };
    config: Record<string, any>;
  }>;
  theme: string;
  refreshInterval: number;
  defaultDateRange: string;
  updatedAt: Date;
}

/**
 * Real-time Analytics DTOs
 */
export interface RealtimeQueryDto {
  eventTypes?: string[];
  eventCategories?: string[];
  limit?: number;
}

export interface RealtimeEventDto {
  id: string;
  eventType: string;
  eventCategory: string;
  userId: string;
  timestamp: Date;
  data: Record<string, any>;
}

export interface RealtimeStatsDto {
  activeUsers: number;
  eventsPerMinute: number;
  topEvents: Array<{
    eventType: string;
    count: number;
  }>;
  recentEvents: RealtimeEventDto[];
}