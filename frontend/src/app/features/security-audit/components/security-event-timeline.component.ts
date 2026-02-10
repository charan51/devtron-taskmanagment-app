import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SecurityAudit, SecuritySeverity } from '../models/security-audit.model';

@Component({
  selector: 'app-security-event-timeline',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 class="text-lg font-semibold text-gray-900 mb-6">Security Event Timeline</h3>

      <div class="relative">
        <!-- Timeline line -->
        <div class="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200"></div>

        <!-- Events -->
        <div class="space-y-6">
          <div *ngFor="let event of events(); let last = last" class="relative pl-10">
            <!-- Timeline dot -->
            <div class="absolute left-0 top-1 w-8 h-8 rounded-full flex items-center justify-center" [class]="getEventDotClass(event.severity)">
              <svg class="w-4 h-4" [class]="getEventIconColor(event.severity)" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path *ngIf="event.status === 'success'" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                <path *ngIf="event.status === 'failure'" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                <path *ngIf="event.status === 'warning'" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>

            <!-- Event content -->
            <div class="bg-gray-50 rounded-lg p-4 border border-gray-200">
              <div class="flex items-start justify-between mb-2">
                <div class="flex-1">
                  <div class="flex items-center gap-2 mb-1">
                    <span class="text-sm font-medium text-gray-900">{{ event.action }}</span>
                    <span [class]="getSeverityBadgeClass(event.severity)">
                      {{ event.severity | uppercase }}
                    </span>
                  </div>
                  <div class="text-xs text-gray-500">{{ event.timestamp | date:'medium' }}</div>
                </div>
                <span [class]="getStatusBadgeClass(event.status)">
                  {{ event.status | uppercase }}
                </span>
              </div>

              <div *ngIf="event.userName || event.ipAddress" class="text-sm text-gray-600 mb-2">
                <span *ngIf="event.userName">{{ event.userName }}</span>
                <span *ngIf="event.userName && event.ipAddress"> • </span>
                <span *ngIf="event.ipAddress" class="font-mono">{{ event.ipAddress }}</span>
              </div>

              <div *ngIf="event.details" class="text-sm text-gray-700 mt-2 pt-2 border-t border-gray-200">
                {{ event.details }}
              </div>

              <div *ngIf="event.resource" class="text-xs text-gray-500 mt-2">
                Resource: <span class="font-mono">{{ event.resource }}</span>
              </div>
            </div>
          </div>

          <div *ngIf="events().length === 0" class="text-center py-12">
            <svg class="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p class="text-gray-500">No security events to display</p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class SecurityEventTimelineComponent {
  events = input.required<SecurityAudit[]>();

  getEventDotClass(severity: SecuritySeverity): string {
    const classes: Record<SecuritySeverity, string> = {
      [SecuritySeverity.LOW]: 'bg-blue-100 border-2 border-blue-500',
      [SecuritySeverity.MEDIUM]: 'bg-yellow-100 border-2 border-yellow-500',
      [SecuritySeverity.HIGH]: 'bg-orange-100 border-2 border-orange-500',
      [SecuritySeverity.CRITICAL]: 'bg-red-100 border-2 border-red-500'
    };
    return classes[severity];
  }

  getEventIconColor(severity: SecuritySeverity): string {
    const classes: Record<SecuritySeverity, string> = {
      [SecuritySeverity.LOW]: 'text-blue-600',
      [SecuritySeverity.MEDIUM]: 'text-yellow-600',
      [SecuritySeverity.HIGH]: 'text-orange-600',
      [SecuritySeverity.CRITICAL]: 'text-red-600'
    };
    return classes[severity];
  }

  getSeverityBadgeClass(severity: SecuritySeverity): string {
    const baseClasses = 'px-2 py-0.5 text-xs font-medium rounded-full';
    const classes: Record<SecuritySeverity, string> = {
      [SecuritySeverity.LOW]: 'bg-blue-100 text-blue-800',
      [SecuritySeverity.MEDIUM]: 'bg-yellow-100 text-yellow-800',
      [SecuritySeverity.HIGH]: 'bg-orange-100 text-orange-800',
      [SecuritySeverity.CRITICAL]: 'bg-red-100 text-red-800'
    };
    return `${baseClasses} ${classes[severity]}`;
  }

  getStatusBadgeClass(status: string): string {
    const baseClasses = 'px-2 py-0.5 text-xs font-medium rounded-full';
    const classes: Record<string, string> = {
      'success': 'bg-green-100 text-green-800',
      'failure': 'bg-red-100 text-red-800',
      'warning': 'bg-yellow-100 text-yellow-800'
    };
    return `${baseClasses} ${classes[status] || 'bg-gray-100 text-gray-800'}`;
  }
}