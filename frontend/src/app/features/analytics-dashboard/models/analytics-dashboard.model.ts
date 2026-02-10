export interface AnalyticsDashboard {
  id: string;
  name: string;
  description?: string;
  widgets: DashboardWidget[];
  dateRange: DateRange;
  createdAt: Date;
  updatedAt: Date;
}

export interface DashboardWidget {
  id: string;
  type: WidgetType;
  title: string;
  position: WidgetPosition;
  config: WidgetConfig;
  data?: any;
}

export interface WidgetPosition {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface WidgetConfig {
  chartType?: ChartType;
  metrics?: string[];
  refreshInterval?: number;
  dataSource?: string;
}

export interface DateRange {
  startDate: Date;
  endDate: Date;
  preset?: DateRangePreset;
}

export interface MetricData {
  label: string;
  value: number;
  change?: number;
  changeType?: 'increase' | 'decrease';
  trend?: number[];
}

export interface ChartData {
  labels: string[];
  datasets: ChartDataset[];
}

export interface ChartDataset {
  label: string;
  data: number[];
  backgroundColor?: string;
  borderColor?: string;
}

export interface ExportOptions {
  format: ExportFormat;
  dateRange: DateRange;
  widgets?: string[];
  includeCharts?: boolean;
}

export interface RealtimeData {
  timestamp: Date;
  value: number;
  metric: string;
}

export type WidgetType = 'metric' | 'chart' | 'table' | 'realtime';
export type ChartType = 'line' | 'bar' | 'pie' | 'doughnut' | 'area';
export type DateRangePreset = 'today' | 'yesterday' | 'last7days' | 'last30days' | 'thisMonth' | 'lastMonth' | 'custom';
export type ExportFormat = 'pdf' | 'excel' | 'csv' | 'png';

export interface CreateAnalyticsDashboard {
  name: string;
  description?: string;
  widgets?: DashboardWidget[];
  dateRange: DateRange;
}

export interface UpdateAnalyticsDashboard {
  name?: string;
  description?: string;
  widgets?: DashboardWidget[];
  dateRange?: DateRange;
}