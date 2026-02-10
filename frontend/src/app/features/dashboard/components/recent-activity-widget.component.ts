import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RecentActivity } from '../models/dashboard.model';

@Component({
  selector: 'app-recent-activity-widget',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-lg font-semibold text-gray-900">Recent Activity</h3>
        <button class="text-sm text-blue-600 hover:text-blue-700 font-medium">
          View All
        </button>
      </div>

      @if (loading()) {
        <div class="space-y-3">
          @for (item of [1,2,3]; track item) {
            <div class="animate-pulse flex items-start gap-3">
              <div class="w-10 h-10 bg-gray-200 rounded-full"></div>
              <div class="flex-1">
                <div class="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div class="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            </div>
          }
        </div>
      } @else if (activities()?.length) {
        <div class="space-y-3 max-h-96 overflow-y-auto">
          @for (activity of activities(); track activity.id) {
            <div class="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
              <div
                class="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                [ngClass]="{
                  'bg-blue-100': activity.type === 'user',
                  'bg-green-100': activity.type === 'subscription',
                  'bg-purple-100': activity.type === 'api',
                  'bg-gray-100': activity.type === 'system'
                }"
              >
                <svg
                  class="w-5 h-5"
                  [ngClass]="{
                    'text-blue-600': activity.type === 'user',
                    'text-green-600': activity.type === 'subscription',
                    'text-purple-600': activity.type === 'api',
                    'text-gray-600': activity.type === 'system'
                  }"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  @switch (activity.type) {
                    @case ('user') {
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    }
                    @case ('subscription') {
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    }
                    @case ('api') {
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    }
                    @default {
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    }
                  }
                </svg>
              </div>
              <div class="flex-1 min-w-0">
                <p class="text-sm font-medium text-gray-900 truncate">
                  {{ activity.title }}
                </p>
                <p class="text-xs text-gray-600 mt-1">
                  {{ activity.description }}
                </p>
                <p class="text-xs text-gray-500 mt-1">
                  {{ formatTimestamp(activity.timestamp) }}
                </p>
              </div>
              @if (activity.severity) {
                <span
                  class="px-2 py-1 text-xs font-medium rounded-full flex-shrink-0"
                  [ngClass]="{
                    'bg-blue-100 text-blue-700': activity.severity === 'info',
                    'bg-yellow-100 text-yellow-700': activity.severity === 'warning',
                    'bg-red-100 text-red-700': activity.severity === 'error',
                    'bg-green-100 text-green-700': activity.severity === 'success'
                  }"
                >
                  {{ activity.severity }}
                </span>
              }
            </div>
          }
        </div>
      } @else {
        <div class="text-center py-8">
          <svg class="w-12 h-12 text-gray-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
          </svg>
          <p class="text-sm text-gray-600">No recent activity</p>
        </div>
      }
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class RecentActivityWidgetComponent {
  activities = input<RecentActivity[]>([]);
  loading = input<boolean>(false);

  formatTimestamp(timestamp: string): string {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  }
}