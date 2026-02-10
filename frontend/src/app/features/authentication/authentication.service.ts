import { Injectable, inject } from '@angular/core';
import { ApiService } from '@core/services/api.service';
import {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  PasswordResetRequest,
  PasswordResetResponse,
  PasswordResetConfirmRequest,
  EmailVerificationRequest,
  EmailVerificationResponse,
  ResendVerificationRequest,
  OAuthLoginRequest,
  OAuthProvider,
  User,
} from './models/authentication.model';

@Injectable({ providedIn: 'root' })
export class AuthenticationService {
  private api = inject(ApiService);
  private basePath = '/api/authentication';

  // Standard CRUD operations
  getAll() {
    return this.api.get<User[]>(this.basePath);
  }

  getById(id: string) {
    return this.api.get<User>(`${this.basePath}/${id}`);
  }

  create(data: RegisterRequest) {
    return this.api.post<RegisterResponse>(this.basePath, data);
  }

  update(id: string, data: Partial<User>) {
    return this.api.put<User>(`${this.basePath}/${id}`, data);
  }

  delete(id: string) {
    return this.api.delete<void>(`${this.basePath}/${id}`);
  }

  // Authentication specific operations
  login(credentials: LoginRequest) {
    return this.api.post<LoginResponse>(`${this.basePath}/login`, credentials);
  }

  register(data: RegisterRequest) {
    return this.api.post<RegisterResponse>(`${this.basePath}/register`, data);
  }

  logout() {
    return this.api.post<void>(`${this.basePath}/logout`, {});
  }

  refreshToken(refreshToken: string) {
    return this.api.post<LoginResponse>(`${this.basePath}/refresh`, { refreshToken });
  }

  // Password reset operations
  requestPasswordReset(data: PasswordResetRequest) {
    return this.api.post<PasswordResetResponse>(`${this.basePath}/password-reset/request`, data);
  }

  confirmPasswordReset(data: PasswordResetConfirmRequest) {
    return this.api.post<{ message: string }>(`${this.basePath}/password-reset/confirm`, data);
  }

  validateResetToken(token: string) {
    return this.api.get<{ valid: boolean }>(`${this.basePath}/password-reset/validate/${token}`);
  }

  // Email verification operations
  verifyEmail(data: EmailVerificationRequest) {
    return this.api.post<EmailVerificationResponse>(`${this.basePath}/verify-email`, data);
  }

  resendVerificationEmail(data: ResendVerificationRequest) {
    return this.api.post<{ message: string }>(`${this.basePath}/resend-verification`, data);
  }

  // OAuth operations
  getOAuthProviders() {
    return this.api.get<OAuthProvider[]>(`${this.basePath}/oauth/providers`);
  }

  initiateOAuthLogin(provider: string, redirectUri: string) {
    return this.api.get<{ authUrl: string }>(`${this.basePath}/oauth/${provider}/authorize?redirectUri=${encodeURIComponent(redirectUri)}`);
  }

  completeOAuthLogin(data: OAuthLoginRequest) {
    return this.api.post<LoginResponse>(`${this.basePath}/oauth/callback`, data);
  }

  // Session management
  getCurrentUser() {
    return this.api.get<User>(`${this.basePath}/me`);
  }

  validateSession() {
    return this.api.get<{ valid: boolean }>(`${this.basePath}/validate-session`);
  }

  changePassword(currentPassword: string, newPassword: string) {
    return this.api.post<{ message: string }>(`${this.basePath}/change-password`, {
      currentPassword,
      newPassword,
    });
  }
}