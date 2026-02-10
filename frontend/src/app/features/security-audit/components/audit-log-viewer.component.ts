import { Component, input, output, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SecurityAudit, SecurityEventType, SecuritySeverity, AuditLogFilter } from '../models/security-audit.model';

@Component({
  selector: 'app-audit-log-viewer',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="bg-white rounded-lg shadow-sm border border-gray-200">
      <!-- Header with filters -->
      <div class="p-6 border-b border-gray-200">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-xl font-semibold text-gray-900">Audit Logs</h2>
          <div class="flex gap-2">
            <button
              (click)="onRefresh()"
              class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              <span class="flex items-center gap-2">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Refresh
              </span>
            </button>
            <button
              (click)="onExport()"
              class="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
            >
              <span class="flex items-center gap-2">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Export
              </span>
            </button>
          </div>
        </div>

        <!-- Filters -->
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Event Type</label>
            <select
              [(ngModel)]="filterEventType"
              (ngModelChange)="applyFilters()"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option [ngValue]="null">All Types</option>
              <option *ngFor="let type of eventTypes" [value]="type">{{ formatEventType(type) }}</option>
            </select>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Severity</label>
            <select
              [(ngModel)]="filterSeverity"
              (ngModelChange)="applyFilters()"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option [ngValue]="null">All Severities</option>
              <option *ngFor="let severity of severities" [value]="severity">{{ severity | uppercase }}</option>
            </select>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select
              [(ngModel)]="filterStatus"
              (ngModelChange)="applyFilters()"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option [ngValue]="null">All Statuses</option>
              <option value="success">Success</option>
              <option value="failure">Failure</option>
              <option value="warning">Warning</option>
            </select>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Search</label>
            <input
              type="text"
              [(ngModel)]="searchTerm"
              (ngModelChange)="applyFilters()"
              placeholder="Search logs..."
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      <!-- Logs table -->
      <div class="overflow-x-auto">
        <table class="w-full">
          <thead class="bg-gray-50 border-b border-gray-200">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Timestamp</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Event Type</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Severity</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Details</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr *ngFor="let log of logs()" class="hover:bg-gray-50 cursor-pointer" (click)="onLogClick(log)">
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ log.timestamp | date:'short' }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ formatEventType(log.eventType) }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span [class]="getSeverityClass(log.severity)">
                  {{ log.severity | uppercase }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                <div>
                  <div class="font-medium">{{ log.userName || 'System' }}</div>
                  <div class="text-gray-500 text-xs">{{ log.ipAddress }}</div>
                </div>
              </td>
              <td class="px-6 py-4 text-sm text-gray-900">
                <div class="max-w-xs truncate">{{ log.action }}</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span [class]="getStatusClass(log.status)">
                  {{ log.status | uppercase }}
                </span>
              </td>
              <td class="px-6 py-4 text-sm text-gray-500">
                <div class="max-w-xs truncate">{{ log.details || '-' }}</div>
              </td>
            </tr>
            <tr *ngIf="logs().length === 0">
              <td colspan="7" class="px-6 py-12 text-center text-gray-500">
                <div class="flex flex-col items-center">
                  <svg class="w-12 h-12 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <p class="text-lg font-medium">No audit logs found</p>
                  <p class="text-sm">Try adjusting your filters</p>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
        <div class="text-sm text-gray-700">
          Showing <span class="font-medium">{{ logs().length }}</span> logs
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class AuditLogViewerComponent {
  logs = input.required<SecurityAudit[]>();
  refresh = output<void>();
  export = output<AuditLogFilter>();
  logClick = output<SecurityAudit>();
  filterChange = output<AuditLogFilter>();

  filterEventType: SecurityEventType | null = null;
  filterSeverity: SecuritySeverity | null = null;
  filterStatus: string | null = null;
  searchTerm = '';

  eventTypes = Object.values(SecurityEventType);
  severities = Object.values(SecuritySeverity);

  formatEventType(type: SecurityEventType): string {
    return type.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    ).join(' ');
  }

  getSeverityClass(severity: SecuritySeverity): string {
    const baseClasses = 'px-2 py-1 text-xs font-medium rounded-full';
    const severityClasses = {
      [SecuritySeverity.LOW]: 'bg-blue-100 text-blue-800',
      [SecuritySeverity.MEDIUM]: 'bg-yellow-100 text-yellow-800',
      [SecuritySeverity.HIGH]: 'bg-orange-100 text-orange-800',
      [SecuritySeverity.CRITICAL]: 'bg-red-100 text-red-800'
    };
    return `${baseClasses} ${severityClasses[severity]}`;
  }

  getStatusClass(status: string): string {
    const baseClasses = 'px-2 py-1 text-xs font-medium rounded-full';
    const statusClasses: Record<string, string> = {
      'success': 'bg-green-100 text-green-800',
      'failure': 'bg-red-100 text-red-800',
      'warning': 'bg-yellow-100 text-yellow-800'
    };
    return `${baseClasses} ${statusClasses[status] || 'bg-gray-100 text-gray-800'}`;
  }

  applyFilters() {
    const filter: AuditLogFilter = {
      eventType: this.filterEventType || undefined,
      severity: this.filterSeverity || undefined,
      status: this.filterStatus || undefined,
      searchTerm: this.searchTerm || undefined
    };
    this.filterChange.emit(filter);
  }

  onRefresh() {
    this.refresh.emit();
  }

  onExport() {
    const filter: AuditLogFilter = {
      eventType: this.filterEventType || undefined,
      severity: this.filterSeverity || undefined,
      status: this.filterStatus || undefined,
      searchTerm: this.searchTerm || undefined
    };
    this.export.emit(filter);
  }

  onLogClick(log: SecurityAudit) {
    this.logClick.emit(log);
  }
}