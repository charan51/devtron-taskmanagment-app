import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { AuthenticationService } from '../authentication.service';

@Component({
  selector: 'app-verify-email-page',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4 py-12">
      <div class="max-w-md w-full">
        <div class="bg-white rounded-lg shadow-xl p-8">
          @if (loading()) {
            <!-- Loading State -->
            <div class="text-center">
              <div class="inline-flex items-center justify-center w-16 h-16 bg-indigo-100 rounded-full mb-4">
                <svg class="animate-spin h-8 w-8 text-indigo-600" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              </div>
              <h3 class="text-xl font-semibold text-gray-900 mb-2">Verifying Your Email</h3>
              <p class="text-gray-600">Please wait while we verify your email address...</p>
            </div>
          } @else if (verified()) {
            <!-- Success State -->
            <div class="text-center">
              <div class="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                <svg class="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
              </div>
              <h3 class="text-xl font-semibold text-gray-900 mb-2">Email Verified!</h3>
              <p class="text-gray-600 mb-6">Your email has been successfully verified. You can now sign in to your account.</p>
              <button
                (click)="goToLogin()"
                class="w-full px-4 py-3 border border-transparent rounded-lg shadow-sm text-base font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
              >
                Continue to Sign In
              </button>
            </div>
          } @else if (errorMessage()) {
            <!-- Error State -->
            <div class="text-center">
              <div class="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-4">
                <svg class="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
              </div>
              <h3 class="text-xl font-semibold text-gray-900 mb-2">Verification Failed</h3>
              <p class="text-gray-600 mb-6">{{ errorMessage() }}</p>
              <div class="space-y-3">
                <button
                  (click)="resendVerification()"
                  [disabled]="resendLoading()"
                  class="w-full px-4 py-3 border border-transparent rounded-lg shadow-sm text-base font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  @if (resendLoading()) {
                    <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white inline" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Sending...
                  } @else {
                    Resend Verification Email
                  }
                </button>
                <button
                  (click)="goToLogin()"
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm text-base font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                >
                  Back to Sign In
                </button>
              </div>
            </div>
          } @else {
            <!-- Waiting for Verification -->
            <div class="text-center">
              <div class="inline-flex items-center justify-center w-16 h-16 bg-indigo-100 rounded-full mb-4">
                <svg class="w-8 h-8 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 19v-8.93a2 2 0 01.89-1.664l7-4.666a2 2 0 012.22 0l7 4.666A2 2 0 0121 10.07V19M3 19a2 2 0 002 2h14a2 2 0 002-2M3 19l6.75-4.5M21 19l-6.75-4.5M3 10l6.75 4.5M21 10l-6.75 4.5m0 0l-1.14.76a2 2 0 01-2.22 0l-1.14-.76"></path>
                </svg>
              </div>
              <h3 class="text-xl font-semibold text-gray-900 mb-2">Verify Your Email</h3>
              <p class="text-gray-600 mb-6">
                We've sent a verification email to
                @if (email()) {
                  <span class="font-medium text-gray-900">{{ email() }}</span>
                }
              </p>
              <p class="text-sm text-gray-500 mb-6">Click the link in the email to verify your account.</p>
              <div class="space-y-3">
                <button
                  (click)="resendVerification()"
                  [disabled]="resendLoading() || resendCooldown() > 0"
                  class="w-full px-4 py-3 border border-transparent rounded-lg shadow-sm text-base font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  @if (resendLoading()) {
                    <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white inline" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Sending...
                  } @else if (resendCooldown() > 0) {
                    Resend in {{ resendCooldown() }}s
                  } @else {
                    Resend Verification Email
                  }
                </button>
                <button
                  (click)="goToLogin()"
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm text-base font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                >
                  Back to Sign In
                </button>
              </div>
            </div>
          }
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
export class VerifyEmailPageComponent implements OnInit {
  private authService = inject(AuthenticationService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  loading = signal(false);
  verified = signal(false);
  errorMessage = signal<string | null>(null);
  email = signal<string | null>(null);
  resendLoading = signal(false);
  resendCooldown = signal(0);

  async ngOnInit() {
    const token = this.route.snapshot.queryParamMap.get('token');
    const email = this.route.snapshot.queryParamMap.get('email');

    this.email.set(email);

    if (token) {
      await this.verifyEmail(token);
    }
  }

  async verifyEmail(token: string) {
    this.loading.set(true);
    this.errorMessage.set(null);

    try {
      const response = await this.authService.verifyEmail({ token });
      this.verified.set(response.verified);

      if (response.verified) {
        // Auto-redirect after 3 seconds
        setTimeout(() => {
          this.goToLogin();
        }, 3000);
      }
    } catch (error: any) {
      this.errorMessage.set(
        error?.error?.message ||
          'Verification link is invalid or has expired. Please request a new one.'
      );
    } finally {
      this.loading.set(false);
    }
  }

  async resendVerification() {
    const email = this.email();
    if (!email || this.resendCooldown() > 0) return;

    this.resendLoading.set(true);
    try {
      await this.authService.resendVerificationEmail({ email });
      this.startResendCooldown();
      this.errorMessage.set(null);
    } catch (error: any) {
      this.errorMessage.set(
        error?.error?.message || 'Failed to resend verification email. Please try again.'
      );
    } finally {
      this.resendLoading.set(false);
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

  goToLogin() {
    this.router.navigate(['/auth/login']);
  }
}