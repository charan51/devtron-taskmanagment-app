import { Component, Input, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MetricData } from '../models/analytics-dashboard.model';

@Component({
  selector: 'app-metrics-panel',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      @for (metric of metrics(); track metric.label) {
        <div class="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
          <div class="flex items-center justify-between mb-2">
            <h3 class="text-sm font-medium text-gray-600">{{ metric.label }}</h3>
            @if (metric.changeType) {
              <span 
                class="text-xs font-semibold px-2 py-1 rounded"
                [class.bg-green-100]="metric.changeType === 'increase'"
                [class.text-green-800]="metric.changeType === 'increase'"
                [class.bg-red-100]="metric.changeType === 'decrease'"
                [class.text-red-800]="metric.changeType === 'decrease'"
              >
                {{ metric.change > 0 ? '+' : '' }}{{ metric.change }}%
              </span>
            }
          </div>
          <div class="flex items-end justify-between">
            <div>
              <p class="text-3xl font-bold text-gray-900">{{ formatValue(metric.value) }}</p>
            </div>
            @if (metric.trend && metric.trend.length > 0) {
              <div class="w-20 h-10">
                <svg class="w-full h-full" viewBox="0 0 100 40" preserveAspectRatio="none">
                  <polyline
                    [attr.points]="getTrendPoints(metric.trend)"
                    fill="none"
                    [attr.stroke]="metric.changeType === 'increase' ? '#10b981' : '#ef4444'"
                    stroke-width="2"
                  />
                </svg>
              </div>
            }
          </div>
        </div>
      }
    </div>

    @if (loading()) {
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        @for (i of [1,2,3,4]; track i) {
          <div class="bg-white rounded-lg shadow-md p-6 animate-pulse">
            <div class="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
            <div class="h-8 bg-gray-200 rounded w-3/4"></div>
          </div>
        }
      </div>
    }

    @if (metrics().length === 0 && !loading()) {
      <div class="bg-white rounded-lg shadow-md p-8 text-center">
        <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
        <h3 class="mt-2 text-sm font-medium text-gray-900">No metrics available</h3>
        <p class="mt-1 text-sm text-gray-500">Metrics will appear here once data is loaded.</p>
      </div>
    }
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class MetricsPanelComponent {
  @Input() set metricsData(value: MetricData[]) {
    this.metrics.set(value || []);
  }
  @Input() set isLoading(value: boolean) {
    this.loading.set(value);
  }

  metrics = signal<MetricData[]>([]);
  loading = signal(false);

  formatValue(value: number): string {
    if (value >= 1000000) {
      return (value / 1000000).toFixed(1) + 'M';
    } else if (value >= 1000) {
      return (value / 1000).toFixed(1) + 'K';
    }
    return value.toLocaleString();
  }

  getTrendPoints(trend: number[]): string {
    const max = Math.max(...trend);
    const min = Math.min(...trend);
    const range = max - min || 1;
    
    return trend
      .map((value, index) => {
        const x = (index / (trend.length - 1)) * 100;
        const y = 40 - ((value - min) / range) * 40;
        return `${x},${y}`;
      })
      .join(' ');
  }
}