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
  type: 'stat' | 'chart' | 'list' | 'metric';
  title: string;
  position: { x: number; y: number; w: number; h: number };
  data: any;
  visible: boolean;
}

export interface DashboardConfig {
  id: string;
  userId: string;
  layout: DashboardWidget[];
  theme: 'light' | 'dark';
  refreshInterval: number;
  createdAt: string;
  updatedAt: string;
}

export interface SubscriptionTier {
  id: string;
  name: string;
  price: number;
  features: string[];
  apiLimit: number;
  activeUsers: number;
  color: string;
}

export interface ApiUsage {
  endpoint: string;
  calls: number;
  avgResponseTime: number;
  errorRate: number;
  lastCalled: string;
}

export interface PerformanceMetric {
  metric: string;
  value: number;
  unit: string;
  status: 'good' | 'warning' | 'critical';
  threshold: number;
}

export interface ReportExport {
  format: 'pdf' | 'csv' | 'excel';
  dateRange: {
    start: string;
    end: string;
  };
  metrics: string[];
}

export interface DashboardData {
  stats: DashboardStats;
  metrics: AnalyticsMetric[];
  charts: {
    userGrowth: ChartData;
    revenueByTier: ChartData;
    apiUsage: ChartData;
  };
  subscriptionTiers: SubscriptionTier[];
  apiUsage: ApiUsage[];
  performance: PerformanceMetric[];
  recentActivity: ActivityItem[];
}

export interface ActivityItem {
  id: string;
  type: 'user' | 'subscription' | 'api' | 'system';
  message: string;
  timestamp: string;
  severity: 'info' | 'warning' | 'error';
}

export interface UpdateDashboardRequest {
  layout?: DashboardWidget[];
  theme?: 'light' | 'dark';
  refreshInterval?: number;
}

export interface DashboardResponse {
  config: DashboardConfig;
  data: DashboardData;
}