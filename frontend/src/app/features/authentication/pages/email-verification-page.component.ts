import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthenticationService } from '../authentication.service';

@Component({
  selector: 'app-email-verification-page',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4 py-12">
      <div class="w-full max-w-md">
        <div class="bg-white rounded-lg shadow-lg p-8">
          @if (verifying()) {
            <!-- Verifying State -->
            <div class="text-center">
              <div class="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                <svg class="animate-spin h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              </div>
              <h2 class="text-2xl font-bold text-gray-900 mb-2">Verifying Email</h2>
              <p class="text-gray-600">Please wait while we verify your email address...</p>
            </div>
          } @else if (verified()) {
            <!-- Success State -->
            <div class="text-center">
              <div class="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <svg class="w-8 h-8 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
                </svg>
              </div>
              <h2 class="text-2xl font-bold text-gray-900 mb-2">Email Verified!</h2>
              <p class="text-gray-600 mb-6">Your email has been successfully verified.</p>
              <button
                (click)="goToLogin()"
                class="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition"
              >
                Continue to Sign In
              </button>
            </div>
          } @else if (errorMessage()) {
            <!-- Error State -->
            <div class="text-center">
              <div class="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                <svg class="w-8 h-8 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/>
                </svg>
              </div>
              <h2 class="text-2xl font-bold text-gray-900 mb-2">Verification Failed</h2>
              <p class="text-gray-600 mb-6">{{ errorMessage() }}</p>
              <button
                (click)="goToLogin()"
                class="w-full py-3 px-4 bg-gray-600 hover:bg-gray-700 text-white font-semibold rounded-lg transition"
              >
                Back to Sign In
              </button>
            </div>
          } @else {
            <!-- Awaiting Verification -->
            <div class="text-center mb-8">
              <div class="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                <svg class="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                </svg>
              </div>
              <h2 class="text-2xl font-bold text-gray-900 mb-2">Verify Your Email</h2>
              <p class="text-gray-600 mb-4">
                We've sent a verification link to
                @if (userEmail()) {
                  <strong class="block mt-1">{{ userEmail() }}</strong>
                }
              </p>
              <p class="text-sm text-gray-500">
                Click the link in the email to verify your account.
              </p>
            </div>

            @if (resendSuccess()) {
              <div class="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                <p class="text-sm text-green-800 text-center">{{ resendSuccess() }}</p>
              </div>
            }

            @if (resendError()) {
              <div class="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p class="text-sm text-red-800 text-center">{{ resendError() }}</p>
              </div>
            }

            <div class="space-y-4">
              <div class="text-center">
                <p class="text-sm text-gray-600 mb-3">Didn't receive the email?</p>
                <button
                  (click)="resendVerification()"
                  [disabled]="resending() || cooldown() > 0"
                  class="text-blue-600 hover:text-blue-700 font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  @if (resending()) {
                    Sending...
                  } @else if (cooldown() > 0) {
                    Resend in {{ cooldown() }}s
                  } @else {
                    Resend Verification Email
                  }
                </button>
              </div>

              <div class="pt-4 border-t border-gray-200">
                <form [formGroup]="emailForm" (ngSubmit)="updateEmail()" class="space-y-3">
                  <p class="text-sm text-gray-600 text-center">Wrong email address?</p>
                  <div class="flex gap-2">
                    <input
                      type="email"
                      formControlName="email"
                      class="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter correct email"
                    />
                    <button
                      type="submit"
                      [disabled]="emailForm.invalid || updating()"
                      class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Update
                    </button>
                  </div>
                </form>
              </div>
            </div>

            <div class="mt-6 text-center">
              <a routerLink="/auth/login" class="text-sm text-gray-600 hover:text-gray-700">
                ← Back to Sign In
              </a>
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`:host { display: block; }`]
})
export class EmailVerificationPageComponent implements OnInit {
  private authService = inject(AuthenticationService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  verifying = signal(false);
  verified = signal(false);
  errorMessage = signal<string | null>(null);
  userEmail = signal<string | null>(null);
  resending = signal(false);
  resendSuccess = signal<string | null>(null);
  resendError = signal<string | null>(null);
  cooldown = signal(0);
  updating = signal(false);

  emailForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
  });

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      const token = params['token'];
      const email = params['email'];

      if (email) {
        this.userEmail.set(email);
        this.emailForm.patchValue({ email });
      }

      if (token) {
        this.verifyEmail(token);
      }
    });
  }

  async verifyEmail(token: string) {
    this.verifying.set(true);
    this.errorMessage.set(null);

    try {
      const response = await this.authService.verifyEmail({ token });
      if (response.success) {
        this.verified.set(true);
      } else {
        this.errorMessage.set(response.message || 'Verification failed');
      }
    } catch (error: any) {
      this.errorMessage.set(
        error.message || 'Failed to verify email. The link may have expired.'
      );
    } finally {
      this.verifying.set(false);
    }
  }

  async resendVerification() {
    const email = this.userEmail();
    if (!email) return;

    this.resending.set(true);
    this.resendSuccess.set(null);
    this.resendError.set(null);

    try {
      const response = await this.authService.resendVerificationEmail(email);
      this.resendSuccess.set(response.message || 'Verification email sent!');
      this.startCooldown();
    } catch (error: any) {
      this.resendError.set(
        error.message || 'Failed to resend verification email'
      );
    } finally {
      this.resending.set(false);
    }
  }

  async updateEmail() {
    if (this.emailForm.invalid) return;

    this.updating.set(true);
    const newEmail = this.emailForm.value.email!;

    try {
      await this.authService.resendVerificationEmail(newEmail);
      this.userEmail.set(newEmail);
      this.resendSuccess.set('Verification email sent to new address!');
      this.startCooldown();
    } catch (error: any) {
      this.resendError.set(error.message || 'Failed to update email');
    } finally {
      this.updating.set(false);
    }
  }

  private startCooldown() {
    this.cooldown.set(60);
    const interval = setInterval(() => {
      const current = this.cooldown();
      if (current <= 1) {
        clearInterval(interval);
        this.cooldown.set(0);
      } else {
        this.cooldown.set(current - 1);
      }
    }, 1000);
  }

  goToLogin() {
    this.router.navigate(['/auth/login']);
  }
}