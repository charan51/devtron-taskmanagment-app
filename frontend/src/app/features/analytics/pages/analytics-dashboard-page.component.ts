import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AnalyticsService } from '../analytics.service';
import { MetricsCardComponent } from '../components/metrics-card.component';
import { InteractiveChartComponent } from '../components/interactive-chart.component';
import { DateRangePickerComponent } from '../components/date-range-picker.component';
import { ReportExportComponent } from '../components/report-export.component';
import {
  DashboardData,
  DateRange,
  MetricData,
  ChartData,
  RealTimeData,
} from '../models/analytics.model';

@Component({
  selector: 'app-analytics-dashboard-page',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MetricsCardComponent,
    InteractiveChartComponent,
    DateRangePickerComponent,
    ReportExportComponent,
  ],
  template: `
    <div class="min-h-screen bg-gray-50">
      <!-- Header -->
      <div class="bg-white shadow-sm border-b border-gray-200">
        <div class="container mx-auto px-4 py-6">
          <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 class="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
              <p class="text-gray-600 mt-1">Monitor your key metrics and performance indicators</p>
            </div>
            <div class="flex items-center gap-3">
              <button
                (click)="toggleRealTime()"
                [class.bg-green-600]="realTimeEnabled()"
                [class.bg-gray-600]="!realTimeEnabled()"
                class="px-4 py-2 text-white rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2">
                <span class="w-2 h-2 rounded-full" [class.bg-white]="realTimeEnabled()" [class.animate-pulse]="realTimeEnabled()"></span>
                {{ realTimeEnabled() ? 'Live' : 'Enable Live' }}
              </button>
              <button
                (click)="showDatePicker.set(!showDatePicker())"
                class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                📅 Date Range
              </button>
              <button
                (click)="showExport.set(!showExport())"
                class="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
                📊 Export
              </button>
              <button
                (click)="refreshDashboard()"
                [disabled]="loading()"
                class="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors disabled:bg-gray-300">
                🔄 Refresh
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="container mx-auto px-4 py-8">
        <!-- Date Range Picker -->
        <div *ngIf="showDatePicker()" class="mb-6">
          <app-date-range-picker
            (dateRangeChange)="onDateRangeChange($event)"
          ></app-date-range-picker>
        </div>

        <!-- Export Panel -->
        <div *ngIf="showExport()" class="mb-6">
          <app-report-export [dateRange]="currentDateRange()"></app-report-export>
        </div>

        <!-- Loading State -->
        <div *ngIf="loading()" class="flex items-center justify-center py-20">
          <div class="text-center">
            <div class="inline-block w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p class="text-gray-600">Loading analytics data...</p>
          </div>
        </div>

        <!-- Error State -->
        <div *ngIf="error()" class="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div class="flex items-start gap-3">
            <span class="text-2xl">⚠️</span>
            <div class="flex-1">
              <h3 class="font-semibold text-red-900">Error Loading Dashboard</h3>
              <p class="text-red-700 mt-1">{{ error() }}</p>
              <button
                (click)="refreshDashboard()"
                class="mt-3 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">
                Try Again
              </button>
            </div>
          </div>
        </div>

        <!-- Dashboard Content -->
        <div *ngIf="!loading() && !error()" class="space-y-6">
          <!-- Real-Time Indicator -->
          <div *ngIf="realTimeEnabled() && realTimeData()" class="bg-green-50 border border-green-200 rounded-lg p-4">
            <div class="flex items-center gap-2">
              <span class="w-3 h-3 bg-green-500 rounded-full animate-pulse"></span>
              <span class="text-sm font-medium text-green-900">
                Live data - Last updated: {{ realTimeData()?.timestamp | date: 'short' }}
              </span>
            </div>
          </div>

          <!-- Metrics Grid -->
          <div>
            <h2 class="text-xl font-semibold text-gray-900 mb-4">Key Metrics</h2>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <app-metrics-card
                *ngFor="let metric of metrics()"
                [metric]="metric"
              ></app-metrics-card>
            </div>
          </div>

          <!-- Empty State for Metrics -->
          <div *ngIf="metrics().length === 0" class="text-center py-12 bg-white rounded-lg shadow-md">
            <span class="text-6xl mb-4 block">📊</span>
            <h3 class="text-xl font-semibold text-gray-900 mb-2">No Metrics Available</h3>
            <p class="text-gray-600">Metrics will appear here once data is available</p>
          </div>

          <!-- Charts Grid -->
          <div>
            <h2 class="text-xl font-semibold text-gray-900 mb-4">Performance Charts</h2>
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <app-interactive-chart
                *ngFor="let chart of charts()"
                [chartData]="chart"
              ></app-interactive-chart>
            </div>
          </div>

          <!-- Empty State for Charts -->
          <div *ngIf="charts().length === 0" class="text-center py-12 bg-white rounded-lg shadow-md">
            <span class="text-6xl mb-4 block">📈</span>
            <h3 class="text-xl font-semibold text-gray-900 mb-2">No Charts Available</h3>
            <p class="text-gray-600">Charts will appear here once data is available</p>
          </div>

          <!-- Last Updated Info -->
          <div class="text-center text-sm text-gray-500">
            Last updated: {{ lastUpdated() | date: 'medium' }}
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class AnalyticsDashboardPageComponent implements OnInit, OnDestroy {
  private analyticsService = inject(AnalyticsService);

  // State signals
  loading = signal(false);
  error = signal('');
  metrics = signal<MetricData[]>([]);
  charts = signal<ChartData[]>([]);
  currentDateRange = signal<DateRange>(this.analyticsService.getDateRangePreset('last7days'));
  lastUpdated = signal<string>(new Date().toISOString());
  showDatePicker = signal(false);
  showExport = signal(false);
  realTimeEnabled = signal(false);
  realTimeData = signal<RealTimeData | null>(null);

  async ngOnInit() {
    await this.loadDashboard();
  }

  ngOnDestroy() {
    this.analyticsService.disconnectRealTime();
  }

  async loadDashboard() {
    this.loading.set(true);
    this.error.set('');

    try {
      // Load dashboard data
      const dashboardData = await this.analyticsService.getDashboard();
      this.metrics.set(dashboardData.metrics);
      this.charts.set(dashboardData.charts);
      this.lastUpdated.set(dashboardData.lastUpdated);

      // Track page view event
      await this.analyticsService.trackEvent({
        type: 'page_view',
        category: 'analytics',
        action: 'view_dashboard',
        label: 'Analytics Dashboard',
      });
    } catch (err: any) {
      this.error.set(err.message || 'Failed to load dashboard data');
      console.error('Dashboard load error:', err);
    } finally {
      this.loading.set(false);
    }
  }

  async onDateRangeChange(dateRange: DateRange) {
    this.currentDateRange.set(dateRange);
    this.showDatePicker.set(false);
    await this.loadFilteredData();
  }

  async loadFilteredData() {
    this.loading.set(true);
    this.error.set('');

    try {
      // Load metrics with date range
      const metricsResponse = await this.analyticsService.getMetrics({
        dateRange: this.currentDateRange(),
        groupBy: 'day',
      });
      this.metrics.set(metricsResponse.metrics);

      // Load charts with date range
      const chartsResponse = await this.analyticsService.getCharts({
        dateRange: this.currentDateRange(),
        groupBy: 'day',
      });
      this.charts.set(chartsResponse.charts);

      this.lastUpdated.set(new Date().toISOString());

      // Track filter event
      await this.analyticsService.trackEvent({
        type: 'user_action',
        category: 'analytics',
        action: 'filter_date_range',
        label: this.currentDateRange().preset || 'custom',
      });
    } catch (err: any) {
      this.error.set(err.message || 'Failed to load filtered data');
      console.error('Filter error:', err);
    } finally {
      this.loading.set(false);
    }
  }

  async refreshDashboard() {
    await this.loadDashboard();
  }

  toggleRealTime() {
    if (this.realTimeEnabled()) {
      this.analyticsService.disconnectRealTime();
      this.realTimeEnabled.set(false);
      this.realTimeData.set(null);
    } else {
      this.analyticsService.connectRealTime();
      this.realTimeEnabled.set(true);
      
      // Subscribe to real-time data updates
      const subscription = this.analyticsService.realTimeData;
      // In a real implementation, we'd use effect() or computed() to react to signal changes
    }
  }
}