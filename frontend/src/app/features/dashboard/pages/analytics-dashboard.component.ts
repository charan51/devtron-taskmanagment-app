import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DashboardService } from '../dashboard.service';
import { AnalyticsMetric, ChartData, ReportExport } from '../models/dashboard.model';

@Component({
  selector: 'app-analytics-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="min-h-screen bg-gray-50">
      <!-- Header -->
      <div class="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div class="px-4 py-4">
          <div class="flex items-center justify-between mb-3">
            <div class="flex items-center space-x-3">
              <button
                routerLink="/dashboard"
                class="p-2 hover:bg-gray-100 rounded-lg"
              >
                <svg class="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path>
                </svg>
              </button>
              <div>
                <h1 class="text-xl font-bold text-gray-900">Analytics Dashboard</h1>
                <p class="text-xs text-gray-500">Interactive metrics and reports</p>
              </div>
            </div>
            <button
              (click)="showExportModal.set(true)"
              class="px-3 py-2 bg-blue-600 text-white text-xs font-medium rounded-lg hover:bg-blue-700"
            >
              Export
            </button>
          </div>

          <!-- Period Selector -->
          <div class="flex space-x-2 overflow-x-auto pb-2">
            <button
              *ngFor="let p of periods"
              (click)="selectedPeriod.set(p.value)"
              class="px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap transition-colors"
              [class.bg-blue-600]="selectedPeriod() === p.value"
              [class.text-white]="selectedPeriod() === p.value"
              [class.bg-gray-100]="selectedPeriod() !== p.value"
              [class.text-gray-700]="selectedPeriod() !== p.value"
            >
              {{ p.label }}
            </button>
          </div>
        </div>
      </div>

      <!-- Main Content -->
      <div class="px-4 py-6">
        <!-- Loading State -->
        <div *ngIf="loading()" class="flex items-center justify-center py-12">
          <div class="text-center">
            <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
            <p class="text-sm text-gray-600">Loading analytics...</p>
          </div>
        </div>

        <!-- Error State -->
        <div *ngIf="error()" class="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <div class="flex items-start">
            <svg class="w-5 h-5 text-red-600 mt-0.5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
            <div class="flex-1">
              <h3 class="text-sm font-medium text-red-800">Error loading analytics</h3>
              <p class="text-xs text-red-700 mt-1">{{ error() }}</p>
            </div>
          </div>
        </div>

        <!-- Metrics Grid -->
        <div *ngIf="!loading() && metrics().length > 0" class="space-y-6">
          <!-- Key Metrics -->
          <div class="grid grid-cols-2 gap-4">
            <div
              *ngFor="let metric of metrics()"
              class="bg-white rounded-lg shadow-sm border border-gray-200 p-4"
            >
              <div class="flex items-center justify-between mb-2">
                <span class="text-xs font-medium text-gray-600">{{ metric.name }}</span>
                <span
                  class="text-xs px-2 py-1 rounded-full"
                  [ngClass]="{
                    'bg-green-100 text-green-700': metric.trend === 'up',
                    'bg-red-100 text-red-700': metric.trend === 'down',
                    'bg-gray-100 text-gray-700': metric.trend === 'stable'
                  }"
                >
                  {{ metric.change >= 0 ? '+' : '' }}{{ metric.change }}%
                </span>
              </div>
              <div class="text-2xl font-bold text-gray-900 mb-1">{{ metric.value | number }}</div>
              <div class="flex items-center text-xs text-gray-500">
                <svg
                  *ngIf="metric.trend === 'up'"
                  class="w-4 h-4 text-green-500 mr-1"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 10l7-7m0 0l7 7m-7-7v18"></path>
                </svg>
                <svg
                  *ngIf="metric.trend === 'down'"
                  class="w-4 h-4 text-red-500 mr-1"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path>
                </svg>
                <span>{{ metric.period }}</span>
              </div>
            </div>
          </div>

          <!-- Chart Placeholder -->
          <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <h3 class="text-sm font-semibold text-gray-700 mb-4">Trend Analysis</h3>
            <div class="h-48 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg flex items-center justify-center">
              <div class="text-center">
                <svg class="w-12 h-12 text-blue-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
                </svg>
                <p class="text-xs text-gray-600">Chart visualization</p>
                <p class="text-xs text-gray-500 mt-1">Integrate chart library for interactive graphs</p>
              </div>
            </div>
          </div>

          <!-- Metrics List -->
          <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <h3 class="text-sm font-semibold text-gray-700 mb-4">Detailed Metrics</h3>
            <div class="space-y-3">
              <div
                *ngFor="let metric of metrics()"
                class="flex items-center justify-between py-2 border-b border-gray-100 last:border-0"
              >
                <div class="flex-1">
                  <div class="text-sm font-medium text-gray-900">{{ metric.name }}</div>
                  <div class="text-xs text-gray-500">Period: {{ metric.period }}</div>
                </div>
                <div class="text-right">
                  <div class="text-sm font-semibold text-gray-900">{{ metric.value | number }}</div>
                  <div
                    class="text-xs"
                    [ngClass]="{
                      'text-green-600': metric.change >= 0,
                      'text-red-600': metric.change < 0
                    }"
                  >
                    {{ metric.change >= 0 ? '+' : '' }}{{ metric.change }}%
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Empty State -->
        <div *ngIf="!loading() && metrics().length === 0" class="text-center py-12">
          <svg class="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
          </svg>
          <h3 class="text-sm font-medium text-gray-900 mb-2">No analytics data</h3>
          <p class="text-xs text-gray-500">Data will appear here once available</p>
        </div>
      </div>

      <!-- Export Modal -->
      <div
        *ngIf="showExportModal()"
        class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
        (click)="showExportModal.set(false)"
      >
        <div
          class="bg-white rounded-lg shadow-xl max-w-md w-full p-6"
          (click)="$event.stopPropagation()"
        >
          <h3 class="text-lg font-semibold text-gray-900 mb-4">Export Report</h3>
          
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Format</label>
              <select
                [(ngModel)]="exportFormat"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="pdf">PDF</option>
                <option value="csv">CSV</option>
                <option value="excel">Excel</option>
              </select>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Date Range</label>
              <div class="grid grid-cols-2 gap-2">
                <input
                  type="date"
                  [(ngModel)]="exportDateStart"
                  class="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <input
                  type="date"
                  [(ngModel)]="exportDateEnd"
                  class="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          <div class="flex space-x-3 mt-6">
            <button
              (click)="showExportModal.set(false)"
              class="flex-1 px-4 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              (click)="exportReport()"
              [disabled]="exporting()"
              class="flex-1 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {{ exporting() ? 'Exporting...' : 'Export' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class AnalyticsDashboardComponent implements OnInit {
  private dashboardService = inject(DashboardService);

  loading = signal(false);
  error = signal<string | null>(null);
  metrics = signal<AnalyticsMetric[]>([]);
  selectedPeriod = signal<'day' | 'week' | 'month' | 'year'>('week');
  showExportModal = signal(false);
  exporting = signal(false);

  exportFormat: 'pdf' | 'csv' | 'excel' = 'pdf';
  exportDateStart = '';
  exportDateEnd = '';

  periods = [
    { label: 'Today', value: 'day' as const },
    { label: 'This Week', value: 'week' as const },
    { label: 'This Month', value: 'month' as const },
    { label: 'This Year', value: 'year' as const }
  ];

  async ngOnInit() {
    await this.loadMetrics();
    
    // Set default date range to last 30 days
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - 30);
    this.exportDateStart = start.toISOString().split('T')[0];
    this.exportDateEnd = end.toISOString().split('T')[0];
  }

  async loadMetrics() {
    this.loading.set(true);
    this.error.set(null);

    try {
      const data = await this.dashboardService.getMetrics(this.selectedPeriod());
      this.metrics.set(data);
    } catch (err: any) {
      console.error('Error loading metrics:', err);
      this.error.set(err.message || 'Failed to load analytics data');
    } finally {
      this.loading.set(false);
    }
  }

  async exportReport() {
    if (!this.exportDateStart || !this.exportDateEnd) {
      alert('Please select a date range');
      return;
    }

    this.exporting.set(true);

    try {
      const exportConfig: ReportExport = {
        format: this.exportFormat,
        dateRange: {
          start: this.exportDateStart,
          end: this.exportDateEnd
        },
        metrics: this.metrics().map(m => m.id)
      };

      const blob = await this.dashboardService.exportReport(exportConfig);
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `analytics-report-${this.exportDateStart}-to-${this.exportDateEnd}.${this.exportFormat}`;
      link.click();
      window.URL.revokeObjectURL(url);

      this.showExportModal.set(false);
    } catch (err: any) {
      console.error('Error exporting report:', err);
      alert('Failed to export report. Please try again.');
    } finally {
      this.exporting.set(false);
    }
  }
}