export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  ssn: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: User;
  token: string;
  refreshToken: string;
}

export interface RegistrationRequest {
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
  ssn: string;
}

export interface PasswordResetRequest {
  email: string;
}

export interface PasswordResetConfirm {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

export interface AuthModule {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  ssn: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SsnValidation {
  isValid: boolean;
  formatted: string;
  error?: string;
}