import { Component, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EmailPreferences } from '../models/notification.model';

@Component({
  selector: 'app-email-preferences',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="bg-white rounded-lg shadow-sm border border-gray-200">
      <div class="p-6">
        <h3 class="text-lg font-semibold text-gray-900 mb-2">
          Email Preferences
        </h3>
        <p class="text-sm text-gray-600 mb-6">
          Choose which email notifications you'd like to receive.
        </p>

        @if (loading()) {
          <div class="flex items-center justify-center py-8">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        } @else if (preferences()) {
          <form (ngSubmit)="handleSubmit()" class="space-y-6">
            <!-- Application Updates -->
            <div class="flex items-start">
              <div class="flex items-center h-5">
                <input
                  id="applicationUpdates"
                  name="applicationUpdates"
                  type="checkbox"
                  [(ngModel)]="formData.applicationUpdates"
                  class="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
              </div>
              <div class="ml-3">
                <label for="applicationUpdates" class="font-medium text-gray-900">
                  Application Updates
                </label>
                <p class="text-sm text-gray-600">
                  Receive notifications when your application status changes
                </p>
              </div>
            </div>

            <!-- Interview Reminders -->
            <div class="flex items-start">
              <div class="flex items-center h-5">
                <input
                  id="interviewReminders"
                  name="interviewReminders"
                  type="checkbox"
                  [(ngModel)]="formData.interviewReminders"
                  class="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
              </div>
              <div class="ml-3">
                <label for="interviewReminders" class="font-medium text-gray-900">
                  Interview Reminders
                </label>
                <p class="text-sm text-gray-600">
                  Get reminders before scheduled interviews
                </p>
              </div>
            </div>

            <!-- Offer Notifications -->
            <div class="flex items-start">
              <div class="flex items-center h-5">
                <input
                  id="offerNotifications"
                  name="offerNotifications"
                  type="checkbox"
                  [(ngModel)]="formData.offerNotifications"
                  class="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
              </div>
              <div class="ml-3">
                <label for="offerNotifications" class="font-medium text-gray-900">
                  Offer Notifications
                </label>
                <p class="text-sm text-gray-600">
                  Be notified when you receive job offers
                </p>
              </div>
            </div>

            <!-- System Announcements -->
            <div class="flex items-start">
              <div class="flex items-center h-5">
                <input
                  id="systemAnnouncements"
                  name="systemAnnouncements"
                  type="checkbox"
                  [(ngModel)]="formData.systemAnnouncements"
                  class="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
              </div>
              <div class="ml-3">
                <label for="systemAnnouncements" class="font-medium text-gray-900">
                  System Announcements
                </label>
                <p class="text-sm text-gray-600">
                  Important updates and announcements from the platform
                </p>
              </div>
            </div>

            <!-- Weekly Digest -->
            <div class="flex items-start">
              <div class="flex items-center h-5">
                <input
                  id="weeklyDigest"
                  name="weeklyDigest"
                  type="checkbox"
                  [(ngModel)]="formData.weeklyDigest"
                  class="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
              </div>
              <div class="ml-3">
                <label for="weeklyDigest" class="font-medium text-gray-900">
                  Weekly Digest
                </label>
                <p class="text-sm text-gray-600">
                  Receive a weekly summary of your activity and updates
                </p>
              </div>
            </div>

            <!-- Instant Notifications -->
            <div class="flex items-start">
              <div class="flex items-center h-5">
                <input
                  id="instantNotifications"
                  name="instantNotifications"
                  type="checkbox"
                  [(ngModel)]="formData.instantNotifications"
                  class="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
              </div>
              <div class="ml-3">
                <label for="instantNotifications" class="font-medium text-gray-900">
                  Instant Notifications
                </label>
                <p class="text-sm text-gray-600">
                  Receive emails immediately when events occur
                </p>
              </div>
            </div>

            <!-- Actions -->
            <div class="flex items-center justify-between pt-4 border-t border-gray-200">
              <p class="text-xs text-gray-500">
                Last updated: {{ formatDate(preferences()!.updatedAt) }}
              </p>
              <div class="flex items-center gap-3">
                <button
                  type="button"
                  (click)="resetForm()"
                  class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  Reset
                </button>
                <button
                  type="submit"
                  [disabled]="saving()"
                  class="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  @if (saving()) {
                    <span class="flex items-center gap-2">
                      <svg class="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Saving...
                    </span>
                  } @else {
                    Save Preferences
                  }
                </button>
              </div>
            </div>
          </form>
        } @else {
          <div class="text-center py-8">
            <p class="text-gray-600">Failed to load preferences</p>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class EmailPreferencesComponent {
  preferences = input<EmailPreferences | null>(null);
  loading = input(false);
  saving = signal(false);
  
  save = output<EmailPreferences>();

  formData = {
    applicationUpdates: false,
    interviewReminders: false,
    offerNotifications: false,
    systemAnnouncements: false,
    weeklyDigest: false,
    instantNotifications: false
  };

  ngOnInit() {
    this.resetForm();
  }

  ngOnChanges() {
    if (this.preferences()) {
      this.resetForm();
    }
  }

  resetForm() {
    const prefs = this.preferences();
    if (prefs) {
      this.formData = {
        applicationUpdates: prefs.applicationUpdates,
        interviewReminders: prefs.interviewReminders,
        offerNotifications: prefs.offerNotifications,
        systemAnnouncements: prefs.systemAnnouncements,
        weeklyDigest: prefs.weeklyDigest,
        instantNotifications: prefs.instantNotifications
      };
    }
  }

  handleSubmit() {
    this.saving.set(true);
    this.save.emit({
      ...this.preferences()!,
      ...this.formData,
      updatedAt: new Date()
    });
    // Reset saving state after a delay (parent component should handle this)
    setTimeout(() => this.saving.set(false), 1000);
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}