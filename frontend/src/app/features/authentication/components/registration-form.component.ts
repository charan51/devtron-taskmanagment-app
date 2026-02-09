import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthenticationService } from '../authentication.service';
import { RegistrationRequest } from '../models/authentication.model';

@Component({
  selector: 'app-registration-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="w-full max-w-md">
      <div class="bg-white rounded-lg shadow-lg p-8">
        <div class="text-center mb-8">
          <h2 class="text-3xl font-bold text-gray-900">Create Account</h2>
          <p class="text-gray-600 mt-2">Join us today</p>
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

        <form [formGroup]="registrationForm" (ngSubmit)="onSubmit()" class="space-y-5">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label for="firstName" class="block text-sm font-medium text-gray-700 mb-2">
                First Name
              </label>
              <input
                id="firstName"
                type="text"
                formControlName="firstName"
                class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                [class.border-red-500]="registrationForm.get('firstName')?.invalid && registrationForm.get('firstName')?.touched"
                placeholder="John"
              />
              @if (registrationForm.get('firstName')?.invalid && registrationForm.get('firstName')?.touched) {
                <p class="mt-1 text-sm text-red-600">First name is required</p>
              }
            </div>

            <div>
              <label for="lastName" class="block text-sm font-medium text-gray-700 mb-2">
                Last Name
              </label>
              <input
                id="lastName"
                type="text"
                formControlName="lastName"
                class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                [class.border-red-500]="registrationForm.get('lastName')?.invalid && registrationForm.get('lastName')?.touched"
                placeholder="Doe"
              />
              @if (registrationForm.get('lastName')?.invalid && registrationForm.get('lastName')?.touched) {
                <p class="mt-1 text-sm text-red-600">Last name is required</p>
              }
            </div>
          </div>

          <div>
            <label for="email" class="block text-sm font-medium text-gray-700 mb-2">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              formControlName="email"
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
              [class.border-red-500]="registrationForm.get('email')?.invalid && registrationForm.get('email')?.touched"
              placeholder="you@example.com"
            />
            @if (registrationForm.get('email')?.invalid && registrationForm.get('email')?.touched) {
              <p class="mt-1 text-sm text-red-600">
                @if (registrationForm.get('email')?.errors?.['required']) {
                  Email is required
                }
                @if (registrationForm.get('email')?.errors?.['email']) {
                  Please enter a valid email address
                }
              </p>
            }
          </div>

          <div>
            <label for="password" class="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <input
              id="password"
              type="password"
              formControlName="password"
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
              [class.border-red-500]="registrationForm.get('password')?.invalid && registrationForm.get('password')?.touched"
              placeholder="At least 8 characters"
            />
            @if (registrationForm.get('password')?.invalid && registrationForm.get('password')?.touched) {
              <p class="mt-1 text-sm text-red-600">
                @if (registrationForm.get('password')?.errors?.['required']) {
                  Password is required
                }
                @if (registrationForm.get('password')?.errors?.['minlength']) {
                  Password must be at least 8 characters
                }
                @if (registrationForm.get('password')?.errors?.['pattern']) {
                  Password must contain uppercase, lowercase, number, and special character
                }
              </p>
            }
            <div class="mt-2 space-y-1">
              <div class="flex items-center text-xs" [class.text-green-600]="hasMinLength()" [class.text-gray-500]="!hasMinLength()">
                <svg class="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
                </svg>
                At least 8 characters
              </div>
              <div class="flex items-center text-xs" [class.text-green-600]="hasUpperCase()" [class.text-gray-500]="!hasUpperCase()">
                <svg class="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
                </svg>
                Contains uppercase letter
              </div>
              <div class="flex items-center text-xs" [class.text-green-600]="hasNumber()" [class.text-gray-500]="!hasNumber()">
                <svg class="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
                </svg>
                Contains number
              </div>
            </div>
          </div>

          <div>
            <label for="confirmPassword" class="block text-sm font-medium text-gray-700 mb-2">
              Confirm Password
            </label>
            <input
              id="confirmPassword"
              type="password"
              formControlName="confirmPassword"
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
              [class.border-red-500]="registrationForm.get('confirmPassword')?.invalid && registrationForm.get('confirmPassword')?.touched"
              placeholder="Re-enter your password"
            />
            @if (registrationForm.get('confirmPassword')?.invalid && registrationForm.get('confirmPassword')?.touched) {
              <p class="mt-1 text-sm text-red-600">
                @if (registrationForm.get('confirmPassword')?.errors?.['required']) {
                  Please confirm your password
                }
              </p>
            }
            @if (registrationForm.errors?.['passwordMismatch'] && registrationForm.get('confirmPassword')?.touched) {
              <p class="mt-1 text-sm text-red-600">Passwords do not match</p>
            }
          </div>

          <div>
            <label class="flex items-start">
              <input
                type="checkbox"
                formControlName="acceptTerms"
                class="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 mt-1"
              />
              <span class="ml-2 text-sm text-gray-700">
                I agree to the
                <a href="/terms" class="text-blue-600 hover:text-blue-700 font-medium">Terms of Service</a>
                and
                <a href="/privacy" class="text-blue-600 hover:text-blue-700 font-medium">Privacy Policy</a>
              </span>
            </label>
            @if (registrationForm.get('acceptTerms')?.invalid && registrationForm.get('acceptTerms')?.touched) {
              <p class="mt-1 text-sm text-red-600">You must accept the terms and conditions</p>
            }
          </div>

          <button
            type="submit"
            [disabled]="registrationForm.invalid || loading()"
            class="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            @if (loading()) {
              <svg class="animate-spin h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Creating account...
            } @else {
              Create Account
            }
          </button>
        </form>

        <div class="mt-6">
          <div class="relative">
            <div class="absolute inset-0 flex items-center">
              <div class="w-full border-t border-gray-300"></div>
            </div>
            <div class="relative flex justify-center text-sm">
              <span class="px-2 bg-white text-gray-500">Or sign up with</span>
            </div>
          </div>

          <div class="mt-6">
            <app-oauth-buttons (providerSelected)="onOAuthSignup($event)"></app-oauth-buttons>
          </div>
        </div>

        <p class="mt-8 text-center text-sm text-gray-600">
          Already have an account?
          <a routerLink="/auth/login" class="text-blue-600 hover:text-blue-700 font-medium">
            Sign in
          </a>
        </p>
      </div>
    </div>
  `,
  styles: [`:host { display: block; }`]
})
export class RegistrationFormComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthenticationService);
  private router = inject(Router);

  loading = signal(false);
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  registrationForm = this.fb.nonNullable.group({
    firstName: ['', [Validators.required]],
    lastName: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [
      Validators.required,
      Validators.minLength(8),
      Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    ]],
    confirmPassword: ['', [Validators.required]],
    acceptTerms: [false, [Validators.requiredTrue]],
  }, { validators: this.passwordMatchValidator });

  passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password')?.value;
    const confirmPassword = control.get('confirmPassword')?.value;
    return password === confirmPassword ? null : { passwordMismatch: true };
  }

  hasMinLength(): boolean {
    const password = this.registrationForm.get('password')?.value || '';
    return password.length >= 8;
  }

  hasUpperCase(): boolean {
    const password = this.registrationForm.get('password')?.value || '';
    return /[A-Z]/.test(password);
  }

  hasNumber(): boolean {
    const password = this.registrationForm.get('password')?.value || '';
    return /\d/.test(password);
  }

  async onSubmit() {
    if (this.registrationForm.invalid) {
      this.registrationForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    try {
      const data: RegistrationRequest = this.registrationForm.getRawValue();
      const response = await this.authService.register(data);
      
      if (response.requiresEmailVerification) {
        this.successMessage.set(
          'Account created successfully! Please check your email to verify your account.'
        );
        setTimeout(() => {
          this.router.navigate(['/auth/email-verification'], {
            queryParams: { email: data.email }
          });
        }, 2000);
      } else {
        this.router.navigate(['/auth/login'], {
          queryParams: { registered: 'true' }
        });
      }
    } catch (error: any) {
      this.errorMessage.set(
        error.message || 'Registration failed. Please try again.'
      );
    } finally {
      this.loading.set(false);
    }
  }

  async onOAuthSignup(provider: string) {
    try {
      const { authUrl } = await this.authService.initiateOAuthLogin(provider);
      window.location.href = authUrl;
    } catch (error: any) {
      this.errorMessage.set(
        error.message || `Failed to initiate ${provider} signup`
      );
    }
  }
}