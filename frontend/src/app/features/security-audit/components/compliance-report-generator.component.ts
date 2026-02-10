import { Component, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ComplianceReport, ComplianceType } from '../models/security-audit.model';

@Component({
  selector: 'app-compliance-report-generator',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="bg-white rounded-lg shadow-sm border border-gray-200">
      <div class="p-6 border-b border-gray-200">
        <h2 class="text-xl font-semibold text-gray-900">Compliance Reports</h2>
      </div>

      <!-- Generate new report -->
      <div class="p-6 border-b border-gray-200 bg-gray-50">
        <h3 class="text-sm font-medium text-gray-900 mb-4">Generate New Report</h3>
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Compliance Type</label>
            <select
              [(ngModel)]="selectedType"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option [ngValue]="null">Select type...</option>
              <option *ngFor="let type of complianceTypes" [value]="type">{{ formatComplianceType(type) }}</option>
            </select>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
            <input
              type="date"
              [(ngModel)]="startDate"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">End Date</label>
            <input
              type="date"
              [(ngModel)]="endDate"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div class="flex items-end">
            <button
              (click)="onGenerate()"
              [disabled]="!canGenerate()"
              class="w-full px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              Generate Report
            </button>
          </div>
        </div>
      </div>

      <!-- Reports list -->
      <div class="p-6">
        <h3 class="text-sm font-medium text-gray-900 mb-4">Recent Reports</h3>
        <div class="space-y-4">
          <div *ngFor="let report of reports()" class="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
            <div class="flex items-start justify-between">
              <div class="flex-1">
                <div class="flex items-center gap-3 mb-2">
                  <h4 class="text-base font-medium text-gray-900">{{ formatComplianceType(report.reportType) }}</h4>
                  <span [class]="getStatusBadgeClass(report.status)">
                    {{ report.status | uppercase }}
                  </span>
                  <span class="px-2 py-1 text-xs font-medium rounded-full" [class]="getScoreClass(report.score)">
                    Score: {{ report.score }}%
                  </span>
                </div>
                <div class="text-sm text-gray-600 mb-3">
                  Period: {{ report.period.start | date:'short' }} - {{ report.period.end | date:'short' }}
                </div>
                <div class="text-sm text-gray-500">
                  Generated: {{ report.generatedAt | date:'medium' }}
                </div>

                <!-- Findings summary -->
                <div *ngIf="report.findings.length > 0" class="mt-3 pt-3 border-t border-gray-200">
                  <div class="text-sm font-medium text-gray-700 mb-2">Findings ({{ report.findings.length }})</div>
                  <div class="flex gap-2">
                    <span *ngFor="let severity of getSeverityCounts(report)" class="px-2 py-1 text-xs rounded-full" [class]="getSeverityBadgeClass(severity.name)">
                      {{ severity.name }}: {{ severity.count }}
                    </span>
                  </div>
                </div>
              </div>

              <div class="flex gap-2 ml-4">
                <button
                  (click)="onViewReport(report)"
                  class="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                  title="View Report"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                </button>
                <button
                  (click)="onExportReport(report)"
                  class="p-2 text-green-600 hover:bg-green-50 rounded-lg"
                  title="Export Report"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          <div *ngIf="reports().length === 0" class="text-center py-12">
            <svg class="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p class="text-gray-500">No compliance reports generated yet</p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class ComplianceReportGeneratorComponent {
  reports = input.required<ComplianceReport[]>();
  generate = output<{ type: ComplianceType; startDate: Date; endDate: Date }>();
  viewReport = output<ComplianceReport>();
  exportReport = output<ComplianceReport>();

  selectedType: ComplianceType | null = null;
  startDate = '';
  endDate = '';

  complianceTypes = Object.values(ComplianceType);

  formatComplianceType(type: ComplianceType): string {
    return type.toUpperCase().replace('_', '-');
  }

  canGenerate(): boolean {
    return !!(this.selectedType && this.startDate && this.endDate);
  }

  onGenerate() {
    if (this.canGenerate()) {
      this.generate.emit({
        type: this.selectedType!,
        startDate: new Date(this.startDate),
        endDate: new Date(this.endDate)
      });
      this.selectedType = null;
      this.startDate = '';
      this.endDate = '';
    }
  }

  onViewReport(report: ComplianceReport) {
    this.viewReport.emit(report);
  }

  onExportReport(report: ComplianceReport) {
    this.exportReport.emit(report);
  }

  getStatusBadgeClass(status: string): string {
    const baseClasses = 'px-2 py-1 text-xs font-medium rounded-full';
    const statusClasses: Record<string, string> = {
      'compliant': 'bg-green-100 text-green-800',
      'non-compliant': 'bg-red-100 text-red-800',
      'partial': 'bg-yellow-100 text-yellow-800'
    };
    return `${baseClasses} ${statusClasses[status] || 'bg-gray-100 text-gray-800'}`;
  }

  getScoreClass(score: number): string {
    if (score >= 90) return 'bg-green-100 text-green-800';
    if (score >= 70) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  }

  getSeverityCounts(report: ComplianceReport) {
    const counts: Record<string, number> = {};
    report.findings.forEach(finding => {
      counts[finding.severity] = (counts[finding.severity] || 0) + 1;
    });
    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  }

  getSeverityBadgeClass(severity: string): string {
    const classes: Record<string, string> = {
      'low': 'bg-blue-100 text-blue-800',
      'medium': 'bg-yellow-100 text-yellow-800',
      'high': 'bg-orange-100 text-orange-800',
      'critical': 'bg-red-100 text-red-800'
    };
    return classes[severity] || 'bg-gray-100 text-gray-800';
  }
}