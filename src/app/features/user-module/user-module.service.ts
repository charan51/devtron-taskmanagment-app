import { Injectable, inject } from '@angular/core';
import { ApiService } from '@core/services/api.service';
import {
  UserModule,
  CreateUserModuleDto,
  UpdateUserProfileDto,
  UpdateUserSettingsDto,
  ChangePasswordDto,
  AccountDeletionRequest
} from './models/user-module.model';

@Injectable({ providedIn: 'root' })
export class UserModuleService {
  private api = inject(ApiService);
  private basePath = '/api/usermodule';

  /**
   * Get all user modules
   */
  getAll() {
    return this.api.get<UserModule[]>(this.basePath);
  }

  /**
   * Get user module by ID
   */
  getById(id: string) {
    return this.api.get<UserModule>(`${this.basePath}/${id}`);
  }

  /**
   * Get current user's profile
   */
  getCurrentUserProfile() {
    return this.api.get<UserModule>(`${this.basePath}/me`);
  }

  /**
   * Create new user module
   */
  create(data: CreateUserModuleDto) {
    return this.api.post<UserModule>(this.basePath, data);
  }

  /**
   * Update user module
   */
  update(id: string, data: Partial<UserModule>) {
    return this.api.put<UserModule>(`${this.basePath}/${id}`, data);
  }

  /**
   * Update user profile information
   */
  updateProfile(id: string, data: UpdateUserProfileDto) {
    return this.api.put<UserModule>(`${this.basePath}/${id}`, data);
  }

  /**
   * Update user settings
   */
  updateSettings(id: string, data: UpdateUserSettingsDto) {
    return this.api.put<UserModule>(`${this.basePath}/${id}`, data);
  }

  /**
   * Upload user avatar
   */
  uploadAvatar(id: string, file: File) {
    const formData = new FormData();
    formData.append('avatar', file);
    return this.api.post<{ avatarUrl: string }>(`${this.basePath}/${id}/avatar`, formData);
  }

  /**
   * Change user password
   */
  changePassword(id: string, data: ChangePasswordDto) {
    return this.api.post<{ success: boolean }>(`${this.basePath}/${id}/change-password`, data);
  }

  /**
   * Delete user account
   */
  delete(id: string) {
    return this.api.delete<void>(`${this.basePath}/${id}`);
  }

  /**
   * Request account deletion with reason
   */
  requestAccountDeletion(id: string, data: AccountDeletionRequest) {
    return this.api.post<{ success: boolean }>(`${this.basePath}/${id}/delete-account`, data);
  }

  /**
   * Enable two-factor authentication
   */
  enableTwoFactor(id: string) {
    return this.api.post<{ qrCode: string; secret: string }>(`${this.basePath}/${id}/enable-2fa`, {});
  }

  /**
   * Disable two-factor authentication
   */
  disableTwoFactor(id: string, code: string) {
    return this.api.post<{ success: boolean }>(`${this.basePath}/${id}/disable-2fa`, { code });
  }
}