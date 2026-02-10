import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthenticationService } from '../authentication.service';
import { PasswordResetRequest } from '../models/authentication.model';

@Component({
  selector: 'app-forgot-password-page',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4 py-12">
      <div class="max-w-md w-full">
        <!-- Back Button -->
        <div class="mb-6">
          <a
            routerLink="/auth/login"
            class="inline-flex items-center text-sm font-medium text-indigo-600 hover:text-indigo-500"
          >
            <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
            </svg>
            Back to login
          </a>
        </div>

        <!-- Logo and Header -->
        <div class="text-center mb-8">
          <div class="inline-flex items-center justify-center w-16 h-16 bg-indigo-600 rounded-full mb-4">
            <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"></path>
            </svg>
          </div>
          <h1 class="text-3xl font-bold text-gray-900">Forgot Password?</h1>
          <p class="text-gray-600 mt-2">No worries, we'll send you reset instructions</p>
        </div>

        <!-- Reset Card -->
        <div class="bg-white rounded-lg shadow-xl p-8">
          @if (!emailSent()) {
            <!-- Request Form -->
            <div>
              @if (errorMessage()) {
                <div class="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start">
                  <svg class="w-5 h-5 text-red-600 mt-0.5 mr-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"></path>
                  </svg>
                  <p class="text-sm font-medium text-red-800">{{ errorMessage() }}</p>
                </div>
              }

              <form [formGroup]="resetForm" (ngSubmit)="onSubmit()" class="space-y-6">
                <div>
                  <label for="email" class="block text-sm font-medium text-gray-700 mb-2">
                    Email Address
                  </label>
                  <input
                    id="email"
                    type="email"
                    formControlName="email"
                    placeholder="you@example.com"
                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-shadow"
                    [class.border-red-500]="resetForm.get('email')?.invalid && resetForm.get('email')?.touched"
                  />
                  @if (resetForm.get('email')?.invalid && resetForm.get('email')?.touched) {
                    <p class="mt-2 text-sm text-red-600">
                      @if (resetForm.get('email')?.errors?.['required']) {
                        Email is required
                      } @else if (resetForm.get('email')?.errors?.['email']) {
                        Please enter a valid email address
                      }
                    </p>
                  }
                </div>

                <button
                  type="submit"
                  [disabled]="resetForm.invalid || loading()"
                  class="w-full flex items-center justify-center px-4 py-3 border border-transparent rounded-lg shadow-sm text-base font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  @if (loading()) {
                    <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Sending...
                  } @else {
                    Send Reset Link
                  }
                </button>
              </form>
            </div>
          } @else {
            <!-- Success Message -->
            <div class="text-center">
              <div class="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                <svg class="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 19v-8.93a2 2 0 01.89-1.664l7-4.666a2 2 0 012.22 0l7 4.666A2 2 0 0121 10.07V19M3 19a2 2 0 002 2h14a2 2 0 002-2M3 19l6.75-4.5M21 19l-6.75-4.5M3 10l6.75 4.5M21 10l-6.75 4.5m0 0l-1.14.76a2 2 0 01-2.22 0l-1.14-.76"></path>
                </svg>
              </div>
              <h3 class="text-xl font-semibold text-gray-900 mb-2">Check Your Email</h3>
              <p class="text-gray-600 mb-6">
                We've sent password reset instructions to
                <span class="font-medium text-gray-900">{{ resetForm.get('email')?.value }}</span>
              </p>
              <div class="space-y-3">
                <p class="text-sm text-gray-500">
                  Didn't receive the email? Check your spam folder or
                </p>
                <button
                  (click)="resendEmail()"
                  [disabled]="resendCooldown() > 0"
                  class="text-sm font-medium text-indigo-600 hover:text-indigo-500 disabled:text-gray-400 disabled:cursor-not-allowed"
                >
                  @if (resendCooldown() > 0) {
                    Resend in {{ resendCooldown() }}s
                  } @else {
                    Click to resend
                  }
                </button>
              </div>
            </div>
          }
        </div>

        <!-- Additional Help -->
        <div class="mt-6 text-center">
          <p class="text-sm text-gray-600">
            Remember your password?
            <a routerLink="/auth/login" class="font-medium text-indigo-600 hover:text-indigo-500">
              Sign in
            </a>
          </p>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
      }
    `,
  ],
})
export class ForgotPasswordPageComponent {
  private authService = inject(AuthenticationService);
  private fb = inject(FormBuilder);

  resetForm: FormGroup;
  loading = signal(false);
  errorMessage = signal<string | null>(null);
  emailSent = signal(false);
  resendCooldown = signal(0);

  constructor() {
    this.resetForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
    });
  }

  async onSubmit() {
    if (this.resetForm.invalid) {
      this.resetForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    try {
      const data: PasswordResetRequest = this.resetForm.value;
      await this.authService.requestPasswordReset(data);
      this.emailSent.set(true);
      this.startResendCooldown();
    } catch (error: any) {
      this.errorMessage.set(
        error?.error?.message || 'Failed to send reset email. Please try again.'
      );
    } finally {
      this.loading.set(false);
    }
  }

  async resendEmail() {
    if (this.resendCooldown() > 0) return;

    this.loading.set(true);
    try {
      const data: PasswordResetRequest = this.resetForm.value;
      await this.authService.requestPasswordReset(data);
      this.startResendCooldown();
    } catch (error) {
      console.error('Failed to resend email:', error);
    } finally {
      this.loading.set(false);
    }
  }

  startResendCooldown() {
    this.resendCooldown.set(60);
    const interval = setInterval(() => {
      const current = this.resendCooldown();
      if (current <= 1) {
        clearInterval(interval);
        this.resendCooldown.set(0);
      } else {
        this.resendCooldown.set(current - 1);
      }
    }, 1000);
  }
}