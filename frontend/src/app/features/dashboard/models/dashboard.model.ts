export interface DashboardStats {
  totalUsers: number;
  activeSubscriptions: number;
  apiCalls: number;
  revenue: number;
  growth: {
    users: number;
    subscriptions: number;
    apiCalls: number;
    revenue: number;
  };
}

export interface AnalyticsMetric {
  id: string;
  name: string;
  value: number;
  change: number;
  trend: 'up' | 'down' | 'stable';
  period: string;
}

export interface ChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor?: string;
    borderColor?: string;
  }[];
}

export interface DashboardWidget {
  id: string;
  type: 'stats' | 'chart' | 'list' | 'activity';
  title: string;
  position: { x: number; y: number; w: number; h: number };
  data: any;
  visible: boolean;
}

export interface DashboardLayout {
  id: string;
  name: string;
  widgets: DashboardWidget[];
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RecentActivity {
  id: string;
  type: 'user' | 'subscription' | 'api' | 'system';
  title: string;
  description: string;
  timestamp: string;
  icon?: string;
  severity?: 'info' | 'warning' | 'error' | 'success';
}

export interface SubscriptionTier {
  id: string;
  name: string;
  price: number;
  features: string[];
  activeUsers: number;
  maxUsers: number;
  apiLimit: number;
}

export interface PerformanceMetric {
  id: string;
  name: string;
  value: number;
  unit: string;
  status: 'good' | 'warning' | 'critical';
  threshold: number;
}

export interface ExportOptions {
  format: 'csv' | 'pdf' | 'excel' | 'json';
  dateRange: { start: string; end: string };
  metrics: string[];
}

export interface DashboardConfig {
  refreshInterval: number;
  defaultView: string;
  enableNotifications: boolean;
  theme: 'light' | 'dark';
}

export interface ApiAccessStats {
  totalCalls: number;
  successRate: number;
  averageResponseTime: number;
  errorRate: number;
  topEndpoints: { endpoint: string; calls: number }[];
}