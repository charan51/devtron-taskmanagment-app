import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NotificationModuleService } from '../notification.service';
import { NotificationListComponent } from '../components/notification-list.component';
import { EmailPreferencesComponent } from '../components/email-preferences.component';
import { NotificationModule, NotificationType, EmailPreferences } from '../models/notification.model';

@Component({
  selector: 'app-notification-center-page',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    NotificationListComponent,
    EmailPreferencesComponent
  ],
  template: `
    <div class="container mx-auto px-4 py-8 max-w-7xl">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900 mb-2">
          Notification Center
        </h1>
        <p class="text-gray-600">
          Manage your notifications and email preferences
        </p>
      </div>

      <!-- Tabs -->
      <div class="mb-6">
        <div class="border-b border-gray-200">
          <nav class="-mb-px flex space-x-8">
            <button
              type="button"
              (click)="activeTab.set('notifications')"
              [class]="getTabClass('notifications')"
            >
              <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              Notifications
              @if (unreadCount() > 0) {
                <span class="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                  {{ unreadCount() }}
                </span>
              }
            </button>
            <button
              type="button"
              (click)="activeTab.set('preferences')"
              [class]="getTabClass('preferences')"
            >
              <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Email Preferences
            </button>
          </nav>
        </div>
      </div>

      <!-- Success/Error Messages -->
      @if (successMessage()) {
        <div class="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-start gap-3">
          <svg class="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
          </svg>
          <div class="flex-1">
            <p class="text-sm font-medium text-green-800">{{ successMessage() }}</p>
          </div>
          <button
            type="button"
            (click)="successMessage.set('')"
            class="text-green-600 hover:text-green-800"
          >
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd" />
            </svg>
          </button>
        </div>
      }

      @if (errorMessage()) {
        <div class="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
          <svg class="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
          </svg>
          <div class="flex-1">
            <p class="text-sm font-medium text-red-800">{{ errorMessage() }}</p>
          </div>
          <button
            type="button"
            (click)="errorMessage.set('')"
            class="text-red-600 hover:text-red-800"
          >
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd" />
            </svg>
          </button>
        </div>
      }

      <!-- Content -->
      @if (activeTab() === 'notifications') {
        <app-notification-list
          [notifications]="notifications()"
          [loading]="loading()"
          [hasMore]="false"
          [selectedFilter]="selectedFilter()"
          (markAsRead)="handleMarkAsRead($event)"
          (deleteNotification)="handleDelete($event)"
          (markAllAsRead)="handleMarkAllAsRead()"
          (deleteAllRead)="handleDeleteAllRead()"
          (filterType)="handleFilterChange($event)"
        />
      } @else {
        <app-email-preferences
          [preferences]="emailPreferences()"
          [loading]="preferencesLoading()"
          (save)="handleSavePreferences($event)"
        />
      }
    </div>
  `,
  styles: [`
    :host {
      display: block;
      min-height: 100vh;
      background-color: #f9fafb;
    }
  `]
})
export class NotificationCenterPageComponent implements OnInit {
  private service = inject(NotificationModuleService);

  activeTab = signal<'notifications' | 'preferences'>('notifications');
  notifications = signal<NotificationModule[]>([]);
  emailPreferences = signal<EmailPreferences | null>(null);
  loading = signal(false);
  preferencesLoading = signal(false);
  selectedFilter = signal<NotificationType | null>(null);
  successMessage = signal('');
  errorMessage = signal('');

  unreadCount = computed(() => 
    this.notifications().filter(n => !n.read).length
  );

  async ngOnInit() {
    await this.loadNotifications();
    await this.loadEmailPreferences();
  }

  async loadNotifications() {
    this.loading.set(true);
    try {
      const data = await this.service.getAll();
      this.notifications.set(data);
    } catch (error) {
      this.showError('Failed to load notifications');
      console.error('Failed to load notifications:', error);
    } finally {
      this.loading.set(false);
    }
  }

  async loadEmailPreferences() {
    this.preferencesLoading.set(true);
    try {
      const prefs = await this.service.getEmailPreferences();
      this.emailPreferences.set(prefs);
    } catch (error) {
      console.error('Failed to load email preferences:', error);
    } finally {
      this.preferencesLoading.set(false);
    }
  }

  async handleMarkAsRead(id: string) {
    try {
      await this.service.markAsRead(id);
      const updated = this.notifications().map(n => 
        n.id === id ? { ...n, read: true, readAt: new Date() } : n
      );
      this.notifications.set(updated);
    } catch (error) {
      this.showError('Failed to mark notification as read');
      console.error('Failed to mark as read:', error);
    }
  }

  async handleDelete(id: string) {
    try {
      await this.service.delete(id);
      const updated = this.notifications().filter(n => n.id !== id);
      this.notifications.set(updated);
      this.showSuccess('Notification deleted');
    } catch (error) {
      this.showError('Failed to delete notification');
      console.error('Failed to delete:', error);
    }
  }

  async handleMarkAllAsRead() {
    try {
      await this.service.markAllAsRead();
      const updated = this.notifications().map(n => ({
        ...n,
        read: true,
        readAt: new Date()
      }));
      this.notifications.set(updated);
      this.showSuccess('All notifications marked as read');
    } catch (error) {
      this.showError('Failed to mark all as read');
      console.error('Failed to mark all as read:', error);
    }
  }

  async handleDeleteAllRead() {
    try {
      await this.service.deleteAllRead();
      const updated = this.notifications().filter(n => !n.read);
      this.notifications.set(updated);
      this.showSuccess('Read notifications cleared');
    } catch (error) {
      this.showError('Failed to clear read notifications');
      console.error('Failed to delete all read:', error);
    }
  }

  handleFilterChange(type: NotificationType | null) {
    this.selectedFilter.set(type);
  }

  async handleSavePreferences(preferences: EmailPreferences) {
    try {
      const updated = await this.service.updateEmailPreferences(preferences);
      this.emailPreferences.set(updated);
      this.showSuccess('Email preferences saved successfully');
    } catch (error) {
      this.showError('Failed to save email preferences');
      console.error('Failed to save preferences:', error);
    }
  }

  getTabClass(tab: 'notifications' | 'preferences'): string {
    const baseClasses = 'inline-flex items-center px-1 py-4 border-b-2 text-sm font-medium transition-colors';
    const isActive = this.activeTab() === tab;
    
    if (isActive) {
      return `${baseClasses} border-blue-500 text-blue-600`;
    }
    return `${baseClasses} border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300`;
  }

  private showSuccess(message: string) {
    this.successMessage.set(message);
    this.errorMessage.set('');
    setTimeout(() => this.successMessage.set(''), 5000);
  }

  private showError(message: string) {
    this.errorMessage.set(message);
    this.successMessage.set('');
  }
}