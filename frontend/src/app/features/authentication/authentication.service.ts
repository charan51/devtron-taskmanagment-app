import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '@core/services/api.service';
import {
  User,
  LoginRequest,
  LoginResponse,
  RegistrationRequest,
  RegistrationResponse,
  PasswordResetRequest,
  PasswordResetConfirm,
  EmailVerificationRequest,
  EmailVerificationResponse,
  OAuthProvider,
  OAuthLoginRequest,
  AuthState,
} from './models/authentication.model';

@Injectable({ providedIn: 'root' })
export class AuthenticationService {
  private api = inject(ApiService);
  private router = inject(Router);
  private basePath = '/api/authentication';

  // Auth state management
  private authState = signal<AuthState>({
    isAuthenticated: false,
    user: null,
    loading: false,
    error: null,
  });

  readonly state = this.authState.asReadonly();

  constructor() {
    this.initializeAuth();
  }

  private initializeAuth() {
    const token = this.getStoredToken();
    if (token) {
      this.validateToken(token);
    }
  }

  // Authentication endpoints
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    this.setLoading(true);
    try {
      const response = await this.api.post<LoginResponse>(
        `${this.basePath}/login`,
        credentials
      );
      this.handleLoginSuccess(response, credentials.rememberMe);
      return response;
    } catch (error: any) {
      this.handleAuthError(error);
      throw error;
    } finally {
      this.setLoading(false);
    }
  }

  async register(data: RegistrationRequest): Promise<RegistrationResponse> {
    this.setLoading(true);
    try {
      const response = await this.api.post<RegistrationResponse>(
        `${this.basePath}/register`,
        data
      );
      return response;
    } catch (error: any) {
      this.handleAuthError(error);
      throw error;
    } finally {
      this.setLoading(false);
    }
  }

  async logout(): Promise<void> {
    try {
      await this.api.post(`${this.basePath}/logout`, {});
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      this.clearAuth();
      this.router.navigate(['/auth/login']);
    }
  }

  async requestPasswordReset(data: PasswordResetRequest): Promise<{ message: string }> {
    this.setLoading(true);
    try {
      const response = await this.api.post<{ message: string }>(
        `${this.basePath}/password-reset/request`,
        data
      );
      return response;
    } catch (error: any) {
      this.handleAuthError(error);
      throw error;
    } finally {
      this.setLoading(false);
    }
  }

  async confirmPasswordReset(data: PasswordResetConfirm): Promise<{ message: string }> {
    this.setLoading(true);
    try {
      const response = await this.api.post<{ message: string }>(
        `${this.basePath}/password-reset/confirm`,
        data
      );
      return response;
    } catch (error: any) {
      this.handleAuthError(error);
      throw error;
    } finally {
      this.setLoading(false);
    }
  }

  async verifyEmail(data: EmailVerificationRequest): Promise<EmailVerificationResponse> {
    this.setLoading(true);
    try {
      const response = await this.api.post<EmailVerificationResponse>(
        `${this.basePath}/verify-email`,
        data
      );
      if (response.user) {
        this.updateUser(response.user);
      }
      return response;
    } catch (error: any) {
      this.handleAuthError(error);
      throw error;
    } finally {
      this.setLoading(false);
    }
  }

  async resendVerificationEmail(email: string): Promise<{ message: string }> {
    this.setLoading(true);
    try {
      const response = await this.api.post<{ message: string }>(
        `${this.basePath}/verify-email/resend`,
        { email }
      );
      return response;
    } catch (error: any) {
      this.handleAuthError(error);
      throw error;
    } finally {
      this.setLoading(false);
    }
  }

  // OAuth endpoints
  async getOAuthProviders(): Promise<OAuthProvider[]> {
    try {
      const response = await this.api.get<OAuthProvider[]>(
        `${this.basePath}/oauth/providers`
      );
      return response;
    } catch (error) {
      console.error('Failed to fetch OAuth providers:', error);
      return [];
    }
  }

  async initiateOAuthLogin(provider: string): Promise<{ authUrl: string }> {
    const response = await this.api.get<{ authUrl: string }>(
      `${this.basePath}/oauth/${provider}/authorize`
    );
    return response;
  }

  async handleOAuthCallback(data: OAuthLoginRequest): Promise<LoginResponse> {
    this.setLoading(true);
    try {
      const response = await this.api.post<LoginResponse>(
        `${this.basePath}/oauth/callback`,
        data
      );
      this.handleLoginSuccess(response, true);
      return response;
    } catch (error: any) {
      this.handleAuthError(error);
      throw error;
    } finally {
      this.setLoading(false);
    }
  }

  // Token management
  async refreshToken(): Promise<LoginResponse> {
    const refreshToken = this.getStoredRefreshToken();
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await this.api.post<LoginResponse>(
      `${this.basePath}/refresh`,
      { refreshToken }
    );
    this.handleLoginSuccess(response, true);
    return response;
  }

  private async validateToken(token: string): Promise<void> {
    try {
      const user = await this.api.get<User>(`${this.basePath}/me`);
      this.authState.update(state => ({
        ...state,
        isAuthenticated: true,
        user,
      }));
    } catch (error) {
      this.clearAuth();
    }
  }

  // CRUD operations (for admin/management purposes)
  getAll() {
    return this.api.get<User[]>(this.basePath);
  }

  getById(id: string) {
    return this.api.get<User>(`${this.basePath}/${id}`);
  }

  create(data: any) {
    return this.api.post<User>(this.basePath, data);
  }

  update(id: string, data: any) {
    return this.api.put<User>(`${this.basePath}/${id}`, data);
  }

  delete(id: string) {
    return this.api.delete(`${this.basePath}/${id}`);
  }

  // State management helpers
  private handleLoginSuccess(response: LoginResponse, rememberMe?: boolean) {
    this.storeTokens(response.accessToken, response.refreshToken, rememberMe);
    this.authState.update(state => ({
      ...state,
      isAuthenticated: true,
      user: response.user,
      error: null,
    }));
  }

  private handleAuthError(error: any) {
    this.authState.update(state => ({
      ...state,
      error: {
        code: error.code || 'AUTH_ERROR',
        message: error.message || 'An authentication error occurred',
        field: error.field,
      },
    }));
  }

  private setLoading(loading: boolean) {
    this.authState.update(state => ({ ...state, loading }));
  }

  private updateUser(user: User) {
    this.authState.update(state => ({ ...state, user }));
  }

  private clearAuth() {
    this.removeStoredTokens();
    this.authState.set({
      isAuthenticated: false,
      user: null,
      loading: false,
      error: null,
    });
  }

  // Token storage
  private storeTokens(accessToken: string, refreshToken: string, rememberMe?: boolean) {
    const storage = rememberMe ? localStorage : sessionStorage;
    storage.setItem('accessToken', accessToken);
    storage.setItem('refreshToken', refreshToken);
  }

  private getStoredToken(): string | null {
    return localStorage.getItem('accessToken') || sessionStorage.getItem('accessToken');
  }

  private getStoredRefreshToken(): string | null {
    return localStorage.getItem('refreshToken') || sessionStorage.getItem('refreshToken');
  }

  private removeStoredTokens() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    sessionStorage.removeItem('accessToken');
    sessionStorage.removeItem('refreshToken');
  }

  // Public getters
  isAuthenticated(): boolean {
    return this.authState().isAuthenticated;
  }

  getCurrentUser(): User | null {
    return this.authState().user;
  }

  getAccessToken(): string | null {
    return this.getStoredToken();
  }
}