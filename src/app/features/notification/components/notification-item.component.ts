import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NotificationModule, NotificationType } from '../models/notification.model';

@Component({
  selector: 'app-notification-item',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div
      class="flex items-start gap-4 p-4 border-b border-gray-200 hover:bg-gray-50 transition-colors"
      [class.bg-blue-50]="!notification().read"
    >
      <!-- Icon -->
      <div class="flex-shrink-0">
        <div [class]="getIconClasses()">
          <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path [attr.d]="getIconPath()" />
          </svg>
        </div>
      </div>

      <!-- Content -->
      <div class="flex-1 min-w-0">
        <div class="flex items-start justify-between gap-2">
          <div class="flex-1">
            <h4 class="text-sm font-semibold text-gray-900">
              {{ notification().title }}
            </h4>
            <p class="mt-1 text-sm text-gray-600">
              {{ notification().message }}
            </p>
            @if (notification().actionUrl) {
              <a
                [routerLink]="notification().actionUrl"
                class="inline-flex items-center mt-2 text-sm font-medium text-blue-600 hover:text-blue-800"
              >
                View details
                <svg class="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                </svg>
              </a>
            }
          </div>
          
          <!-- Actions -->
          <div class="flex items-center gap-2">
            @if (!notification().read) {
              <button
                type="button"
                (click)="markAsRead.emit(notification().id)"
                class="text-blue-600 hover:text-blue-800 text-xs font-medium"
                title="Mark as read"
              >
                Mark read
              </button>
            }
            <button
              type="button"
              (click)="deleteNotification.emit(notification().id)"
              class="text-gray-400 hover:text-red-600 transition-colors"
              title="Delete notification"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
        
        <!-- Timestamp -->
        <p class="mt-2 text-xs text-gray-500">
          {{ formatDate(notification().createdAt) }}
        </p>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class NotificationItemComponent {
  notification = input.required<NotificationModule>();
  markAsRead = output<string>();
  deleteNotification = output<string>();

  getIconClasses(): string {
    const baseClasses = 'w-10 h-10 rounded-full flex items-center justify-center';
    const type = this.notification().type;
    
    const typeClasses: Record<NotificationType, string> = {
      [NotificationType.INFO]: 'bg-blue-100 text-blue-600',
      [NotificationType.SUCCESS]: 'bg-green-100 text-green-600',
      [NotificationType.WARNING]: 'bg-yellow-100 text-yellow-600',
      [NotificationType.ERROR]: 'bg-red-100 text-red-600',
      [NotificationType.SYSTEM]: 'bg-gray-100 text-gray-600',
      [NotificationType.APPLICATION]: 'bg-purple-100 text-purple-600',
      [NotificationType.OFFER]: 'bg-indigo-100 text-indigo-600',
      [NotificationType.INTERVIEW]: 'bg-pink-100 text-pink-600'
    };

    return `${baseClasses} ${typeClasses[type]}`;
  }

  getIconPath(): string {
    const type = this.notification().type;
    
    const iconPaths: Record<NotificationType, string> = {
      [NotificationType.INFO]: 'M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z',
      [NotificationType.SUCCESS]: 'M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z',
      [NotificationType.WARNING]: 'M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z',
      [NotificationType.ERROR]: 'M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z',
      [NotificationType.SYSTEM]: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z',
      [NotificationType.APPLICATION]: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
      [NotificationType.OFFER]: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
      [NotificationType.INTERVIEW]: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z'
    };

    return iconPaths[type];
  }

  formatDate(date: Date): string {
    const now = new Date();
    const notificationDate = new Date(date);
    const diffMs = now.getTime() - notificationDate.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    
    return notificationDate.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: notificationDate.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    });
  }
}