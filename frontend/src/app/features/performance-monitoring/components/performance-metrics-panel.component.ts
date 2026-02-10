import { Component, Input, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PerformanceMetric } from '../models/performance-monitoring.model';

@Component({
  selector: 'app-performance-metrics-panel',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white rounded-lg shadow-md p-6">
      <div class="flex items-center justify-between mb-6">
        <h2 class="text-xl font-semibold text-gray-800">Performance Metrics</h2>
        <button
          (click)="refresh.emit()"
          class="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <span class="flex items-center gap-2">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </span>
        </button>
      </div>

      @if (loading()) {
        <div class="flex items-center justify-center py-12">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      } @else if (metrics().length === 0) {
        <div class="text-center py-12 text-gray-500">
          <svg class="w-16 h-16 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          <p class="text-lg font-medium">No metrics available</p>
          <p class="text-sm mt-2">Performance data will appear here once collected</p>
        </div>
      } @else {
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          @for (metric of groupedMetrics(); track metric.type) {
            <div class="border rounded-lg p-4 hover:shadow-md transition-shadow"
                 [class.border-green-500]="metric.status === 'normal'"
                 [class.border-yellow-500]="metric.status === 'warning'"
                 [class.border-red-500]="metric.status === 'critical'">
              <div class="flex items-center justify-between mb-2">
                <h3 class="text-sm font-medium text-gray-600 uppercase">{{ metric.label }}</h3>
                <span class="px-2 py-1 text-xs rounded-full"
                      [class.bg-green-100]="metric.status === 'normal'"
                      [class.text-green-800]="metric.status === 'normal'"
                      [class.bg-yellow-100]="metric.status === 'warning'"
                      [class.text-yellow-800]="metric.status === 'warning'"
                      [class.bg-red-100]="metric.status === 'critical'"
                      [class.text-red-800]="metric.status === 'critical'">
                  {{ metric.status }}
                </span>
              </div>
              <div class="flex items-baseline gap-2">
                <span class="text-3xl font-bold text-gray-900">{{ metric.value }}</span>
                <span class="text-sm text-gray-500">{{ metric.unit }}</span>
              </div>
              @if (metric.threshold) {
                <div class="mt-3">
                  <div class="flex justify-between text-xs text-gray-600 mb-1">
                    <span>Threshold: {{ metric.threshold }}{{ metric.unit }}</span>
                    <span>{{ metric.percentage }}%</span>
                  </div>
                  <div class="w-full bg-gray-200 rounded-full h-2">
                    <div class="h-2 rounded-full transition-all"
                         [class.bg-green-500]="metric.status === 'normal'"
                         [class.bg-yellow-500]="metric.status === 'warning'"
                         [class.bg-red-500]="metric.status === 'critical'"
                         [style.width.%]="metric.percentage"></div>
                  </div>
                </div>
              }
              <p class="text-xs text-gray-500 mt-2">
                Last updated: {{ metric.timestamp | date:'short' }}
              </p>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`:host { display: block; }`]
})
export class PerformanceMetricsPanelComponent {
  @Input() set metricsData(value: PerformanceMetric[]) {
    this.metrics.set(value || []);
  }
  @Input() set isLoading(value: boolean) {
    this.loading.set(value);
  }

  metrics = signal<PerformanceMetric[]>([]);
  loading = signal(false);
  refresh = signal<void>(undefined);

  groupedMetrics = computed(() => {
    const latest = new Map<string, PerformanceMetric>();
    
    this.metrics().forEach(metric => {
      const existing = latest.get(metric.metricType);
      if (!existing || new Date(metric.timestamp) > new Date(existing.timestamp)) {
        latest.set(metric.metricType, metric);
      }
    });

    return Array.from(latest.values()).map(metric => ({
      type: metric.metricType,
      label: this.getMetricLabel(metric.metricType),
      value: metric.value.toFixed(1),
      unit: metric.unit,
      threshold: metric.threshold,
      percentage: metric.threshold ? Math.min((metric.value / metric.threshold) * 100, 100) : 0,
      status: metric.status,
      timestamp: metric.timestamp
    }));
  });

  private getMetricLabel(type: string): string {
    const labels: Record<string, string> = {
      cpu: 'CPU Usage',
      memory: 'Memory Usage',
      disk: 'Disk Usage',
      network: 'Network Traffic',
      response_time: 'Response Time'
    };
    return labels[type] || type;
  }
}