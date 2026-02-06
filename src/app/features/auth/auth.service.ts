import { Injectable, inject } from '@angular/core';
import { ApiService } from '@core/services/api.service';
import {
  AuthModule,
  LoginRequest,
  LoginResponse,
  RegistrationRequest,
  PasswordResetRequest,
  PasswordResetConfirm,
  User
} from './models/auth.model';

@Injectable({ providedIn: 'root' })
export class AuthModuleService {
  private api = inject(ApiService);
  private basePath = '/api/authmodule';

  // Standard CRUD operations
  getAll() {
    return this.api.get<AuthModule[]>(this.basePath);
  }

  getById(id: string) {
    return this.api.get<AuthModule>(`${this.basePath}/${id}`);
  }

  create(data: Partial<AuthModule>) {
    return this.api.post<AuthModule>(this.basePath, data);
  }

  update(id: string, data: Partial<AuthModule>) {
    return this.api.put<AuthModule>(`${this.basePath}/${id}`, data);
  }

  delete(id: string) {
    return this.api.delete<void>(`${this.basePath}/${id}`);
  }

  // Authentication specific operations
  login(credentials: LoginRequest) {
    return this.api.post<LoginResponse>(`${this.basePath}/login`, credentials);
  }

  register(data: RegistrationRequest) {
    return this.api.post<User>(`${this.basePath}/register`, data);
  }

  requestPasswordReset(data: PasswordResetRequest) {
    return this.api.post<{ message: string }>(`${this.basePath}/password-reset`, data);
  }

  confirmPasswordReset(data: PasswordResetConfirm) {
    return this.api.post<{ message: string }>(`${this.basePath}/password-reset/confirm`, data);
  }

  logout() {
    return this.api.post<void>(`${this.basePath}/logout`, {});
  }

  getCurrentUser() {
    return this.api.get<User>(`${this.basePath}/me`);
  }

  validateSsn(ssn: string) {
    return this.api.post<{ isValid: boolean; message?: string }>(`${this.basePath}/validate-ssn`, { ssn });
  }
}