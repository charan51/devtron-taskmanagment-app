import { Component, input, output, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationModule, NotificationType } from '../models/notification.model';
import { NotificationItemComponent } from './notification-item.component';

@Component({
  selector: 'app-notification-list',
  standalone: true,
  imports: [CommonModule, NotificationItemComponent],
  template: `
    <div class="bg-white rounded-lg shadow-sm border border-gray-200">
      <!-- Header with filters -->
      <div class="p-4 border-b border-gray-200">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-semibold text-gray-900">
            Notifications
            @if (unreadCount() > 0) {
              <span class="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                {{ unreadCount() }} new
              </span>
            }
          </h3>
          
          @if (notifications().length > 0) {
            <div class="flex items-center gap-2">
              @if (unreadCount() > 0) {
                <button
                  type="button"
                  (click)="markAllAsRead.emit()"
                  class="text-sm text-blue-600 hover:text-blue-800 font-medium"
                >
                  Mark all read
                </button>
              }
              <button
                type="button"
                (click)="deleteAllRead.emit()"
                class="text-sm text-gray-600 hover:text-gray-800 font-medium"
              >
                Clear read
              </button>
            </div>
          }
        </div>

        <!-- Filter tabs -->
        <div class="flex items-center gap-2 overflow-x-auto">
          <button
            type="button"
            (click)="filterType.emit(null)"
            [class]="getFilterButtonClass(null)"
          >
            All ({{ notifications().length }})
          </button>
          @for (type of notificationTypes; track type) {
            <button
              type="button"
              (click)="filterType.emit(type)"
              [class]="getFilterButtonClass(type)"
            >
              {{ formatType(type) }} ({{ getCountByType(type) }})
            </button>
          }
        </div>
      </div>

      <!-- Notification list -->
      <div class="divide-y divide-gray-200">
        @if (loading()) {
          <div class="flex items-center justify-center py-12">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        } @else if (filteredNotifications().length === 0) {
          <div class="flex flex-col items-center justify-center py-12 px-4">
            <svg class="w-16 h-16 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            <h3 class="text-lg font-medium text-gray-900 mb-1">No notifications</h3>
            <p class="text-sm text-gray-500 text-center">
              @if (selectedFilter()) {
                No {{ formatType(selectedFilter()!) }} notifications found.
              } @else {
                You're all caught up! Check back later for updates.
              }
            </p>
          </div>
        } @else {
          @for (notification of filteredNotifications(); track notification.id) {
            <app-notification-item
              [notification]="notification"
              (markAsRead)="markAsRead.emit($event)"
              (deleteNotification)="deleteNotification.emit($event)"
            />
          }
        }
      </div>

      <!-- Load more -->
      @if (hasMore() && !loading()) {
        <div class="p-4 border-t border-gray-200 text-center">
          <button
            type="button"
            (click)="loadMore.emit()"
            class="text-sm text-blue-600 hover:text-blue-800 font-medium"
          >
            Load more notifications
          </button>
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
export class NotificationListComponent {
  notifications = input.required<NotificationModule[]>();
  loading = input(false);
  hasMore = input(false);
  selectedFilter = input<NotificationType | null>(null);
  
  markAsRead = output<string>();
  deleteNotification = output<string>();
  markAllAsRead = output<void>();
  deleteAllRead = output<void>();
  filterType = output<NotificationType | null>();
  loadMore = output<void>();

  notificationTypes = Object.values(NotificationType);

  unreadCount = computed(() => 
    this.notifications().filter(n => !n.read).length
  );

  filteredNotifications = computed(() => {
    const filter = this.selectedFilter();
    if (!filter) return this.notifications();
    return this.notifications().filter(n => n.type === filter);
  });

  getCountByType(type: NotificationType): number {
    return this.notifications().filter(n => n.type === type).length;
  }

  getFilterButtonClass(type: NotificationType | null): string {
    const isActive = this.selectedFilter() === type;
    const baseClasses = 'px-3 py-1.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap';
    
    if (isActive) {
      return `${baseClasses} bg-blue-600 text-white`;
    }
    return `${baseClasses} bg-gray-100 text-gray-700 hover:bg-gray-200`;
  }

  formatType(type: NotificationType | null): string {
    if (!type) return 'All';
    return type.charAt(0) + type.slice(1).toLowerCase();
  }
}