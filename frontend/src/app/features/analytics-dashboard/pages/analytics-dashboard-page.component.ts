import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AnalyticsDashboardService } from '../analytics-dashboard.service';
import { MetricsPanelComponent } from '../components/metrics-panel.component';
import { InteractiveChartComponent } from '../components/interactive-chart.component';
import { DateRangeFilterComponent } from '../components/date-range-filter.component';
import { ExportButtonComponent } from '../components/export-button.component';
import { CustomDashboardBuilderComponent } from '../components/custom-dashboard-builder.component';
import { RealtimeDataWidgetComponent } from '../components/realtime-data-widget.component';
import {
  AnalyticsDashboard,
  DateRange,
  MetricData,
  ChartData,
  ExportOptions,
  DashboardWidget
} from '../models/analytics-dashboard.model';

@Component({
  selector: 'app-analytics-dashboard-page',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MetricsPanelComponent,
    InteractiveChartComponent,
    DateRangeFilterComponent,
    ExportButtonComponent,
    CustomDashboardBuilderComponent,
    RealtimeDataWidgetComponent
  ],
  template: `
    <div class="min-h-screen bg-gray-50">
      <!-- Header -->
      <div class="bg-white border-b border-gray-200">
        <div class="container mx-auto px-4 py-6">
          <div class="flex items-center justify-between">
            <div>
              <h1 class="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
              <p class="mt-1 text-sm text-gray-600">Monitor your key metrics and performance indicators</p>
            </div>
            <div class="flex items-center gap-3">
              <button
                (click)="refreshDashboard()"
                [disabled]="loading()"
                class="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-colors"
              >
                <svg class="w-4 h-4" [class.animate-spin]="loading()" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                <span>Refresh</span>
              </button>
              <app-export-button
                [dashboardId]="currentDashboard()?.id"
                [dateRange]="dateRange()"
                [onExport]="handleExport.bind(this)"
              />
            </div>
          </div>
        </div>
      </div>

      <div class="container mx-auto px-4 py-8">
        <!-- Date Range Filter -->
        <div class="mb-6">
          <app-date-range-filter
            (dateRangeChange)="onDateRangeChange($event)"
          />
        </div>

        <!-- Loading State -->
        @if (loading() && !currentDashboard()) {
          <div class="flex items-center justify-center py-20">
            <div class="text-center">
              <div class="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto"></div>
              <p class="mt-4 text-gray-600">Loading dashboard...</p>
            </div>
          </div>
        }

        <!-- Error State -->
        @if (error()) {
          <div class="bg-red-50 border border-red-200 rounded-lg p-6">
            <div class="flex items-start gap-3">
              <svg class="w-6 h-6 text-red-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div>
                <h3 class="text-sm font-medium text-red-800">Error loading dashboard</h3>
                <p class="mt-1 text-sm text-red-700">{{ error() }}</p>
                <button
                  (click)="loadDashboard()"
                  class="mt-3 text-sm font-medium text-red-600 hover:text-red-500"
                >
                  Try again
                </button>
              </div>
            </div>
          </div>
        }

        <!-- Dashboard Content -->
        @if (currentDashboard() && !error()) {
          <div class="space-y-6">
            <!-- Metrics Panel -->
            <app-metrics-panel
              [metricsData]="metrics()"
              [isLoading]="metricsLoading()"
            />

            <!-- Charts Grid -->
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <app-interactive-chart
                [data]="salesChartData()"
                [chartTitle]="'Sales Overview'"
                [type]="'line'"
                [isLoading]="chartsLoading()"
              />
              <app-interactive-chart
                [data]="revenueChartData()"
                [chartTitle]="'Revenue Breakdown'"
                [type]="'bar'"
                [isLoading]="chartsLoading()"
              />
            </div>

            <!-- Real-time Widgets -->
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <app-realtime-data-widget
                [widgetTitle]="'Active Users'"
                [metricName]="'Users'"
                [refreshInterval]="5000"
              />
              <app-realtime-data-widget
                [widgetTitle]="'Server Load'"
                [metricName]="'CPU %'"
                [refreshInterval]="3000"
              />
              <app-realtime-data-widget
                [widgetTitle]="'Transactions'"
                [metricName]="'TPS'"
                [refreshInterval]="5000"
              />
            </div>

            <!-- Custom Dashboard Builder -->
            <app-custom-dashboard-builder
              [dashboardWidgets]="customWidgets()"
              (widgetAdded)="onWidgetAdded($event)"
              (widgetRemoved)="onWidgetRemoved($event)"
            />
          </div>
        }

        <!-- Empty State -->
        @if (!currentDashboard() && !loading() && !error()) {
          <div class="bg-white rounded-lg shadow-md p-12 text-center">
            <svg class="mx-auto h-16 w-16 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            <h3 class="mt-4 text-lg font-medium text-gray-900">No dashboard found</h3>
            <p class="mt-2 text-sm text-gray-500">Get started by creating your first analytics dashboard.</p>
            <button
              (click)="createDashboard()"
              class="mt-6 px-6 py-3 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Create Dashboard
            </button>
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
export class AnalyticsDashboardPageComponent implements OnInit {
  private service = inject(AnalyticsDashboardService);

  currentDashboard = signal<AnalyticsDashboard | null>(null);
  metrics = signal<MetricData[]>([]);
  salesChartData = signal<ChartData | null>(null);
  revenueChartData = signal<ChartData | null>(null);
  customWidgets = signal<DashboardWidget[]>([]);
  dateRange = signal<DateRange>({
    startDate: this.getDaysAgo(7),
    endDate: new Date(),
    preset: 'last7days'
  });

  loading = signal(false);
  metricsLoading = signal(false);
  chartsLoading = signal(false);
  error = signal<string | null>(null);

  async ngOnInit() {
    await this.loadDashboard();
  }

  async loadDashboard() {
    this.loading.set(true);
    this.error.set(null);

    try {
      const dashboards = await this.service.getAll();
      if (dashboards && dashboards.length > 0) {
        const dashboard = dashboards[0];
        this.currentDashboard.set(dashboard);
        this.customWidgets.set(dashboard.widgets || []);
        await this.loadDashboardData(dashboard.id);
      }
    } catch (err: any) {
      this.error.set(err.message || 'Failed to load dashboard');
      console.error('Error loading dashboard:', err);
    } finally {
      this.loading.set(false);
    }
  }

  async loadDashboardData(dashboardId: string) {
    await Promise.all([
      this.loadMetrics(dashboardId),
      this.loadCharts(dashboardId)
    ]);
  }

  async loadMetrics(dashboardId: string) {
    this.metricsLoading.set(true);
    try {
      const metricsData = await this.service.getMetrics(dashboardId, this.dateRange());
      this.metrics.set(metricsData || this.getMockMetrics());
    } catch (err) {
      console.error('Error loading metrics:', err);
      this.metrics.set(this.getMockMetrics());
    } finally {
      this.metricsLoading.set(false);
    }
  }

  async loadCharts(dashboardId: string) {
    this.chartsLoading.set(true);
    try {
      // Load sales chart
      const salesData = await this.service.getChartData(dashboardId, 'sales-widget', this.dateRange());
      this.salesChartData.set(salesData || this.getMockChartData('Sales'));

      // Load revenue chart
      const revenueData = await this.service.getChartData(dashboardId, 'revenue-widget', this.dateRange());
      this.revenueChartData.set(revenueData || this.getMockChartData('Revenue'));
    } catch (err) {
      console.error('Error loading charts:', err);
      this.salesChartData.set(this.getMockChartData('Sales'));
      this.revenueChartData.set(this.getMockChartData('Revenue'));
    } finally {
      this.chartsLoading.set(false);
    }
  }

  async onDateRangeChange(range: DateRange) {
    this.dateRange.set(range);
    const dashboard = this.currentDashboard();
    if (dashboard) {
      await this.loadDashboardData(dashboard.id);
    }
  }

  async refreshDashboard() {
    const dashboard = this.currentDashboard();
    if (dashboard) {
      await this.loadDashboardData(dashboard.id);
    }
  }

  async handleExport(options: ExportOptions) {
    const dashboard = this.currentDashboard();
    if (!dashboard) return;

    try {
      const blob = await this.service.exportDashboard(dashboard.id, options);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `dashboard-export.${options.format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      console.error('Export failed:', err);
      alert('Failed to export dashboard. Please try again.');
    }
  }

  async onWidgetAdded(widget: DashboardWidget) {
    const dashboard = this.currentDashboard();
    if (!dashboard) return;

    try {
      const updated = await this.service.addWidget(dashboard.id, widget);
      this.currentDashboard.set(updated);
      this.customWidgets.set(updated.widgets || []);
    } catch (err) {
      console.error('Failed to add widget:', err);
    }
  }

  async onWidgetRemoved(widgetId: string) {
    const dashboard = this.currentDashboard();
    if (!dashboard) return;

    try {
      await this.service.removeWidget(dashboard.id, widgetId);
      const widgets = this.customWidgets().filter(w => w.id !== widgetId);
      this.customWidgets.set(widgets);
    } catch (err) {
      console.error('Failed to remove widget:', err);
    }
  }

  async createDashboard() {
    try {
      const newDashboard = await this.service.create({
        name: 'My Dashboard',
        description: 'Analytics dashboard',
        dateRange: this.dateRange()
      });
      this.currentDashboard.set(newDashboard);
      await this.loadDashboardData(newDashboard.id);
    } catch (err) {
      console.error('Failed to create dashboard:', err);
      this.error.set('Failed to create dashboard');
    }
  }

  private getDaysAgo(days: number): Date {
    const date = new Date();
    date.setDate(date.getDate() - days);
    return date;
  }

  private getMockMetrics(): MetricData[] {
    return [
      { label: 'Total Revenue', value: 125430, change: 12.5, changeType: 'increase', trend: [100, 110, 105, 120, 125] },
      { label: 'Active Users', value: 8542, change: 8.2, changeType: 'increase', trend: [80, 82, 85, 84, 85] },
      { label: 'Conversion Rate', value: 3.24, change: -2.1, changeType: 'decrease', trend: [3.5, 3.4, 3.3, 3.25, 3.24] },
      { label: 'Avg. Session', value: 245, change: 5.3, changeType: 'increase', trend: [230, 235, 240, 242, 245] },
    ];
  }

  private getMockChartData(label: string): ChartData {
    return {
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      datasets: [
        {
          label: label,
          data: [65, 78, 90, 81, 95, 105, 110],
          backgroundColor: '#3b82f6',
          borderColor: '#2563eb'
        }
      ]
    };
  }
}