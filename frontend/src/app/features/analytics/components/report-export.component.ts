import { Component, Input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AnalyticsService } from '../analytics.service';
import { DateRange, ReportExportRequest } from '../models/analytics.model';

@Component({
  selector: 'app-report-export',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="bg-white rounded-lg shadow-md p-6">
      <h3 class="text-lg font-semibold text-gray-900 mb-4">Export Report</h3>

      <div class="space-y-4">
        <!-- Format Selection -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Export Format</label>
          <div class="flex gap-3">
            <label *ngFor="let format of formats" class="flex items-center">
              <input
                type="radio"
                name="format"
                [value]="format.value"
                [(ngModel)]="selectedFormat"
                class="mr-2"
              />
              <span class="text-sm text-gray-700">{{ format.label }}</span>
            </label>
          </div>
        </div>

        <!-- Include Options -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Include in Report</label>
          <div class="space-y-2">
            <label class="flex items-center">
              <input
                type="checkbox"
                [(ngModel)]="includeMetrics"
                class="mr-2 rounded"
              />
              <span class="text-sm text-gray-700">Metrics & KPIs</span>
            </label>
            <label class="flex items-center">
              <input
                type="checkbox"
                [(ngModel)]="includeCharts"
                class="mr-2 rounded"
              />
              <span class="text-sm text-gray-700">Charts & Visualizations</span>
            </label>
          </div>
        </div>

        <!-- File Name -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">File Name (optional)</label>
          <input
            type="text"
            [(ngModel)]="fileName"
            placeholder="analytics-report"
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <!-- Error Message -->
        <div *ngIf="error()" class="p-3 bg-red-50 border border-red-200 rounded-lg">
          <p class="text-sm text-red-600">{{ error() }}</p>
        </div>

        <!-- Success Message -->
        <div *ngIf="success()" class="p-3 bg-green-50 border border-green-200 rounded-lg">
          <p class="text-sm text-green-600">{{ success() }}</p>
        </div>

        <!-- Export Button -->
        <button
          (click)="exportReport()"
          [disabled]="loading() || (!includeMetrics && !includeCharts)"
          class="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2">
          <span *ngIf="loading()" class="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
          <span>{{ loading() ? 'Exporting...' : 'Export Report' }}</span>
        </button>
      </div>
    </div>
  `,
  styles: []
})
export class ReportExportComponent {
  @Input({ required: true }) dateRange!: DateRange;

  private analyticsService = this.inject(AnalyticsService);

  formats = [
    { label: 'PDF', value: 'pdf' },
    { label: 'CSV', value: 'csv' },
    { label: 'Excel', value: 'excel' },
  ];

  selectedFormat: 'pdf' | 'csv' | 'excel' = 'pdf';
  includeMetrics = true;
  includeCharts = true;
  fileName = '';
  loading = signal(false);
  error = signal('');
  success = signal('');

  private inject = (token: any) => {
    // This would be properly injected in real implementation
    return token;
  };

  async exportReport() {
    if (!this.includeMetrics && !this.includeCharts) {
      this.error.set('Please select at least one option to include in the report');
      return;
    }

    this.loading.set(true);
    this.error.set('');
    this.success.set('');

    try {
      const request: ReportExportRequest = {
        format: this.selectedFormat,
        dateRange: this.dateRange,
        includeCharts: this.includeCharts,
        includeMetrics: this.includeMetrics,
        fileName: this.fileName || undefined,
      };

      const response = await this.analyticsService.exportReport(request);

      // Trigger download
      const link = document.createElement('a');
      link.href = response.downloadUrl;
      link.download = response.fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      this.success.set(`Report exported successfully: ${response.fileName}`);
      
      // Clear success message after 5 seconds
      setTimeout(() => this.success.set(''), 5000);
    } catch (err: any) {
      this.error.set(err.message || 'Failed to export report. Please try again.');
    } finally {
      this.loading.set(false);
    }
  }
}