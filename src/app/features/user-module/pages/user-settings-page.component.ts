import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { UserModuleService } from '../user-module.service';
import { UserModule, UpdateUserSettingsDto, ChangePasswordDto } from '../models/user-module.model';
import { SettingsFormComponent } from '../components/settings-form.component';

@Component({
  selector: 'app-user-settings-page',
  standalone: true,
  imports: [CommonModule, RouterModule, SettingsFormComponent],
  template: `
    <div class="min-h-screen bg-gray-50">
      <!-- Header -->
      <div class="bg-white border-b border-gray-200">
        <div class="container mx-auto px-4 py-6">
          <div class="flex items-center justify-between">
            <div class="flex items-center space-x-4">
              <button
                (click)="navigateToProfile()"
                class="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <div>
                <h1 class="text-3xl font-bold text-gray-900">Settings</h1>
                <p class="mt-1 text-sm text-gray-500">Manage your preferences, notifications, and security</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Content -->
      <div class="container mx-auto px-4 py-8">
        @if (loading()) {
          <div class="flex items-center justify-center py-12">
            <div class="text-center">
              <svg class="animate-spin h-12 w-12 text-blue-600 mx-auto" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <p class="mt-4 text-gray-600">Loading settings...</p>
            </div>
          </div>
        } @else if (error()) {
          <div class="bg-red-50 border border-red-200 rounded-lg p-6">
            <div class="flex items-start">
              <svg class="w-6 h-6 text-red-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div class="ml-3">
                <h3 class="text-sm font-medium text-red-800">Error loading settings</h3>
                <p class="mt-1 text-sm text-red-700">{{ error() }}</p>
                <button
                  (click)="loadSettings()"
                  class="mt-3 text-sm font-medium text-red-600 hover:text-red-500"
                >
                  Try again
                </button>
              </div>
            </div>
          </div>
        } @else if (user()) {
          <div class="max-w-4xl mx-auto">
            <!-- Success Message -->
            @if (successMessage()) {
              <div class="mb-6 bg-green-50 border border-green-200 rounded-lg p-4">
                <div class="flex items-center">
                  <svg class="w-5 h-5 text-green-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                  </svg>
                  <p class="text-sm font-medium text-green-800">{{ successMessage() }}</p>
                </div>
              </div>
            }

            <!-- Settings Form -->
            <app-settings-form
              [user]="user()"
              [savingSettings]="savingSettings"
              [changingPassword]="changingPassword"
              (settingsSave)="updateSettings($event)"
              (passwordChange)="changePassword($event)"
              (twoFactorToggle)="toggleTwoFactor($event)"
            />

            <!-- Additional Info -->
            <div class="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
              <div class="flex items-start">
                <svg class="w-6 h-6 text-blue-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div class="ml-3">
                  <h3 class="text-sm font-medium text-blue-900">About Your Settings</h3>
                  <div class="mt-2 text-sm text-blue-800">
                    <ul class="list-disc list-inside space-y-1">
                      <li>Your preferences are saved automatically</li>
                      <li>Notification settings apply to all devices</li>
                      <li>Two-factor authentication adds extra security to your account</li>
                      <li>Theme changes take effect immediately</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        }
      </div>
    </div>
  `,
  styles: [``]
})
export class UserSettingsPageComponent implements OnInit {
  private service = inject(UserModuleService);
  private router = inject(Router);

  user = signal<UserModule | null>(null);
  loading = signal(false);
  savingSettings = signal(false);
  changingPassword = signal(false);
  error = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  async ngOnInit() {
    await this.loadSettings();
  }

  async loadSettings() {
    this.loading.set(true);
    this.error.set(null);
    try {
      const profile = await this.service.getCurrentUserProfile();
      this.user.set(profile);
    } catch (err: any) {
      this.error.set(err.message || 'Failed to load settings');
    } finally {
      this.loading.set(false);
    }
  }

  async updateSettings(data: UpdateUserSettingsDto) {
    if (!this.user()) return;

    this.savingSettings.set(true);
    this.error.set(null);
    this.successMessage.set(null);

    try {
      const updated = await this.service.updateSettings(this.user()!.id, data);
      this.user.set(updated);
      this.successMessage.set('Settings updated successfully');
      setTimeout(() => this.successMessage.set(null), 3000);
    } catch (err: any) {
      this.error.set(err.message || 'Failed to update settings');
    } finally {
      this.savingSettings.set(false);
    }
  }

  async changePassword(data: ChangePasswordDto) {
    if (!this.user()) return;

    this.changingPassword.set(true);
    this.error.set(null);
    this.successMessage.set(null);

    try {
      await this.service.changePassword(this.user()!.id, data);
      this.successMessage.set('Password changed successfully');
      setTimeout(() => this.successMessage.set(null), 3000);
    } catch (err: any) {
      this.error.set(err.message || 'Failed to change password');
    } finally {
      this.changingPassword.set(false);
    }
  }

  async toggleTwoFactor(enabled: boolean) {
    if (!this.user()) return;

    try {
      if (enabled) {
        const result = await this.service.enableTwoFactor(this.user()!.id);
        // In a real app, you'd show a modal with the QR code
        alert('Two-factor authentication enabled. QR Code: ' + result.qrCode);
      } else {
        // In a real app, you'd prompt for a verification code
        const code = prompt('Enter verification code to disable 2FA:');
        if (code) {
          await this.service.disableTwoFactor(this.user()!.id, code);
          this.successMessage.set('Two-factor authentication disabled');
          setTimeout(() => this.successMessage.set(null), 3000);
        }
      }
      await this.loadSettings();
    } catch (err: any) {
      this.error.set(err.message || 'Failed to toggle two-factor authentication');
    }
  }

  navigateToProfile() {
    this.router.navigate(['/user-module/profile']);
  }
}