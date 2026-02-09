export interface MetricData {
  id: string;
  name: string;
  value: number;
  change: number;
  changeType: 'increase' | 'decrease' | 'neutral';
  unit?: string;
  icon?: string;
  color?: string;
}

export interface ChartDataPoint {
  timestamp: string;
  value: number;
  label?: string;
}

export interface ChartData {
  id: string;
  title: string;
  type: 'line' | 'bar' | 'pie' | 'area' | 'doughnut';
  data: ChartDataPoint[];
  labels?: string[];
  datasets?: ChartDataset[];
  options?: any;
}

export interface ChartDataset {
  label: string;
  data: number[];
  backgroundColor?: string | string[];
  borderColor?: string;
  borderWidth?: number;
}

export interface DateRange {
  startDate: string;
  endDate: string;
  preset?: 'today' | 'yesterday' | 'last7days' | 'last30days' | 'thisMonth' | 'lastMonth' | 'custom';
}

export interface DashboardConfig {
  id: string;
  name: string;
  layout: DashboardWidget[];
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardWidget {
  id: string;
  type: 'metric' | 'chart' | 'table' | 'custom';
  position: { x: number; y: number; w: number; h: number };
  config: any;
  dataSource?: string;
}

export interface DashboardData {
  config: DashboardConfig;
  metrics: MetricData[];
  charts: ChartData[];
  lastUpdated: string;
}

export interface ReportExportRequest {
  format: 'pdf' | 'csv' | 'excel';
  dateRange: DateRange;
  includeCharts: boolean;
  includeMetrics: boolean;
  sections?: string[];
  fileName?: string;
}

export interface ReportExportResponse {
  downloadUrl: string;
  fileName: string;
  fileSize: number;
  expiresAt: string;
}

export interface RealTimeData {
  timestamp: string;
  metrics: Record<string, number>;
  events: AnalyticsEvent[];
}

export interface AnalyticsEvent {
  id: string;
  type: string;
  category: string;
  action: string;
  label?: string;
  value?: number;
  timestamp: string;
  metadata?: Record<string, any>;
}

export interface AnalyticsMetricsRequest {
  dateRange: DateRange;
  metrics?: string[];
  groupBy?: 'hour' | 'day' | 'week' | 'month';
  filters?: Record<string, any>;
}

export interface AnalyticsMetricsResponse {
  metrics: MetricData[];
  dateRange: DateRange;
  totalRecords: number;
}

export interface AnalyticsChartsRequest {
  dateRange: DateRange;
  chartTypes?: string[];
  groupBy?: 'hour' | 'day' | 'week' | 'month';
}

export interface AnalyticsChartsResponse {
  charts: ChartData[];
  dateRange: DateRange;
}

export interface CustomEventRequest {
  type: string;
  category: string;
  action: string;
  label?: string;
  value?: number;
  metadata?: Record<string, any>;
}