import { Component, inject, signal, computed, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AccountSettingsService } from '../account-settings.service';
import { ProfileFormComponent } from '../components/profile-form.component';
import { PreferencesPanelComponent } from '../components/preferences-panel.component';
import { NotificationSettingsComponent } from '../components/notification-settings.component';
import { SecuritySettingsComponent } from '../components/security-settings.component';
import { AccountDeletionDialogComponent } from '../components/account-deletion-dialog.component';
import {
  UserProfile,
  UserPreferences,
  NotificationSettings,
  SecuritySettings,
  Session,
  UpdateProfileRequest,
  UpdatePreferencesRequest,
  UpdateNotificationSettingsRequest,
  ChangePasswordRequest,
  AccountDeletionRequest
} from '../models/account-settings.model';

type TabType = 'profile' | 'preferences' | 'notifications' | 'security' | 'danger';

@Component({
  selector: 'app-account-settings-page',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ProfileFormComponent,
    PreferencesPanelComponent,
    NotificationSettingsComponent,
    SecuritySettingsComponent,
    AccountDeletionDialogComponent
  ],
  template: `
    <div class="min-h-screen bg-gray-50">
      <!-- Header -->
      <div class="bg-white border-b">
        <div class="container mx-auto px-4 py-6">
          <div class="flex items-center justify-between">
            <div>
              <h1 class="text-2xl font-bold text-gray-900">Account Settings</h1>
              <p class="mt-1 text-sm text-gray-500">Manage your account settings and preferences</p>
            </div>
            @if (profile()) {
              <div class="flex items-center space-x-3">
                @if (profile()!.avatar) {
                  <img [src]="profile()!.avatar" alt="Profile" class="w-10 h-10 rounded-full object-cover">
                } @else {
                  <div class="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold">
                    {{ getInitials() }}
                  </div>
                }
                <div>
                  <div class="text-sm font-medium text-gray-900">{{ profile()!.firstName }} {{ profile()!.lastName }}</div>
                  <div class="text-xs text-gray-500">{{ profile()!.email }}</div>
                </div>
              </div>
            }
          </div>
        </div>
      </div>

      <div class="container mx-auto px-4 py-8">
        <div class="flex flex-col lg:flex-row gap-6">
          <!-- Sidebar Navigation -->
          <div class="lg:w-64 flex-shrink-0">
            <nav class="bg-white rounded-lg shadow-sm p-2 space-y-1">
              @for (tab of tabs; track tab.id) {
                <button
                  type="button"
                  (click)="activeTab.set(tab.id)"
                  class="w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors text-left"
                  [class.bg-blue-50]="activeTab() === tab.id"
                  [class.text-blue-600]="activeTab() === tab.id"
                  [class.font-medium]="activeTab() === tab.id"
                  [class.text-gray-700]="activeTab() !== tab.id"
                  [class.hover:bg-gray-50]="activeTab() !== tab.id"
                >
                  <span class="text-xl">{{ tab.icon }}</span>
                  <span class="text-sm">{{ tab.label }}</span>
                </button>
              }
            </nav>
          </div>

          <!-- Main Content -->
          <div class="flex-1">
            @if (loading()) {
              <div class="bg-white rounded-lg shadow-sm p-12 flex items-center justify-center">
                <div class="text-center">
                  <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                  <p class="mt-4 text-sm text-gray-500">Loading settings...</p>
                </div>
              </div>
            } @else if (error()) {
              <div class="bg-white rounded-lg shadow-sm p-12">
                <div class="text-center">
                  <div class="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto">
                    <svg class="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                  </div>
                  <h3 class="mt-4 text-lg font-medium text-gray-900">Error Loading Settings</h3>
                  <p class="mt-2 text-sm text-gray-500">{{ error() }}</p>
                  <button
                    type="button"
                    (click)="loadData()"
                    class="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Try Again
                  </button>
                </div>
              </div>
            } @else {
              @switch (activeTab()) {
                @case ('profile') {
                  <app-profile-form
                    [profile]="profile()"
                    [saving]="savingProfile()"
                    (save)="onSaveProfile($event)"
                    (avatarUpload)="onAvatarUpload($event)"
                    (avatarRemove)="onAvatarRemove()"
                  />
                }
                @case ('preferences') {
                  <app-preferences-panel
                    [preferences]="preferences()"
                    [saving]="savingPreferences()"
                    (save)="onSavePreferences($event)"
                  />
                }
                @case ('notifications') {
                  <app-notification-settings
                    [settings]="notificationSettings()"
                    [saving]="savingNotifications()"
                    (save)="onSaveNotifications($event)"
                  />
                }
                @case ('security') {
                  <app-security-settings
                    [security]="securitySettings()"
                    [sessions]="sessions()"
                    [changingPassword]="changingPassword()"
                    (changePassword)="onChangePassword($event)"
                    (enable2FA)="onEnable2FA()"
                    (disable2FA)="onDisable2FA()"
                    (terminateSession)="onTerminateSession($event)"
                    (terminateAllSessions)="onTerminateAllSessions()"
                  />
                }
                @case ('danger') {
                  <div class="bg-white rounded-lg shadow-sm p-6">
                    <div class="mb-6">
                      <h2 class="text-xl font-semibold text-red-600">Danger Zone</h2>
                      <p class="mt-1 text-sm text-gray-500">Irreversible and destructive actions</p>
                    </div>

                    <div class="border-2 border-red-200 rounded-lg p-6">
                      <div class="flex items-start justify-between">
                        <div class="flex-1">
                          <h3 class="text-base font-semibold text-gray-900">Delete Account</h3>
                          <p class="mt-2 text-sm text-gray-600">
                            Once you delete your account, there is no going back. Please be certain.
                            All your data will be permanently deleted and cannot be recovered.
                          </p>
                        </div>
                        <button
                          type="button"
                          (click)="deletionDialog.open()"
                          class="ml-4 px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors whitespace-nowrap"
                        >
                          Delete Account
                        </button>
                      </div>
                    </div>
                  </div>
                }
              }
            }
          </div>
        </div>
      </div>
    </div>

    <!-- Account Deletion Dialog -->
    <app-account-deletion-dialog
      #deletionDialog
      (delete)="onDeleteAccount($event)"
    />
  `,
  styles: [`:host { display: block; }`]
})
export class AccountSettingsPageComponent implements OnInit {
  private service = inject(AccountSettingsService);

  @ViewChild('deletionDialog') deletionDialog!: AccountDeletionDialogComponent;

  activeTab = signal<TabType>('profile');
  loading = signal(false);
  error = signal<string | null>(null);

  profile = signal<UserProfile | null>(null);
  preferences = signal<UserPreferences | null>(null);
  notificationSettings = signal<NotificationSettings | null>(null);
  securitySettings = signal<SecuritySettings | null>(null);
  sessions = signal<Session[]>([]);

  savingProfile = signal(false);
  savingPreferences = signal(false);
  savingNotifications = signal(false);
  changingPassword = signal(false);

  tabs = [
    { id: 'profile' as TabType, label: 'Profile', icon: '👤' },
    { id: 'preferences' as TabType, label: 'Preferences', icon: '⚙️' },
    { id: 'notifications' as TabType, label: 'Notifications', icon: '🔔' },
    { id: 'security' as TabType, label: 'Security', icon: '🔒' },
    { id: 'danger' as TabType, label: 'Danger Zone', icon: '⚠️' }
  ];

  async ngOnInit() {
    await this.loadData();
  }

  async loadData() {
    this.loading.set(true);
    this.error.set(null);

    try {
      const [profile, preferences, notifications, security, sessions] = await Promise.all([
        this.service.getProfile(),
        this.service.getPreferences(),
        this.service.getNotificationSettings(),
        this.service.getSecuritySettings(),
        this.service.getActiveSessions()
      ]);

      this.profile.set(profile);
      this.preferences.set(preferences);
      this.notificationSettings.set(notifications);
      this.securitySettings.set(security);
      this.sessions.set(sessions);
    } catch (err: any) {
      this.error.set(err.message || 'Failed to load settings');
    } finally {
      this.loading.set(false);
    }
  }

  getInitials(): string {
    const p = this.profile();
    if (!p) return '?';
    return `${p.firstName[0]}${p.lastName[0]}`.toUpperCase();
  }

  async onSaveProfile(data: UpdateProfileRequest) {
    this.savingProfile.set(true);
    try {
      const updated = await this.service.updateProfile(data);
      this.profile.set(updated);
    } catch (err: any) {
      console.error('Failed to update profile:', err);
    } finally {
      this.savingProfile.set(false);
    }
  }

  async onAvatarUpload(file: File) {
    try {
      const result = await this.service.uploadAvatar(file);
      const current = this.profile();
      if (current) {
        this.profile.set({ ...current, avatar: result.avatarUrl });
      }
    } catch (err: any) {
      console.error('Failed to upload avatar:', err);
    }
  }

  async onAvatarRemove() {
    try {
      await this.service.deleteAvatar();
      const current = this.profile();
      if (current) {
        this.profile.set({ ...current, avatar: undefined });
      }
    } catch (err: any) {
      console.error('Failed to remove avatar:', err);
    }
  }

  async onSavePreferences(data: UpdatePreferencesRequest) {
    this.savingPreferences.set(true);
    try {
      const updated = await this.service.updatePreferences(data);
      this.preferences.set(updated);
    } catch (err: any) {
      console.error('Failed to update preferences:', err);
    } finally {
      this.savingPreferences.set(false);
    }
  }

  async onSaveNotifications(data: UpdateNotificationSettingsRequest) {
    this.savingNotifications.set(true);
    try {
      const updated = await this.service.updateNotificationSettings(data);
      this.notificationSettings.set(updated);
    } catch (err: any) {
      console.error('Failed to update notification settings:', err);
    } finally {
      this.savingNotifications.set(false);
    }
  }

  async onChangePassword(data: ChangePasswordRequest) {
    this.changingPassword.set(true);
    try {
      await this.service.changePassword(data);
    } catch (err: any) {
      console.error('Failed to change password:', err);
    } finally {
      this.changingPassword.set(false);
    }
  }

  async onEnable2FA() {
    try {
      const result = await this.service.enableTwoFactor();
      // In a real app, show QR code modal for user to scan
      console.log('2FA QR Code:', result.qrCode);
      // After user verifies, update security settings
      const security = this.securitySettings();
      if (security) {
        this.securitySettings.set({ ...security, twoFactorEnabled: true });
      }
    } catch (err: any) {
      console.error('Failed to enable 2FA:', err);
    }
  }

  async onDisable2FA() {
    try {
      // In a real app, prompt for password
      await this.service.disableTwoFactor('password');
      const security = this.securitySettings();
      if (security) {
        this.securitySettings.set({ ...security, twoFactorEnabled: false });
      }
    } catch (err: any) {
      console.error('Failed to disable 2FA:', err);
    }
  }

  async onTerminateSession(sessionId: string) {
    try {
      await this.service.terminateSession(sessionId);
      this.sessions.set(this.sessions().filter(s => s.id !== sessionId));
    } catch (err: any) {
      console.error('Failed to terminate session:', err);
    }
  }

  async onTerminateAllSessions() {
    try {
      await this.service.terminateAllSessions();
      // Keep only current session
      this.sessions.set(this.sessions().filter(s => s.current));
    } catch (err: any) {
      console.error('Failed to terminate all sessions:', err);
    }
  }

  async onDeleteAccount(data: AccountDeletionRequest) {
    try {
      await this.service.requestAccountDeletion(data);
      // In a real app, redirect to goodbye page or logout
      alert('Account deletion requested. You will be logged out.');
    } catch (err: any) {
      console.error('Failed to delete account:', err);
    }
  }
}