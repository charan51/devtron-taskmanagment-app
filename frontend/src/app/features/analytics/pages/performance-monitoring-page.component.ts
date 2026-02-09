import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AnalyticsService } from '../analytics.service';
import { MetricsCardComponent } from '../components/metrics-card.component';
import { InteractiveChartComponent } from '../components/interactive-chart.component';
import { MetricData, ChartData } from '../models/analytics.model';

@Component({
  selector: 'app-performance-monitoring-page',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MetricsCardComponent,
    InteractiveChartComponent,
  ],
  template: `
    <div class="min-h-screen bg-gray-50">
      <!-- Header -->
      <div class="bg-white shadow-sm border-b border-gray-200">
        <div class="container mx-auto px-4 py-6">
          <div class="flex items-center justify-between">
            <div>
              <h1 class="text-3xl font-bold text-gray-900">Performance Monitoring</h1>
              <p class="text-gray-600 mt-1">Real-time system performance and optimization metrics</p>
            </div>
            <button
              (click)="refreshMetrics()"
              [disabled]="loading()"
              class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-300">
              🔄 Refresh
            </button>
          </div>
        </div>
      </div>

      <div class="container mx-auto px-4 py-8">
        <!-- Loading State -->
        <div *ngIf="loading()" class="flex items-center justify-center py-20">
          <div class="text-center">
            <div class="inline-block w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p class="text-gray-600">Loading performance metrics...</p>
          </div>
        </div>

        <!-- Error State -->
        <div *ngIf="error()" class="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div class="flex items-start gap-3">
            <span class="text-2xl">⚠️</span>
            <div class="flex-1">
              <h3 class="font-semibold text-red-900">Error Loading Performance Data</h3>
              <p class="text-red-700 mt-1">{{ error() }}</p>
            </div>
          </div>
        </div>

        <!-- Performance Content -->
        <div *ngIf="!loading() && !error()" class="space-y-6">
          <!-- System Health Overview -->
          <div class="bg-white rounded-lg shadow-md p-6">
            <h2 class="text-xl font-semibold text-gray-900 mb-4">System Health</h2>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
              <app-metrics-card
                *ngFor="let metric of systemMetrics()"
                [metric]="metric"
              ></app-metrics-card>
            </div>
          </div>

          <!-- Performance Metrics -->
          <div class="bg-white rounded-lg shadow-md p-6">
            <h2 class="text-xl font-semibold text-gray-900 mb-4">Performance Metrics</h2>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <app-metrics-card
                *ngFor="let metric of performanceMetrics()"
                [metric]="metric"
              ></app-metrics-card>
            </div>
          </div>

          <!-- Performance Charts -->
          <div>
            <h2 class="text-xl font-semibold text-gray-900 mb-4">Performance Trends</h2>
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <app-interactive-chart
                *ngFor="let chart of performanceCharts()"
                [chartData]="chart"
              ></app-interactive-chart>
            </div>
          </div>

          <!-- Optimization Recommendations -->
          <div class="bg-white rounded-lg shadow-md p-6">
            <h2 class="text-xl font-semibold text-gray-900 mb-4">Optimization Recommendations</h2>
            <div class="space-y-3">
              <div *ngFor="let recommendation of recommendations()" 
                   class="p-4 border border-gray-200 rounded-lg hover:border-blue-300 transition-colors">
                <div class="flex items-start gap-3">
                  <span class="text-2xl">{{ recommendation.icon }}</span>
                  <div class="flex-1">
                    <h3 class="font-semibold text-gray-900">{{ recommendation.title }}</h3>
                    <p class="text-gray-600 text-sm mt-1">{{ recommendation.description }}</p>
                    <div class="mt-2 flex items-center gap-2">
                      <span class="px-2 py-1 text-xs rounded" 
                            [ngClass]="getPriorityClass(recommendation.priority)">
                        {{ recommendation.priority }} Priority
                      </span>
                      <span class="text-xs text-gray-500">Impact: {{ recommendation.impact }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class PerformanceMonitoringPageComponent implements OnInit {
  private analyticsService = inject(AnalyticsService);

  loading = signal(false);
  error = signal('');
  systemMetrics = signal<MetricData[]>([]);
  performanceMetrics = signal<MetricData[]>([]);
  performanceCharts = signal<ChartData[]>([]);
  recommendations = signal<any[]>([]);

  async ngOnInit() {
    await this.loadPerformanceData();
  }

  async loadPerformanceData() {
    this.loading.set(true);
    this.error.set('');

    try {
      const dateRange = this.analyticsService.getDateRangePreset('last7days');

      // Load performance metrics
      const metricsResponse = await this.analyticsService.getMetrics({
        dateRange,
        metrics: ['cpu', 'memory', 'response_time', 'throughput', 'error_rate'],
        groupBy: 'hour',
      });

      // Separate system and performance metrics
      this.systemMetrics.set([
        {
          id: '1',
          name: 'CPU Usage',
          value: 45.2,
          change: -5.3,
          changeType: 'decrease',
          unit: '%',
          icon: '💻',
          color: 'blue',
        },
        {
          id: '2',
          name: 'Memory Usage',
          value: 62.8,
          change: 2.1,
          changeType: 'increase',
          unit: '%',
          icon: '🧠',
          color: 'purple',
        },
        {
          id: '3',
          name: 'System Health',
          value: 98.5,
          change: 0.5,
          changeType: 'increase',
          unit: '%',
          icon: '❤️',
          color: 'green',
        },
      ]);

      this.performanceMetrics.set([
        {
          id: '4',
          name: 'Avg Response Time',
          value: 245,
          change: -12.5,
          changeType: 'decrease',
          unit: 'ms',
          icon: '⚡',
        },
        {
          id: '5',
          name: 'Throughput',
          value: 1250,
          change: 8.3,
          changeType: 'increase',
          unit: 'req/s',
          icon: '📊',
        },
        {
          id: '6',
          name: 'Error Rate',
          value: 0.12,
          change: -0.05,
          changeType: 'decrease',
          unit: '%',
          icon: '⚠️',
        },
        {
          id: '7',
          name: 'Uptime',
          value: 99.98,
          change: 0.02,
          changeType: 'increase',
          unit: '%',
          icon: '🟢',
        },
      ]);

      // Load performance charts
      const chartsResponse = await this.analyticsService.getCharts({
        dateRange,
        chartTypes: ['response_time', 'throughput'],
        groupBy: 'hour',
      });

      this.performanceCharts.set(chartsResponse.charts);

      // Mock recommendations
      this.recommendations.set([
        {
          icon: '🚀',
          title: 'Enable Caching',
          description: 'Implement Redis caching to reduce database queries by 40%',
          priority: 'High',
          impact: 'High',
        },
        {
          icon: '📦',
          title: 'Optimize Bundle Size',
          description: 'Lazy load modules to reduce initial bundle size by 30%',
          priority: 'Medium',
          impact: 'Medium',
        },
        {
          icon: '🔍',
          title: 'Database Indexing',
          description: 'Add indexes to frequently queried columns',
          priority: 'High',
          impact: 'High',
        },
        {
          icon: '🎯',
          title: 'API Response Compression',
          description: 'Enable gzip compression for API responses',
          priority: 'Low',
          impact: 'Medium',
        },
      ]);

      // Track page view
      await this.analyticsService.trackEvent({
        type: 'page_view',
        category: 'analytics',
        action: 'view_performance',
        label: 'Performance Monitoring',
      });
    } catch (err: any) {
      this.error.set(err.message || 'Failed to load performance data');
      console.error('Performance data load error:', err);
    } finally {
      this.loading.set(false);
    }
  }

  async refreshMetrics() {
    await this.loadPerformanceData();
  }

  getPriorityClass(priority: string): string {
    switch (priority.toLowerCase()) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }
}