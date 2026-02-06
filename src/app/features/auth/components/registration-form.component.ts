import { Component, Output, EventEmitter, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SsnInputComponent } from './ssn-input.component';
import { RegistrationRequest } from '../models/auth.model';

@Component({
  selector: 'app-registration-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, SsnInputComponent],
  template: `
    <div class="w-full max-w-2xl">
      <div class="bg-white shadow-lg rounded-lg px-8 pt-6 pb-8">
        <div class="mb-6 text-center">
          <h2 class="text-3xl font-bold text-gray-900">Create Account</h2>
          <p class="mt-2 text-sm text-gray-600">Join us today</p>
        </div>

        <form (ngSubmit)="onSubmit()" #registrationForm="ngForm">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <!-- First Name -->
            <div>
              <label for="firstName" class="block text-sm font-medium text-gray-700 mb-2">
                First Name <span class="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="firstName"
                name="firstName"
                [(ngModel)]="formData.firstName"
                required
                minlength="2"
                #firstNameInput="ngModel"
                placeholder="John"
                class="w-full px-3 py-2 border rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                [class.border-gray-300]="!firstNameInput.invalid || !firstNameInput.touched"
                [class.border-red-500]="firstNameInput.invalid && firstNameInput.touched"
              />
              @if (firstNameInput.invalid && firstNameInput.touched) {
                <p class="mt-1 text-sm text-red-600">
                  @if (firstNameInput.errors?.['required']) {
                    First name is required
                  }
                  @if (firstNameInput.errors?.['minlength']) {
                    First name must be at least 2 characters
                  }
                </p>
              }
            </div>

            <!-- Last Name -->
            <div>
              <label for="lastName" class="block text-sm font-medium text-gray-700 mb-2">
                Last Name <span class="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="lastName"
                name="lastName"
                [(ngModel)]="formData.lastName"
                required
                minlength="2"
                #lastNameInput="ngModel"
                placeholder="Doe"
                class="w-full px-3 py-2 border rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                [class.border-gray-300]="!lastNameInput.invalid || !lastNameInput.touched"
                [class.border-red-500]="lastNameInput.invalid && lastNameInput.touched"
              />
              @if (lastNameInput.invalid && lastNameInput.touched) {
                <p class="mt-1 text-sm text-red-600">
                  @if (lastNameInput.errors?.['required']) {
                    Last name is required
                  }
                  @if (lastNameInput.errors?.['minlength']) {
                    Last name must be at least 2 characters
                  }
                </p>
              }
            </div>
          </div>

          <!-- Email -->
          <div class="mt-4">
            <label for="email" class="block text-sm font-medium text-gray-700 mb-2">
              Email Address <span class="text-red-500">*</span>
            </label>
            <input
              type="email"
              id="email"
              name="email"
              [(ngModel)]="formData.email"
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

          <!-- SSN -->
          <div class="mt-4">
            <app-ssn-input
              [(ngModel)]="formData.ssn"
              name="ssn"
              [required]="true"
              #ssnInput="ngModel"
            ></app-ssn-input>
          </div>

          <!-- Password -->
          <div class="mt-4">
            <label for="password" class="block text-sm font-medium text-gray-700 mb-2">
              Password <span class="text-red-500">*</span>
            </label>
            <div class="relative">
              <input
                [type]="showPassword() ? 'text' : 'password'"
                id="password"
                name="password"
                [(ngModel)]="formData.password"
                required
                minlength="8"
                pattern="^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$"
                #passwordInput="ngModel"
                placeholder="Enter your password"
                class="w-full px-3 py-2 border rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                [class.border-gray-300]="!passwordInput.invalid || !passwordInput.touched"
                [class.border-red-500]="passwordInput.invalid && passwordInput.touched"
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
            @if (passwordInput.invalid && passwordInput.touched) {
              <p class="mt-1 text-sm text-red-600">
                @if (passwordInput.errors?.['required']) {
                  Password is required
                }
                @if (passwordInput.errors?.['minlength']) {
                  Password must be at least 8 characters
                }
                @if (passwordInput.errors?.['pattern']) {
                  Password must contain uppercase, lowercase, number, and special character
                }
              </p>
            }
            @if (!passwordInput.invalid || !passwordInput.touched) {
              <p class="mt-1 text-sm text-gray-500">
                Must be at least 8 characters with uppercase, lowercase, number, and special character
              </p>
            }
          </div>

          <!-- Confirm Password -->
          <div class="mt-4">
            <label for="confirmPassword" class="block text-sm font-medium text-gray-700 mb-2">
              Confirm Password <span class="text-red-500">*</span>
            </label>
            <input
              [type]="showPassword() ? 'text' : 'password'"
              id="confirmPassword"
              name="confirmPassword"
              [(ngModel)]="formData.confirmPassword"
              required
              #confirmPasswordInput="ngModel"
              placeholder="Confirm your password"
              class="w-full px-3 py-2 border rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              [class.border-gray-300]="!passwordMismatch() || !confirmPasswordInput.touched"
              [class.border-red-500]="passwordMismatch() && confirmPasswordInput.touched"
            />
            @if (passwordMismatch() && confirmPasswordInput.touched) {
              <p class="mt-1 text-sm text-red-600">Passwords do not match</p>
            }
          </div>

          <!-- Terms and Conditions -->
          <div class="mt-6">
            <label class="flex items-start">
              <input
                type="checkbox"
                [(ngModel)]="acceptTerms"
                name="acceptTerms"
                required
                class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded mt-1"
              />
              <span class="ml-2 text-sm text-gray-700">
                I agree to the
                <a href="#" class="text-blue-600 hover:text-blue-500">Terms and Conditions</a>
                and
                <a href="#" class="text-blue-600 hover:text-blue-500">Privacy Policy</a>
                <span class="text-red-500">*</span>
              </span>
            </label>
          </div>

          <!-- Error Message -->
          @if (errorMessage()) {
            <div class="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
              <p class="text-sm text-red-600">{{ errorMessage() }}</p>
            </div>
          }

          <!-- Submit Button -->
          <button
            type="submit"
            [disabled]="registrationForm.invalid || passwordMismatch() || !acceptTerms || loading()"
            class="w-full mt-6 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            @if (loading()) {
              <span class="flex items-center justify-center">
                <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Creating account...
              </span>
            } @else {
              Create Account
            }
          </button>
        </form>

        <!-- Sign In Link -->
        <div class="mt-6 text-center">
          <p class="text-sm text-gray-600">
            Already have an account?
            <a routerLink="/auth/login" class="font-medium text-blue-600 hover:text-blue-500">
              Sign in
            </a>
          </p>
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
export class RegistrationFormComponent {
  @Output() submitRegistration = new EventEmitter<RegistrationRequest>();

  formData: RegistrationRequest = {
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    ssn: ''
  };

  acceptTerms = false;
  showPassword = signal(false);
  loading = signal(false);
  errorMessage = signal<string | null>(null);

  passwordMismatch = signal(false);

  togglePasswordVisibility(): void {
    this.showPassword.set(!this.showPassword());
  }

  onSubmit(): void {
    if (this.loading()) return;
    
    // Check password match
    if (this.formData.password !== this.formData.confirmPassword) {
      this.passwordMismatch.set(true);
      this.errorMessage.set('Passwords do not match');
      return;
    }

    this.passwordMismatch.set(false);
    this.errorMessage.set(null);
    this.submitRegistration.emit(this.formData);
  }

  setLoading(loading: boolean): void {
    this.loading.set(loading);
  }

  setError(error: string | null): void {
    this.errorMessage.set(error);
  }
}