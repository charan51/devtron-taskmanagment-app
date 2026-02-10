import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SecurityAuditService } from '../security-audit.service';
import {
  SecurityAudit,
  SecuritySettings,
  EncryptionStatus,
  ComplianceReport,
  AuditLogFilter,
  ComplianceType
} from '../models/security-audit.model';
import { AuditLogViewerComponent } from '../components/audit-log-viewer.component';
import { SecuritySettingsPanelComponent } from '../components/security-settings-panel.component';
import { EncryptionStatusWidgetComponent } from '../components/encryption-status-widget.component';
import { ComplianceReportGeneratorComponent } from '../components/compliance-report-generator.component';
import { SecurityEventTimelineComponent } from '../components/security-event-timeline.component';

@Component({
  selector: 'app-security-audit-page',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    AuditLogViewerComponent,
    SecuritySettingsPanelComponent,
    EncryptionStatusWidgetComponent,
    ComplianceReportGeneratorComponent,
    SecurityEventTimelineComponent
  ],
  template: `
    <div class="container mx-auto px-4 py-8">
      <!-- Page header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900 mb-2">Security & Audit</h1>
        <p class="text-gray-600">Monitor security events, manage settings, and generate compliance reports</p>
      </div>

      <!-- Tab navigation -->
      <div class="mb-6 border-b border-gray-200">
        <nav class="flex space-x-8">
          <button
            *ngFor="let tab of tabs"
            (click)="activeTab.set(tab.id)"
            [class]="activeTab() === tab.id 
              ? 'border-blue-500 text-blue-600' 
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'"
            class="py-4 px-1 border-b-2 font-medium text-sm transition-colors"
          >
            {{ tab.label }}
          </button>
        </nav>
      </div>

      <!-- Loading state -->
      <div *ngIf="loading()" class="flex items-center justify-center py-12">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>

      <!-- Error state -->
      <div *ngIf="error()" class="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
        <div class="flex items-center gap-3">
          <svg class="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p class="text-red-800">{{ error() }}</p>
        </div>
      </div>

      <!-- Tab content -->
      <div *ngIf="!loading()">
        <!-- Audit Logs Tab -->
        <div *ngIf="activeTab() === 'logs'">
          <app-audit-log-viewer
            [logs]="auditLogs()"
            (refresh)="loadAuditLogs()"
            (export)="exportAuditLogs($event)"
            (logClick)="viewLogDetails($event)"
            (filterChange)="applyLogFilter($event)"
          />
        </div>

        <!-- Security Settings Tab -->
        <div *ngIf="activeTab() === 'settings'">
          <app-security-settings-panel
            [settings]="securitySettings()"
            (save)="updateSecuritySettings($event)"
          />
        </div>

        <!-- Encryption Tab -->
        <div *ngIf="activeTab() === 'encryption'">
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <app-encryption-status-widget
              [status]="encryptionStatus()"
              (rotateKeys)="rotateEncryptionKeys()"
            />
            <app-security-event-timeline
              [events]="recentSecurityEvents()"
            />
          </div>
        </div>

        <!-- Compliance Tab -->
        <div *ngIf="activeTab() === 'compliance'">
          <app-compliance-report-generator
            [reports]="complianceReports()"
            (generate)="generateComplianceReport($event)"
            (viewReport)="viewComplianceReport($event)"
            (exportReport)="exportComplianceReport($event)"
          />
        </div>

        <!-- Overview Tab -->
        <div *ngIf="activeTab() === 'overview'">
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            <!-- Security metrics cards -->
            <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div class="flex items-center justify-between mb-4">
                <h3 class="text-sm font-medium text-gray-600">Total Events (30d)</h3>
                <svg class="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div class="text-3xl font-bold text-gray-900">{{ auditLogs().length }}</div>
            </div>

            <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div class="flex items-center justify-between mb-4">
                <h3 class="text-sm font-medium text-gray-600">Critical Alerts</h3>
                <svg class="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div class="text-3xl font-bold text-gray-900">{{ criticalAlertsCount() }}</div>
            </div>

            <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div class="flex items-center justify-between mb-4">
                <h3 class="text-sm font-medium text-gray-600">Compliance Score</h3>
                <svg class="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div class="text-3xl font-bold text-gray-900">{{ averageComplianceScore() }}%</div>
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <app-encryption-status-widget
              [status]="encryptionStatus()"
              (rotateKeys)="rotateEncryptionKeys()"
            />
            <app-security-event-timeline
              [events]="recentSecurityEvents()"
            />
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class SecurityAuditPageComponent implements OnInit {
  private service = inject(SecurityAuditService);

  activeTab = signal<string>('overview');
  loading = signal(false);
  error = signal<string | null>(null);

  auditLogs = signal<SecurityAudit[]>([]);
  securitySettings = signal<SecuritySettings | null>(null);
  encryptionStatus = signal<EncryptionStatus | null>(null);
  complianceReports = signal<ComplianceReport[]>([]);

  tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'logs', label: 'Audit Logs' },
    { id: 'settings', label: 'Security Settings' },
    { id: 'encryption', label: 'Encryption' },
    { id: 'compliance', label: 'Compliance' }
  ];

  recentSecurityEvents = computed(() => {
    return this.auditLogs().slice(0, 10);
  });

  criticalAlertsCount = computed(() => {
    return this.auditLogs().filter(log => log.severity === 'critical').length;
  });

  averageComplianceScore = computed(() => {
    const reports = this.complianceReports();
    if (reports.length === 0) return 0;
    const sum = reports.reduce((acc, report) => acc + report.score, 0);
    return Math.round(sum / reports.length);
  });

  async ngOnInit() {
    await this.loadAllData();
  }

  async loadAllData() {
    this.loading.set(true);
    this.error.set(null);

    try {
      await Promise.all([
        this.loadAuditLogs(),
        this.loadSecuritySettings(),
        this.loadEncryptionStatus(),
        this.loadComplianceReports()
      ]);
    } catch (err: any) {
      this.error.set(err.message || 'Failed to load security data');
    } finally {
      this.loading.set(false);
    }
  }

  async loadAuditLogs(filter?: AuditLogFilter) {
    try {
      const logs = filter 
        ? await this.service.getAuditLogs(filter)
        : await this.service.getAll();
      this.auditLogs.set(logs);
    } catch (err: any) {
      console.error('Failed to load audit logs:', err);
      throw err;
    }
  }

  async loadSecuritySettings() {
    try {
      const settings = await this.service.getSecuritySettings();
      this.securitySettings.set(settings);
    } catch (err: any) {
      console.error('Failed to load security settings:', err);
    }
  }

  async loadEncryptionStatus() {
    try {
      const status = await this.service.getEncryptionStatus();
      this.encryptionStatus.set(status);
    } catch (err: any) {
      console.error('Failed to load encryption status:', err);
    }
  }

  async loadComplianceReports() {
    try {
      const reports = await this.service.getComplianceReports();
      this.complianceReports.set(reports);
    } catch (err: any) {
      console.error('Failed to load compliance reports:', err);
    }
  }

  async applyLogFilter(filter: AuditLogFilter) {
    await this.loadAuditLogs(filter);
  }

  async exportAuditLogs(filter: AuditLogFilter) {
    try {
      const blob = await this.service.exportAuditLogs(filter);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `audit-logs-${new Date().toISOString()}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      this.error.set('Failed to export audit logs');
    }
  }

  viewLogDetails(log: SecurityAudit) {
    console.log('View log details:', log);
    // Could open a modal or navigate to detail page
  }

  async updateSecuritySettings(settings: Partial<SecuritySettings>) {
    try {
      const updated = await this.service.updateSecuritySettings(settings);
      this.securitySettings.set(updated);
    } catch (err: any) {
      this.error.set('Failed to update security settings');
    }
  }

  async rotateEncryptionKeys() {
    try {
      const status = await this.service.rotateEncryptionKeys();
      this.encryptionStatus.set(status);
    } catch (err: any) {
      this.error.set('Failed to rotate encryption keys');
    }
  }

  async generateComplianceReport(data: { type: ComplianceType; startDate: Date; endDate: Date }) {
    try {
      const report = await this.service.generateComplianceReport(
        data.type,
        data.startDate,
        data.endDate
      );
      this.complianceReports.set([report, ...this.complianceReports()]);
    } catch (err: any) {
      this.error.set('Failed to generate compliance report');
    }
  }

  viewComplianceReport(report: ComplianceReport) {
    console.log('View compliance report:', report);
    // Could open a modal or navigate to detail page
  }

  async exportComplianceReport(report: ComplianceReport) {
    try {
      const blob = await this.service.exportComplianceReport(report.id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `compliance-report-${report.reportType}-${new Date().toISOString()}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      this.error.set('Failed to export compliance report');
    }
  }
}