export interface PerformanceMetric {
  id: string;
  timestamp: Date;
  metricType: 'cpu' | 'memory' | 'disk' | 'network' | 'response_time';
  value: number;
  unit: string;
  threshold?: number;
  status: 'normal' | 'warning' | 'critical';
}

export interface UptimeStatus {
  id: string;
  serviceName: string;
  status: 'up' | 'down' | 'degraded';
  uptime: number;
  lastChecked: Date;
  responseTime: number;
  incidents: number;
}

export interface OptimizationRecommendation {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  category: 'performance' | 'security' | 'cost' | 'reliability';
  estimatedImpact: string;
  implementationEffort: 'low' | 'medium' | 'high';
  status: 'pending' | 'in_progress' | 'completed' | 'dismissed';
  createdAt: Date;
}

export interface SystemHealth {
  id: string;
  overallStatus: 'healthy' | 'warning' | 'critical';
  healthScore: number;
  cpuUsage: number;
  memoryUsage: number;
  diskUsage: number;
  activeConnections: number;
  errorRate: number;
  lastUpdated: Date;
}

export interface LoadTimeData {
  timestamp: Date;
  pageLoadTime: number;
  apiResponseTime: number;
  databaseQueryTime: number;
  renderTime: number;
}

export interface PerformanceMonitoring {
  id: string;
  metrics: PerformanceMetric[];
  uptimeStatus: UptimeStatus[];
  recommendations: OptimizationRecommendation[];
  systemHealth: SystemHealth;
  loadTimeHistory: LoadTimeData[];
  createdAt: Date;
  updatedAt: Date;
}

export interface CreatePerformanceMonitoring {
  metrics?: PerformanceMetric[];
  uptimeStatus?: UptimeStatus[];
  recommendations?: OptimizationRecommendation[];
  systemHealth?: SystemHealth;
  loadTimeHistory?: LoadTimeData[];
}

export interface UpdatePerformanceMonitoring extends Partial<CreatePerformanceMonitoring> {
  id: string;
}

export interface PerformanceFilters {
  metricType?: string;
  status?: string;
  priority?: string;
  dateFrom?: Date;
  dateTo?: Date;
}