import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { PerformanceMonitoringService } from '../performance-monitoring.service';
import { PerformanceMetricsPanelComponent } from '../components/performance-metrics-panel.component';
import { UptimeStatusWidgetComponent } from '../components/uptime-status-widget.component';
import { OptimizationRecommendationsComponent } from '../components/optimization-recommendations.component';
import { SystemHealthDashboardComponent } from '../components/system-health-dashboard.component';
import { LoadTimeChartComponent } from '../components/load-time-chart.component';
import {
  PerformanceMetric,
  UptimeStatus,
  OptimizationRecommendation,
  SystemHealth,
  LoadTimeData,
} from '../models/performance-monitoring.model';

@Component({
  selector: 'app-performance-monitoring-page',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    PerformanceMetricsPanelComponent,
    UptimeStatusWidgetComponent,
    OptimizationRecommendationsComponent,
    SystemHealthDashboardComponent,
    LoadTimeChartComponent,
  ],
  template: `
    <div class="min-h-screen bg-gray-50">
      <!-- Header -->
      <div class="bg-white border-b border-gray-200">
        <div class="container mx-auto px-4 py-6">
          <div class="flex items-center justify-between">
            <div>
              <h1 class="text-3xl font-bold text-gray-900">Performance Monitoring</h1>
              <p class="text-gray-600 mt-1">Real-time system performance and health metrics</p>
            </div>
            <div class="flex items-center gap-3">
              <button
                (click)="refreshAll()"
                [disabled]="isRefreshing()"
                class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2">
                <svg class="w-5 h-5" [class.animate-spin]="isRefreshing()" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                {{ isRefreshing() ? 'Refreshing...' : 'Refresh All' }}
              </button>
              <div class="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg">
                <div class="w-2 h-2 rounded-full" [class.bg-green-500]="autoRefreshEnabled()" [class.bg-gray-400]="!autoRefreshEnabled()" [class.animate-pulse]="autoRefreshEnabled()"></div>
                <span class="text-sm text-gray-700">Auto-refresh: {{ autoRefreshEnabled() ? 'ON' : 'OFF' }}</span>
                <button
                  (click)="toggleAutoRefresh()"
                  class="ml-2 text-xs text-blue-600 hover:text-blue-700 font-medium">
                  {{ autoRefreshEnabled() ? 'Disable' : 'Enable' }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Main Content -->
      <div class="container mx-auto px-4 py-8">
        @if (error()) {
          <div class="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div class="flex items-center gap-3">
              <svg class="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div class="flex-1">
                <h3 class="text-red-800 font-semibold">Error Loading Data</h3>
                <p class="text-red-700 text-sm mt-1">{{ error() }}</p>
              </div>
              <button
                (click)="clearError()"
                class="text-red-600 hover:text-red-700">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        }

        <div class="space-y-6">
          <!-- System Health Dashboard -->
          <app-system-health-dashboard
            [healthData]="systemHealth()"
            [isLoading]="loadingHealth()">
          </app-system-health-dashboard>

          <!-- Performance Metrics and Uptime Status -->
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <app-performance-metrics-panel
              [metricsData]="metrics()"
              [isLoading]="loadingMetrics()">
            </app-performance-metrics-panel>

            <app-uptime-status-widget
              [statusData]="uptimeStatus()"
              [isLoading]="loadingUptime()">
            </app-uptime-status-widget>
          </div>

          <!-- Load Time Chart -->
          <app-load-time-chart
            [chartData]="loadTimeHistory()"
            [isLoading]="loadingLoadTime()">
          </app-load-time-chart>

          <!-- Optimization Recommendations -->
          <app-optimization-recommendations
            [recommendationsData]="recommendations()"
            [isLoading]="loadingRecommendations()"
            (statusChanged)="onRecommendationStatusChange($event)">
          </app-optimization-recommendations>
        </div>
      </div>
    </div>
  `,
  styles: [`:host { display: block; }`]
})
export class PerformanceMonitoringPageComponent implements OnInit, OnDestroy {
  private service = inject(PerformanceMonitoringService);
  private refreshInterval?: number;

  // Data signals
  metrics = signal<PerformanceMetric[]>([]);
  uptimeStatus = signal<UptimeStatus[]>([]);
  recommendations = signal<OptimizationRecommendation[]>([]);
  systemHealth = signal<SystemHealth | null>(null);
  loadTimeHistory = signal<LoadTimeData[]>([]);

  // Loading states
  loadingMetrics = signal(false);
  loadingUptime = signal(false);
  loadingRecommendations = signal(false);
  loadingHealth = signal(false);
  loadingLoadTime = signal(false);
  isRefreshing = signal(false);

  // UI state
  error = signal<string | null>(null);
  autoRefreshEnabled = signal(true);

  async ngOnInit() {
    await this.loadAllData();
    this.startAutoRefresh();
  }

  ngOnDestroy() {
    this.stopAutoRefresh();
  }

  async loadAllData() {
    await Promise.all([
      this.loadMetrics(),
      this.loadUptimeStatus(),
      this.loadRecommendations(),
      this.loadSystemHealth(),
      this.loadLoadTimeHistory(),
    ]);
  }

  async loadMetrics() {
    this.loadingMetrics.set(true);
    try {
      const data = await this.service.getCurrentMetrics();
      this.metrics.set(data);
      this.error.set(null);
    } catch (err: any) {
      console.error('Error loading metrics:', err);
      this.error.set('Failed to load performance metrics');
    } finally {
      this.loadingMetrics.set(false);
    }
  }

  async loadUptimeStatus() {
    this.loadingUptime.set(true);
    try {
      const data = await this.service.getUptimeStatus();
      this.uptimeStatus.set(data);
      this.error.set(null);
    } catch (err: any) {
      console.error('Error loading uptime status:', err);
      this.error.set('Failed to load uptime status');
    } finally {
      this.loadingUptime.set(false);
    }
  }

  async loadRecommendations() {
    this.loadingRecommendations.set(true);
    try {
      const data = await this.service.getRecommendations();
      this.recommendations.set(data);
      this.error.set(null);
    } catch (err: any) {
      console.error('Error loading recommendations:', err);
      this.error.set('Failed to load recommendations');
    } finally {
      this.loadingRecommendations.set(false);
    }
  }

  async loadSystemHealth() {
    this.loadingHealth.set(true);
    try {
      const data = await this.service.getSystemHealth();
      this.systemHealth.set(data);
      this.error.set(null);
    } catch (err: any) {
      console.error('Error loading system health:', err);
      this.error.set('Failed to load system health');
    } finally {
      this.loadingHealth.set(false);
    }
  }

  async loadLoadTimeHistory() {
    this.loadingLoadTime.set(true);
    try {
      const data = await this.service.getLoadTimeHistory(24);
      this.loadTimeHistory.set(data);
      this.error.set(null);
    } catch (err: any) {
      console.error('Error loading load time history:', err);
      this.error.set('Failed to load load time history');
    } finally {
      this.loadingLoadTime.set(false);
    }
  }

  async refreshAll() {
    this.isRefreshing.set(true);
    await this.loadAllData();
    this.isRefreshing.set(false);
  }

  async onRecommendationStatusChange(event: { id: string; status: string }) {
    try {
      await this.service.updateRecommendationStatus(event.id, event.status);
      await this.loadRecommendations();
    } catch (err: any) {
      console.error('Error updating recommendation status:', err);
      this.error.set('Failed to update recommendation status');
    }
  }

  toggleAutoRefresh() {
    const enabled = !this.autoRefreshEnabled();
    this.autoRefreshEnabled.set(enabled);
    
    if (enabled) {
      this.startAutoRefresh();
    } else {
      this.stopAutoRefresh();
    }
  }

  private startAutoRefresh() {
    if (this.autoRefreshEnabled()) {
      this.refreshInterval = window.setInterval(() => {
        this.loadAllData();
      }, 30000); // Refresh every 30 seconds
    }
  }

  private stopAutoRefresh() {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
      this.refreshInterval = undefined;
    }
  }

  clearError() {
    this.error.set(null);
  }
}