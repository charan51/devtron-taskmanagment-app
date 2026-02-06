import { Component, Output, EventEmitter, signal, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { PasswordResetRequest, PasswordResetConfirm } from '../models/auth.model';

@Component({
  selector: 'app-password-reset-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="w-full max-w-md">
      <div class="bg-white shadow-lg rounded-lg px-8 pt-6 pb-8">
        @if (!resetToken()) {
          <!-- Request Reset Form -->
          <div class="mb-6 text-center">
            <h2 class="text-3xl font-bold text-gray-900">Reset Password</h2>
            <p class="mt-2 text-sm text-gray-600">
              Enter your email address and we'll send you a link to reset your password
            </p>
          </div>

          <form (ngSubmit)="onRequestReset()" #resetRequestForm="ngForm">
            <!-- Email Field -->
            <div class="mb-6">
              <label for="email" class="block text-sm font-medium text-gray-700 mb-2">
                Email Address <span class="text-red-500">*</span>
              </label>
              <input
                type="email"
                id="email"
                name="email"
                [(ngModel)]="resetRequest.email"
                required
                email
                #emailInput="ngModel"
                placeholder="you@example.com"
                class="w-full px-3 py-2 border rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                [class.border-gray-300]="!emailInput.invalid || !emailInput.touched"
                [class.border-red-500]="emailInput.invalid && emailInput.touched"
              />
              @if (emailInput.invalid && emailInput.touched) {
                <p class="mt-1 text-sm text-red-600">
                  @if (emailInput.errors?.['required']) {
                    Email is required
                  }
                  @if (emailInput.errors?.['email']) {
                    Please enter a valid email address
                  }
                </p>
              }
            </div>

            <!-- Success Message -->
            @if (successMessage()) {
              <div class="mb-4 p-3 bg-green-50 border border-green-200 rounded-md">
                <p class="text-sm text-green-600">{{ successMessage() }}</p>
              </div>
            }

            <!-- Error Message -->
            @if (errorMessage()) {
              <div class="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                <p class="text-sm text-red-600">{{ errorMessage() }}</p>
              </div>
            }

            <!-- Submit Button -->
            <button
              type="submit"
              [disabled]="resetRequestForm.invalid || loading()"
              class="w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              @if (loading()) {
                <span class="flex items-center justify-center">
                  <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Sending...
                </span>
              } @else {
                Send Reset Link
              }
            </button>
          </form>
        } @else {
          <!-- Confirm Reset Form -->
          <div class="mb-6 text-center">
            <h2 class="text-3xl font-bold text-gray-900">Create New Password</h2>
            <p class="mt-2 text-sm text-gray-600">
              Enter your new password below
            </p>
          </div>

          <form (ngSubmit)="onConfirmReset()" #resetConfirmForm="ngForm">
            <!-- New Password -->
            <div class="mb-4">
              <label for="newPassword" class="block text-sm font-medium text-gray-700 mb-2">
                New Password <span class="text-red-500">*</span>
              </label>
              <div class="relative">
                <input
                  [type]="showPassword() ? 'text' : 'password'"
                  id="newPassword"
                  name="newPassword"
                  [(ngModel)]="resetConfirm.newPassword"
                  required
                  minlength="8"
                  pattern="^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$"
                  #newPasswordInput="ngModel"
                  placeholder="Enter new password"
                  class="w-full px-3 py-2 border rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  [class.border-gray-300]="!newPasswordInput.invalid || !newPasswordInput.touched"
                  [class.border-red-500]="newPasswordInput.invalid && newPasswordInput.touched"
                />
                <button
                  type="button"
                  (click)="togglePasswordVisibility()"
                  class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  @if (showPassword()) {
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  } @else {
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  }
                </button>
              </div>
              @if (newPasswordInput.invalid && newPasswordInput.touched) {
                <p class="mt-1 text-sm text-red-600">
                  @if (newPasswordInput.errors?.['required']) {
                    Password is required
                  }
                  @if (newPasswordInput.errors?.['minlength']) {
                    Password must be at least 8 characters
                  }
                  @if (newPasswordInput.errors?.['pattern']) {
                    Password must contain uppercase, lowercase, number, and special character
                  }
                </p>
              }
            </div>

            <!-- Confirm Password -->
            <div class="mb-6">
              <label for="confirmPassword" class="block text-sm font-medium text-gray-700 mb-2">
                Confirm Password <span class="text-red-500">*</span>
              </label>
              <input
                [type]="showPassword() ? 'text' : 'password'"
                id="confirmPassword"
                name="confirmPassword"
                [(ngModel)]="resetConfirm.confirmPassword"
                required
                #confirmPasswordInput="ngModel"
                placeholder="Confirm new password"
                class="w-full px-3 py-2 border rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                [class.border-gray-300]="!passwordMismatch() || !confirmPasswordInput.touched"
                [class.border-red-500]="passwordMismatch() && confirmPasswordInput.touched"
              />
              @if (passwordMismatch() && confirmPasswordInput.touched) {
                <p class="mt-1 text-sm text-red-600">Passwords do not match</p>
              }
            </div>

            <!-- Error Message -->
            @if (errorMessage()) {
              <div class="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                <p class="text-sm text-red-600">{{ errorMessage() }}</p>
              </div>
            }

            <!-- Submit Button -->
            <button
              type="submit"
              [disabled]="resetConfirmForm.invalid || passwordMismatch() || loading()"
              class="w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              @if (loading()) {
                <span class="flex items-center justify-center">
                  <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Resetting...
                </span>
              } @else {
                Reset Password
              }
            </button>
          </form>
        }

        <!-- Back to Login Link -->
        <div class="mt-6 text-center">
          <a routerLink="/auth/login" class="text-sm text-blue-600 hover:text-blue-500">
            ← Back to login
          </a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class PasswordResetFormComponent {
  @Input() resetToken = signal<string | null>(null);
  @Output() submitResetRequest = new EventEmitter<PasswordResetRequest>();
  @Output() submitResetConfirm = new EventEmitter<PasswordResetConfirm>();

  resetRequest: PasswordResetRequest = {
    email: ''
  };

  resetConfirm: PasswordResetConfirm = {
    token: '',
    newPassword: '',
    confirmPassword: ''
  };

  showPassword = signal(false);
  loading = signal(false);
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);
  passwordMismatch = signal(false);

  togglePasswordVisibility(): void {
    this.showPassword.set(!this.showPassword());
  }

  onRequestReset(): void {
    if (this.loading()) return;
    
    this.errorMessage.set(null);
    this.successMessage.set(null);
    this.submitResetRequest.emit(this.resetRequest);
  }

  onConfirmReset(): void {
    if (this.loading()) return;
    
    // Check password match
    if (this.resetConfirm.newPassword !== this.resetConfirm.confirmPassword) {
      this.passwordMismatch.set(true);
      this.errorMessage.set('Passwords do not match');
      return;
    }

    this.passwordMismatch.set(false);
    this.errorMessage.set(null);
    
    this.resetConfirm.token = this.resetToken() || '';
    this.submitResetConfirm.emit(this.resetConfirm);
  }

  setLoading(loading: boolean): void {
    this.loading.set(loading);
  }

  setError(error: string | null): void {
    this.errorMessage.set(error);
  }

  setSuccess(message: string | null): void {
    this.successMessage.set(message);
  }
}