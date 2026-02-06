import { Injectable, inject } from '@angular/core';
import { ApiService } from '@core/services/api.service';
import {
  NotificationModule,
  CreateNotification,
  UpdateNotification,
  EmailPreferences,
  UpdateEmailPreferences,
  NotificationStats
} from './models/notification.model';

@Injectable({ providedIn: 'root' })
export class NotificationModuleService {
  private api = inject(ApiService);
  private basePath = '/api/notificationmodule';

  /**
   * Get all notifications for the current user
   */
  getAll() {
    return this.api.get<NotificationModule[]>(this.basePath);
  }

  /**
   * Get a specific notification by ID
   */
  getById(id: string) {
    return this.api.get<NotificationModule>(`${this.basePath}/${id}`);
  }

  /**
   * Create a new notification
   */
  create(data: CreateNotification) {
    return this.api.post<NotificationModule>(this.basePath, data);
  }

  /**
   * Update a notification (typically to mark as read)
   */
  update(id: string, data: UpdateNotification) {
    return this.api.put<NotificationModule>(`${this.basePath}/${id}`, data);
  }

  /**
   * Delete a notification
   */
  delete(id: string) {
    return this.api.delete<void>(`${this.basePath}/${id}`);
  }

  /**
   * Mark a notification as read
   */
  markAsRead(id: string) {
    return this.update(id, { read: true, readAt: new Date() });
  }

  /**
   * Mark all notifications as read
   */
  markAllAsRead() {
    return this.api.post<void>(`${this.basePath}/mark-all-read`, {});
  }

  /**
   * Get unread notification count
   */
  getUnreadCount() {
    return this.api.get<{ count: number }>(`${this.basePath}/unread-count`);
  }

  /**
   * Get notification statistics
   */
  getStats() {
    return this.api.get<NotificationStats>(`${this.basePath}/stats`);
  }

  /**
   * Get email preferences for the current user
   */
  getEmailPreferences() {
    return this.api.get<EmailPreferences>(`${this.basePath}/email-preferences`);
  }

  /**
   * Update email preferences
   */
  updateEmailPreferences(data: UpdateEmailPreferences) {
    return this.api.put<EmailPreferences>(`${this.basePath}/email-preferences`, data);
  }

  /**
   * Delete all read notifications
   */
  deleteAllRead() {
    return this.api.delete<void>(`${this.basePath}/read`);
  }
}