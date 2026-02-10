import { Injectable, inject } from '@angular/core';
import { ApiService } from '@core/services/api.service';
import {
  PerformanceMonitoring,
  CreatePerformanceMonitoring,
  UpdatePerformanceMonitoring,
  PerformanceMetric,
  UptimeStatus,
  OptimizationRecommendation,
  SystemHealth,
  LoadTimeData,
} from './models/performance-monitoring.model';

@Injectable({ providedIn: 'root' })
export class PerformanceMonitoringService {
  private api = inject(ApiService);
  private basePath = '/api/performancemonitoring';

  /**
   * Get all performance monitoring records
   */
  getAll() {
    return this.api.get<PerformanceMonitoring[]>(this.basePath);
  }

  /**
   * Get performance monitoring by ID
   */
  getById(id: string) {
    return this.api.get<PerformanceMonitoring>(`${this.basePath}/${id}`);
  }

  /**
   * Create new performance monitoring record
   */
  create(data: CreatePerformanceMonitoring) {
    return this.api.post<PerformanceMonitoring>(this.basePath, data);
  }

  /**
   * Update existing performance monitoring record
   */
  update(id: string, data: UpdatePerformanceMonitoring) {
    return this.api.put<PerformanceMonitoring>(`${this.basePath}/${id}`, data);
  }

  /**
   * Delete performance monitoring record
   */
  delete(id: string) {
    return this.api.delete<void>(`${this.basePath}/${id}`);
  }

  /**
   * Get current system metrics
   */
  getCurrentMetrics() {
    return this.api.get<PerformanceMetric[]>(`${this.basePath}/metrics/current`);
  }

  /**
   * Get uptime status for all services
   */
  getUptimeStatus() {
    return this.api.get<UptimeStatus[]>(`${this.basePath}/uptime/status`);
  }

  /**
   * Get optimization recommendations
   */
  getRecommendations() {
    return this.api.get<OptimizationRecommendation[]>(`${this.basePath}/recommendations`);
  }

  /**
   * Get current system health
   */
  getSystemHealth() {
    return this.api.get<SystemHealth>(`${this.basePath}/health`);
  }

  /**
   * Get load time history
   */
  getLoadTimeHistory(hours: number = 24) {
    return this.api.get<LoadTimeData[]>(`${this.basePath}/loadtime/history?hours=${hours}`);
  }

  /**
   * Update recommendation status
   */
  updateRecommendationStatus(id: string, status: string) {
    return this.api.put<OptimizationRecommendation>(
      `${this.basePath}/recommendations/${id}/status`,
      { status }
    );
  }
}