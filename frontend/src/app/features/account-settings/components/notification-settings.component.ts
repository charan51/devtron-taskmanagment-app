import { Component, inject, signal, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { NotificationSettings, UpdateNotificationSettingsRequest } from '../models/account-settings.model';

@Component({
  selector: 'app-notification-settings',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="bg-white rounded-lg shadow-sm p-6">
      <div class="mb-6">
        <h2 class="text-xl font-semibold text-gray-900">Notification Settings</h2>
        <p class="mt-1 text-sm text-gray-500">Manage how you receive notifications</p>
      </div>

      <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-8">
        <!-- Notification Channels -->
        <div>
          <h3 class="text-base font-semibold text-gray-900 mb-4">Notification Channels</h3>
          <div class="space-y-4">
            <label class="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
              <div class="flex items-center space-x-3">
                <div class="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                  </svg>
                </div>
                <div>
                  <div class="text-sm font-medium text-gray-900">Email Notifications</div>
                  <div class="text-xs text-gray-500">Receive notifications via email</div>
                </div>
              </div>
              <input
                type="checkbox"
                formControlName="emailNotifications"
                class="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
              >
            </label>

            <label class="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
              <div class="flex items-center space-x-3">
                <div class="flex-shrink-0 w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <svg class="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
                  </svg>
                </div>
                <div>
                  <div class="text-sm font-medium text-gray-900">Push Notifications</div>
                  <div class="text-xs text-gray-500">Receive push notifications in browser</div>
                </div>
              </div>
              <input
                type="checkbox"
                formControlName="pushNotifications"
                class="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
              >
            </label>

            <label class="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
              <div class="flex items-center space-x-3">
                <div class="flex-shrink-0 w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <svg class="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"/>
                  </svg>
                </div>
                <div>
                  <div class="text-sm font-medium text-gray-900">SMS Notifications</div>
                  <div class="text-xs text-gray-500">Receive text messages for important updates</div>
                </div>
              </div>
              <input
                type="checkbox"
                formControlName="smsNotifications"
                class="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
              >
            </label>
          </div>
        </div>

        <!-- Notification Types -->
        <div formGroupName="notificationTypes">
          <h3 class="text-base font-semibold text-gray-900 mb-4">Notification Types</h3>
          <div class="space-y-3">
            @for (type of notificationTypes; track type.key) {
              <label class="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                <div>
                  <div class="text-sm font-medium text-gray-900">{{ type.label }}</div>
                  <div class="text-xs text-gray-500">{{ type.description }}</div>
                </div>
                <input
                  type="checkbox"
                  [formControlName]="type.key"
                  class="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                >
              </label>
            }
          </div>
        </div>

        <!-- Quick Actions -->
        <div class="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div>
            <div class="text-sm font-medium text-gray-900">Quick Actions</div>
            <div class="text-xs text-gray-500 mt-1">Manage all notifications at once</div>
          </div>
          <div class="flex space-x-2">
            <button
              type="button"
              (click)="enableAll()"
              class="px-4 py-2 text-sm border border-gray-300 text-gray-700 rounded-lg hover:bg-white transition-colors"
            >
              Enable All
            </button>
            <button
              type="button"
              (click)="disableAll()"
              class="px-4 py-2 text-sm border border-gray-300 text-gray-700 rounded-lg hover:bg-white transition-colors"
            >
              Disable All
            </button>
          </div>
        </div>

        @if (error()) {
          <div class="p-4 bg-red-50 border border-red-200 rounded-lg">
            <p class="text-sm text-red-600">{{ error() }}</p>
          </div>
        }

        @if (success()) {
          <div class="p-4 bg-green-50 border border-green-200 rounded-lg">
            <p class="text-sm text-green-600">Notification settings saved successfully!</p>
          </div>
        }

        <div class="flex justify-end space-x-3 pt-4 border-t">
          <button
            type="button"
            (click)="onReset()"
            class="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Reset
          </button>
          <button
            type="submit"
            [disabled]="saving()"
            class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
          >
            @if (saving()) {
              <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              <span>Saving...</span>
            } @else {
              <span>Save Settings</span>
            }
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [`:host { display: block; }`]
})
export class NotificationSettingsComponent {
  private fb = inject(FormBuilder);

  settings = input<NotificationSettings | null>(null);
  saving = input<boolean>(false);
  error = signal<string | null>(null);
  success = signal(false);

  save = output<UpdateNotificationSettingsRequest>();

  notificationTypes = [
    { key: 'systemUpdates', label: 'System Updates', description: 'Important system announcements and updates' },
    { key: 'securityAlerts', label: 'Security Alerts', description: 'Security-related notifications and warnings' },
    { key: 'accountActivity', label: 'Account Activity', description: 'Login attempts and account changes' },
    { key: 'marketing', label: 'Marketing', description: 'Product updates and promotional content' },
    { key: 'newsletter', label: 'Newsletter', description: 'Weekly newsletter and digest emails' }
  ];

  form = this.fb.group({
    emailNotifications: [true],
    pushNotifications: [true],
    smsNotifications: [false],
    notificationTypes: this.fb.group({
      systemUpdates: [true],
      securityAlerts: [true],
      accountActivity: [true],
      marketing: [false],
      newsletter: [false]
    })
  });

  ngOnInit() {
    if (this.settings()) {
      this.form.patchValue(this.settings()!);
    }
  }

  enableAll() {
    this.form.patchValue({
      emailNotifications: true,
      pushNotifications: true,
      smsNotifications: true,
      notificationTypes: {
        systemUpdates: true,
        securityAlerts: true,
        accountActivity: true,
        marketing: true,
        newsletter: true
      }
    });
  }

  disableAll() {
    this.form.patchValue({
      emailNotifications: false,
      pushNotifications: false,
      smsNotifications: false,
      notificationTypes: {
        systemUpdates: false,
        securityAlerts: false,
        accountActivity: false,
        marketing: false,
        newsletter: false
      }
    });
  }

  onSubmit() {
    this.error.set(null);
    this.success.set(false);
    this.save.emit(this.form.value as UpdateNotificationSettingsRequest);
    
    setTimeout(() => {
      this.success.set(true);
      setTimeout(() => this.success.set(false), 3000);
    }, 500);
  }

  onReset() {
    if (this.settings()) {
      this.form.patchValue(this.settings()!);
    } else {
      this.form.reset({
        emailNotifications: true,
        pushNotifications: true,
        smsNotifications: false,
        notificationTypes: {
          systemUpdates: true,
          securityAlerts: true,
          accountActivity: true,
          marketing: false,
          newsletter: false
        }
      });
    }
    this.error.set(null);
    this.success.set(false);
  }
}