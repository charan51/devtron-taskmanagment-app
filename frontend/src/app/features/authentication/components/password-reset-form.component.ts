import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { AuthenticationService } from '../authentication.service';
import { PasswordResetRequest, PasswordResetConfirm } from '../models/authentication.model';

@Component({
  selector: 'app-password-reset-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="w-full max-w-md">
      <div class="bg-white rounded-lg shadow-lg p-8">
        @if (!hasToken()) {
          <!-- Request Reset -->
          <div class="text-center mb-8">
            <div class="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
              <svg class="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"/>
              </svg>
            </div>
            <h2 class="text-3xl font-bold text-gray-900">Reset Password</h2>
            <p class="text-gray-600 mt-2">Enter your email to receive reset instructions</p>
          </div>

          @if (successMessage()) {
            <div class="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
              <div class="flex items-center">
                <svg class="w-5 h-5 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
                </svg>
                <p class="text-sm text-green-800">{{ successMessage() }}</p>
              </div>
            </div>
          }

          @if (errorMessage()) {
            <div class="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div class="flex items-center">
                <svg class="w-5 h-5 text-red-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/>
                </svg>
                <p class="text-sm text-red-800">{{ errorMessage() }}</p>
              </div>
            </div>
          }

          <form [formGroup]="requestForm" (ngSubmit)="onRequestReset()" class="space-y-6">
            <div>
              <label for="email" class="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                formControlName="email"
                class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                [class.border-red-500]="requestForm.get('email')?.invalid && requestForm.get('email')?.touched"
                placeholder="you@example.com"
              />
              @if (requestForm.get('email')?.invalid && requestForm.get('email')?.touched) {
                <p class="mt-1 text-sm text-red-600">
                  @if (requestForm.get('email')?.errors?.['required']) {
                    Email is required
                  }
                  @if (requestForm.get('email')?.errors?.['email']) {
                    Please enter a valid email address
                  }
                </p>
              }
            </div>

            <button
              type="submit"
              [disabled]="requestForm.invalid || loading()"
              class="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              @if (loading()) {
                <svg class="animate-spin h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Sending...
              } @else {
                Send Reset Link
              }
            </button>
          </form>
        } @else {
          <!-- Confirm Reset -->
          <div class="text-center mb-8">
            <div class="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
              <svg class="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
              </svg>
            </div>
            <h2 class="text-3xl font-bold text-gray-900">Set New Password</h2>
            <p class="text-gray-600 mt-2">Enter your new password below</p>
          </div>

          @if (successMessage()) {
            <div class="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
              <div class="flex items-center">
                <svg class="w-5 h-5 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
                </svg>
                <p class="text-sm text-green-800">{{ successMessage() }}</p>
              </div>
            </div>
          }

          @if (errorMessage()) {
            <div class="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div class="flex items-center">
                <svg class="w-5 h-5 text-red-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/>
                </svg>
                <p class="text-sm text-red-800">{{ errorMessage() }}</p>
              </div>
            </div>
          }

          <form [formGroup]="confirmForm" (ngSubmit)="onConfirmReset()" class="space-y-6">
            <div>
              <label for="newPassword" class="block text-sm font-medium text-gray-700 mb-2">
                New Password
              </label>
              <input
                id="newPassword"
                type="password"
                formControlName="newPassword"
                class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                [class.border-red-500]="confirmForm.get('newPassword')?.invalid && confirmForm.get('newPassword')?.touched"
                placeholder="At least 8 characters"
              />
              @if (confirmForm.get('newPassword')?.invalid && confirmForm.get('newPassword')?.touched) {
                <p class="mt-1 text-sm text-red-600">
                  @if (confirmForm.get('newPassword')?.errors?.['required']) {
                    Password is required
                  }
                  @if (confirmForm.get('newPassword')?.errors?.['minlength']) {
                    Password must be at least 8 characters
                  }
                </p>
              }
            </div>

            <div>
              <label for="confirmPassword" class="block text-sm font-medium text-gray-700 mb-2">
                Confirm New Password
              </label>
              <input
                id="confirmPassword"
                type="password"
                formControlName="confirmPassword"
                class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                [class.border-red-500]="confirmForm.get('confirmPassword')?.invalid && confirmForm.get('confirmPassword')?.touched"
                placeholder="Re-enter your password"
              />
              @if (confirmForm.get('confirmPassword')?.invalid && confirmForm.get('confirmPassword')?.touched) {
                <p class="mt-1 text-sm text-red-600">Please confirm your password</p>
              }
              @if (confirmForm.errors?.['passwordMismatch'] && confirmForm.get('confirmPassword')?.touched) {
                <p class="mt-1 text-sm text-red-600">Passwords do not match</p>
              }
            </div>

            <button
              type="submit"
              [disabled]="confirmForm.invalid || loading()"
              class="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              @if (loading()) {
                <svg class="animate-spin h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Resetting...
              } @else {
                Reset Password
              }
            </button>
          </form>
        }

        <div class="mt-6 text-center">
          <a routerLink="/auth/login" class="text-sm text-blue-600 hover:text-blue-700 font-medium">
            ← Back to Sign In
          </a>
        </div>
      </div>
    </div>
  `,
  styles: [`:host { display: block; }`]
})
export class PasswordResetFormComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthenticationService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  loading = signal(false);
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);
  hasToken = signal(false);
  resetToken = signal<string | null>(null);

  requestForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
  });

  confirmForm = this.fb.nonNullable.group({
    newPassword: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', [Validators.required]],
  }, { validators: this.passwordMatchValidator });

  constructor() {
    this.route.queryParams.subscribe(params => {
      const token = params['token'];
      if (token) {
        this.hasToken.set(true);
        this.resetToken.set(token);
      }
    });
  }

  passwordMatchValidator(control: any) {
    const password = control.get('newPassword')?.value;
    const confirmPassword = control.get('confirmPassword')?.value;
    return password === confirmPassword ? null : { passwordMismatch: true };
  }

  async onRequestReset() {
    if (this.requestForm.invalid) {
      this.requestForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    try {
      const data: PasswordResetRequest = this.requestForm.getRawValue();
      const response = await this.authService.requestPasswordReset(data);
      this.successMessage.set(
        response.message || 'Password reset instructions have been sent to your email.'
      );
      this.requestForm.reset();
    } catch (error: any) {
      this.errorMessage.set(
        error.message || 'Failed to send reset email. Please try again.'
      );
    } finally {
      this.loading.set(false);
    }
  }

  async onConfirmReset() {
    if (this.confirmForm.invalid) {
      this.confirmForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    try {
      const formData = this.confirmForm.getRawValue();
      const data: PasswordResetConfirm = {
        token: this.resetToken() || '',
        newPassword: formData.newPassword,
        confirmPassword: formData.confirmPassword,
      };
      
      const response = await this.authService.confirmPasswordReset(data);
      this.successMessage.set(
        response.message || 'Password reset successfully!'
      );
      
      setTimeout(() => {
        this.router.navigate(['/auth/login']);
      }, 2000);
    } catch (error: any) {
      this.errorMessage.set(
        error.message || 'Failed to reset password. The link may have expired.'
      );
    } finally {
      this.loading.set(false);
    }
  }
}