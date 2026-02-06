import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuditLog, AuditAction } from '../models/admin.model';

@Component({
  selector: 'app-audit-log-viewer',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white rounded-lg shadow-md overflow-hidden">
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Timestamp
              </th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                User
              </th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Action
              </th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Entity
              </th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Details
              </th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            @if (logs.length === 0) {
              <tr>
                <td colspan="6" class="px-6 py-12 text-center text-gray-500">
                  <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <p class="mt-2">No audit logs found</p>
                </td>
              </tr>
            }
            @for (log of logs; track log.id) {
              <tr class="hover:bg-gray-50">
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {{ log.timestamp | date:'short' }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm font-medium text-gray-900">{{ log.userName }}</div>
                  @if (log.ipAddress) {
                    <div class="text-xs text-gray-500">{{ log.ipAddress }}</div>
                  }
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span [class]="getActionBadgeClass(log.action)">
                    {{ log.action }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm text-gray-900">{{ log.entityType }}</div>
                  <div class="text-xs text-gray-500 font-mono">{{ log.entityId }}</div>
                </td>
                <td class="px-6 py-4">
                  @if (log.changes && hasChanges(log.changes)) {
                    <button
                      (click)="toggleChanges(log.id)"
                      class="text-sm text-blue-600 hover:text-blue-900 flex items-center"
                    >
                      <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      View changes
                    </button>
                    @if (expandedLogId === log.id) {
                      <div class="mt-2 p-2 bg-gray-50 rounded text-xs font-mono">
                        <pre class="whitespace-pre-wrap">{{ formatChanges(log.changes) }}</pre>
                      </div>
                    }
                  } @else {
                    <span class="text-sm text-gray-400">No changes</span>
                  }
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <button
                    (click)="onViewDetails.emit(log)"
                    class="text-blue-600 hover:text-blue-900"
                    title="View full details"
                  >
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  </button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class AuditLogViewerComponent {
  @Input() logs: AuditLog[] = [];
  @Output() onViewDetails = new EventEmitter<AuditLog>();

  expandedLogId: string | null = null;

  getActionBadgeClass(action: AuditAction): string {
    const baseClasses = 'px-2 inline-flex text-xs leading-5 font-semibold rounded-full';
    switch (action) {
      case AuditAction.CREATE:
        return `${baseClasses} bg-green-100 text-green-800`;
      case AuditAction.UPDATE:
        return `${baseClasses} bg-blue-100 text-blue-800`;
      case AuditAction.DELETE:
        return `${baseClasses} bg-red-100 text-red-800`;
      case AuditAction.LOGIN:
        return `${baseClasses} bg-purple-100 text-purple-800`;
      case AuditAction.LOGOUT:
        return `${baseClasses} bg-gray-100 text-gray-800`;
      case AuditAction.ACCESS:
        return `${baseClasses} bg-yellow-100 text-yellow-800`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`;
    }
  }

  hasChanges(changes: Record<string, any> | undefined): boolean {
    return changes !== undefined && Object.keys(changes).length > 0;
  }

  toggleChanges(logId: string): void {
    this.expandedLogId = this.expandedLogId === logId ? null : logId;
  }

  formatChanges(changes: Record<string, any>): string {
    return JSON.stringify(changes, null, 2);
  }
}