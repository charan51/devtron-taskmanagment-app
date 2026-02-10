import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { DashboardService } from '../dashboard.service';
import { DashboardHeaderComponent } from '../components/dashboard-header.component';
import {
  AnalyticsMetric,
  ChartData,
  DashboardLayout
} from '../models/dashboard.model';

@Component({
  selector: 'app-analytics-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, DashboardHeaderComponent],
  template: `
    <div class="min-h-screen bg-gray-50">
      <app-dashboard-header
        [title]="'Analytics Dashboard'"
        [subtitle]="'Interactive analytics with charts, metrics, and exportable reports'"
        [refreshing]="refreshing()"
        (onRefresh)="handleRefresh()"
        (onExport)="handleExport()"
        (onSettings)="handleSettings()"
      />

      <div class="container mx-auto px-4 py-6">
        @if (error()) {
          <div class="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div class="flex items-start gap-3">
              <svg class="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div class="flex-1">
                <h3 class="text-sm font-medium text-red-800">Error loading analytics</h3>
                <p class="text-sm text-red-700 mt-1">{{ error() }}</p>
                <button
                  (click)="handleRefresh()"
                  class="mt-2 text-sm font-medium text-red-600 hover:text-red-700"
                >
                  Try again
                </button>
              </div>
            </div>
          </div>
        }

        <!-- Period Selector -->
        <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-semibold text-gray-900">Time Period</h3>
            <div class="flex gap-2">
              @for (period of periods; track period.value) {
                <button
                  (click)="selectPeriod(period.value)"
                  class="px-3 py-1.5 text-sm font-medium rounded-lg transition-colors"
                  [class.bg-blue-600]="selectedPeriod() === period.value"
                  [class.text-white]="selectedPeriod() === period.value"
                  [class.bg-gray-100]="selectedPeriod() !== period.value"
                  [class.text-gray-700]="selectedPeriod() !== period.value"
                  [class.hover:bg-gray-200]="selectedPeriod() !== period.value"
                >
                  {{ period.label }}
                </button>
              }
            </div>
          </div>
        </div>

        @if (loading()) {
          <div class="space-y-6">
            @for (item of [1,2,3]; track item) {
              <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6 animate-pulse">
                <div class="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
                <div class="h-64 bg-gray-200 rounded"></div>
              </div>
            }
          </div>
        } @else {
          <div class="space-y-6">
            <!-- Key Metrics -->
            @if (metrics()?.length) {
              <div class="grid grid-cols-2 gap-4">
                @for (metric of metrics(); track metric.id) {
                  <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                    <div class="flex items-start justify-between">
                      <div class="flex-1">
                        <p class="text-sm text-gray-600">{{ metric.name }}</p>
                        <p class="text-2xl font-bold text-gray-900 mt-2">
                          {{ metric.value | number }}
                        </p>
                        <div class="flex items-center mt-2">
                          <svg
                            class="w-4 h-4 mr-1"
                            [class.text-green-600]="metric.trend === 'up'"
                            [class.text-red-600]="metric.trend === 'down'"
                            [class.text-gray-600]="metric.trend === 'stable'"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            @if (metric.trend === 'up') {
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                            } @else if (metric.trend === 'down') {
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
                            } @else {
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 12h14" />
                            }
                          </svg>
                          <span
                            class="text-sm font-medium"
                            [class.text-green-600]="metric.trend === 'up'"
                            [class.text-red-600]="metric.trend === 'down'"
                            [class.text-gray-600]="metric.trend === 'stable'"
                          >
                            {{ metric.change > 0 ? '+' : '' }}{{ metric.change }}%
                          </span>
                          <span class="text-xs text-gray-500 ml-2">{{ metric.period }}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                }
              </div>
            }

            <!-- Chart Placeholder -->
            <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 class="text-lg font-semibold text-gray-900 mb-4">Trends Over Time</h3>
              <div class="h-64 flex items-center justify-center bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                <div class="text-center">
                  <svg class="w-16 h-16 text-gray-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  <p class="text-sm text-gray-600">Chart visualization will be displayed here</p>
                  <p class="text-xs text-gray-500 mt-1">Integrate with a charting library like Chart.js or D3.js</p>
                </div>
              </div>
            </div>

            <!-- Export Options -->
            <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <h3 class="text-lg font-semibold text-gray-900 mb-4">Export Reports</h3>
              <div class="grid grid-cols-2 gap-3">
                @for (format of exportFormats; track format.value) {
                  <button
                    (click)="exportReport(format.value)"
                    class="flex items-center justify-center gap-2 px-4 py-3 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all"
                  >
                    <svg class="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <span class="text-sm font-medium text-gray-700">{{ format.label }}</span>
                  </button>
                }
              </div>
            </div>

            <!-- Mobile Responsive Note -->
            <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div class="flex items-start gap-3">
                <svg class="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
                <div>
                  <h4 class="text-sm font-medium text-blue-900">Mobile Optimized</h4>
                  <p class="text-sm text-blue-700 mt-1">
                    This dashboard is fully responsive and optimized for mobile devices with touch-friendly controls.
                  </p>
                </div>
              </div>
            </div>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class AnalyticsDashboardComponent implements OnInit {
  private dashboardService = inject(DashboardService);

  metrics = signal<AnalyticsMetric[]>([]);
  chartData = signal<ChartData | null>(null);
  dashboardLayout = signal<DashboardLayout | null>(null);
  
  loading = signal(false);
  refreshing = signal(false);
  error = signal<string | null>(null);
  selectedPeriod = signal('30d');

  periods = [
    { label: '24h', value: '24h' },
    { label: '7d', value: '7d' },
    { label: '30d', value: '30d' },
    { label: '90d', value: '90d' }
  ];

  exportFormats = [
    { label: 'Export as PDF', value: 'pdf' },
    { label: 'Export as CSV', value: 'csv' },
    { label: 'Export as Excel', value: 'excel' },
    { label: 'Export as JSON', value: 'json' }
  ];

  async ngOnInit() {
    await this.loadAnalytics();
  }

  async loadAnalytics() {
    this.loading.set(true);
    this.error.set(null);

    try {
      const [metrics, layout] = await Promise.all([
        this.dashboardService.getAnalyticsMetrics(this.selectedPeriod()),
        this.dashboardService.getAnalyticsDashboard()
      ]);

      this.metrics.set(metrics);
      this.dashboardLayout.set(layout);
    } catch (err: any) {
      console.error('Error loading analytics:', err);
      this.error.set(err.message || 'Failed to load analytics data');
    } finally {
      this.loading.set(false);
    }
  }

  async selectPeriod(period: string) {
    this.selectedPeriod.set(period);
    await this.loadAnalytics();
  }

  async handleRefresh() {
    this.refreshing.set(true);
    try {
      await this.loadAnalytics();
    } finally {
      this.refreshing.set(false);
    }
  }

  async handleExport() {
    await this.exportReport('pdf');
  }

  async exportReport(format: string) {
    try {
      const exportOptions = {
        format: format as any,
        dateRange: {
          start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          end: new Date().toISOString()
        },
        metrics: this.metrics().map(m => m.id)
      };

      const blob = await this.dashboardService.exportAnalytics(exportOptions);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `analytics-report-${new Date().toISOString().split('T')[0]}.${format}`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      console.error('Error exporting report:', err);
      this.error.set('Failed to export report');
    }
  }

  handleSettings() {
    console.log('Opening analytics settings...');
  }
}