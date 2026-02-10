import { Injectable, inject } from '@angular/core';
import { ApiService } from '@core/services/api.service';
import {
  AccountSettings,
  UserProfile,
  UserPreferences,
  NotificationSettings,
  SecuritySettings,
  UpdateProfileRequest,
  UpdatePreferencesRequest,
  UpdateNotificationSettingsRequest,
  ChangePasswordRequest,
  AccountDeletionRequest,
  Session,
  LoginHistory
} from './models/account-settings.model';

@Injectable({ providedIn: 'root' })
export class AccountSettingsService {
  private api = inject(ApiService);
  private basePath = '/api/accountsettings';

  // Base CRUD operations
  getAll() {
    return this.api.get<AccountSettings[]>(this.basePath);
  }

  getById(id: string) {
    return this.api.get<AccountSettings>(`${this.basePath}/${id}`);
  }

  create(data: Partial<AccountSettings>) {
    return this.api.post<AccountSettings>(this.basePath, data);
  }

  update(id: string, data: Partial<AccountSettings>) {
    return this.api.put<AccountSettings>(`${this.basePath}/${id}`, data);
  }

  delete(id: string) {
    return this.api.delete<void>(`${this.basePath}/${id}`);
  }

  // Profile operations
  getProfile() {
    return this.api.get<UserProfile>(`${this.basePath}/profile`);
  }

  updateProfile(data: UpdateProfileRequest) {
    return this.api.put<UserProfile>(`${this.basePath}/profile`, data);
  }

  uploadAvatar(file: File) {
    const formData = new FormData();
    formData.append('avatar', file);
    return this.api.post<{ avatarUrl: string }>(`${this.basePath}/profile/avatar`, formData);
  }

  deleteAvatar() {
    return this.api.delete<void>(`${this.basePath}/profile/avatar`);
  }

  // Preferences operations
  getPreferences() {
    return this.api.get<UserPreferences>(`${this.basePath}/preferences`);
  }

  updatePreferences(data: UpdatePreferencesRequest) {
    return this.api.put<UserPreferences>(`${this.basePath}/preferences`, data);
  }

  // Notification settings operations
  getNotificationSettings() {
    return this.api.get<NotificationSettings>(`${this.basePath}/notifications`);
  }

  updateNotificationSettings(data: UpdateNotificationSettingsRequest) {
    return this.api.put<NotificationSettings>(`${this.basePath}/notifications`, data);
  }

  // Security operations
  getSecuritySettings() {
    return this.api.get<SecuritySettings>(`${this.basePath}/security`);
  }

  changePassword(data: ChangePasswordRequest) {
    return this.api.post<void>(`${this.basePath}/security/password`, data);
  }

  enableTwoFactor() {
    return this.api.post<{ qrCode: string; secret: string }>(`${this.basePath}/security/2fa/enable`, {});
  }

  verifyTwoFactor(code: string) {
    return this.api.post<void>(`${this.basePath}/security/2fa/verify`, { code });
  }

  disableTwoFactor(password: string) {
    return this.api.post<void>(`${this.basePath}/security/2fa/disable`, { password });
  }

  getActiveSessions() {
    return this.api.get<Session[]>(`${this.basePath}/security/sessions`);
  }

  terminateSession(sessionId: string) {
    return this.api.delete<void>(`${this.basePath}/security/sessions/${sessionId}`);
  }

  terminateAllSessions() {
    return this.api.delete<void>(`${this.basePath}/security/sessions`);
  }

  getLoginHistory() {
    return this.api.get<LoginHistory[]>(`${this.basePath}/security/login-history`);
  }

  // Account deletion
  requestAccountDeletion(data: AccountDeletionRequest) {
    return this.api.post<void>(`${this.basePath}/delete`, data);
  }
}