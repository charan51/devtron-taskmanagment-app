import { Component, inject, signal, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { SecuritySettings, Session, ChangePasswordRequest } from '../models/account-settings.model';

@Component({
  selector: 'app-security-settings',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="space-y-6">
      <!-- Password Change -->
      <div class="bg-white rounded-lg shadow-sm p-6">
        <div class="mb-6">
          <h2 class="text-xl font-semibold text-gray-900">Change Password</h2>
          <p class="mt-1 text-sm text-gray-500">Ensure your account is using a strong password</p>
        </div>

        <form [formGroup]="passwordForm" (ngSubmit)="onPasswordSubmit()" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Current Password</label>
            <input
              type="password"
              formControlName="currentPassword"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              [class.border-red-500]="passwordForm.get('currentPassword')?.invalid && passwordForm.get('currentPassword')?.touched"
            >
            @if (passwordForm.get('currentPassword')?.invalid && passwordForm.get('currentPassword')?.touched) {
              <p class="mt-1 text-sm text-red-600">Current password is required</p>
            }
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">New Password</label>
            <input
              type="password"
              formControlName="newPassword"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              [class.border-red-500]="passwordForm.get('newPassword')?.invalid && passwordForm.get('newPassword')?.touched"
            >
            @if (passwordForm.get('newPassword')?.invalid && passwordForm.get('newPassword')?.touched) {
              <p class="mt-1 text-sm text-red-600">Password must be at least 8 characters</p>
            }
            <div class="mt-2 space-y-1">
              <div class="flex items-center text-xs" [class.text-green-600]="hasMinLength()" [class.text-gray-400]="!hasMinLength()">
                <svg class="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
                </svg>
                At least 8 characters
              </div>
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Confirm New Password</label>
            <input
              type="password"
              formControlName="confirmPassword"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              [class.border-red-500]="passwordForm.get('confirmPassword')?.invalid && passwordForm.get('confirmPassword')?.touched"
            >
            @if (passwordForm.get('confirmPassword')?.invalid && passwordForm.get('confirmPassword')?.touched) {
              <p class="mt-1 text-sm text-red-600">Passwords do not match</p>
            }
          </div>

          @if (passwordError()) {
            <div class="p-4 bg-red-50 border border-red-200 rounded-lg">
              <p class="text-sm text-red-600">{{ passwordError() }}</p>
            </div>
          }

          @if (passwordSuccess()) {
            <div class="p-4 bg-green-50 border border-green-200 rounded-lg">
              <p class="text-sm text-green-600">Password changed successfully!</p>
            </div>
          }

          <div class="flex justify-end">
            <button
              type="submit"
              [disabled]="passwordForm.invalid || changingPassword()"
              class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
            >
              @if (changingPassword()) {
                <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Changing...</span>
              } @else {
                <span>Change Password</span>
              }
            </button>
          </div>
        </form>
      </div>

      <!-- Two-Factor Authentication -->
      <div class="bg-white rounded-lg shadow-sm p-6">
        <div class="flex items-start justify-between mb-6">
          <div>
            <h2 class="text-xl font-semibold text-gray-900">Two-Factor Authentication</h2>
            <p class="mt-1 text-sm text-gray-500">Add an extra layer of security to your account</p>
          </div>
          @if (security()?.twoFactorEnabled) {
            <span class="px-3 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">Enabled</span>
          } @else {
            <span class="px-3 py-1 bg-gray-100 text-gray-800 text-xs font-medium rounded-full">Disabled</span>
          }
        </div>

        @if (!security()?.twoFactorEnabled) {
          <div class="space-y-4">
            <p class="text-sm text-gray-600">Two-factor authentication adds an additional layer of security to your account by requiring more than just a password to sign in.</p>
            <button
              type="button"
              (click)="onEnable2FA()"
              [disabled]="enabling2FA()"
              class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center space-x-2"
            >
              @if (enabling2FA()) {
                <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Enabling...</span>
              } @else {
                <span>Enable Two-Factor Authentication</span>
              }
            </button>
          </div>
        } @else {
          <div class="space-y-4">
            <div class="p-4 bg-green-50 border border-green-200 rounded-lg">
              <p class="text-sm text-green-800">Two-factor authentication is currently enabled for your account.</p>
            </div>
            <button
              type="button"
              (click)="onDisable2FA()"
              class="px-6 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors"
            >
              Disable Two-Factor Authentication
            </button>
          </div>
        }
      </div>

      <!-- Active Sessions -->
      <div class="bg-white rounded-lg shadow-sm p-6">
        <div class="flex items-center justify-between mb-6">
          <div>
            <h2 class="text-xl font-semibold text-gray-900">Active Sessions</h2>
            <p class="mt-1 text-sm text-gray-500">Manage your active sessions across devices</p>
          </div>
          @if (sessions().length > 1) {
            <button
              type="button"
              (click)="onTerminateAllSessions()"
              class="px-4 py-2 text-sm border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors"
            >
              Sign out all devices
            </button>
          }
        </div>

        <div class="space-y-4">
          @for (session of sessions(); track session.id) {
            <div class="flex items-start justify-between p-4 border rounded-lg" [class.bg-blue-50]="session.current" [class.border-blue-200]="session.current">
              <div class="flex items-start space-x-4">
                <div class="flex-shrink-0 w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                  <svg class="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                  </svg>
                </div>
                <div class="flex-1">
                  <div class="flex items-center space-x-2">
                    <h3 class="text-sm font-medium text-gray-900">{{ session.deviceName }}</h3>
                    @if (session.current) {
                      <span class="px-2 py-0.5 bg-blue-100 text-blue-800 text-xs font-medium rounded">Current</span>
                    }
                  </div>
                  <p class="text-xs text-gray-500 mt-1">{{ session.browser }} • {{ session.location }}</p>
                  <p class="text-xs text-gray-400 mt-1">{{ session.ipAddress }} • Last active {{ formatDate(session.lastActive) }}</p>
                </div>
              </div>
              @if (!session.current) {
                <button
                  type="button"
                  (click)="onTerminateSession(session.id)"
                  class="text-sm text-red-600 hover:text-red-700 font-medium"
                >
                  Sign out
                </button>
              }
            </div>
          } @empty {
            <div class="text-center py-8 text-gray-500">
              <p class="text-sm">No active sessions</p>
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`:host { display: block; }`]
})
export class SecuritySettingsComponent {
  private fb = inject(FormBuilder);

  security = input<SecuritySettings | null>(null);
  sessions = input<Session[]>([]);
  changingPassword = input<boolean>(false);
  enabling2FA = signal(false);
  passwordError = signal<string | null>(null);
  passwordSuccess = signal(false);

  changePassword = output<ChangePasswordRequest>();
  enable2FA = output<void>();
  disable2FA = output<void>();
  terminateSession = output<string>();
  terminateAllSessions = output<void>();

  passwordForm = this.fb.group({
    currentPassword: ['', Validators.required],
    newPassword: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', Validators.required]
  }, { validators: this.passwordMatchValidator });

  passwordMatchValidator(form: any) {
    const newPassword = form.get('newPassword')?.value;
    const confirmPassword = form.get('confirmPassword')?.value;
    return newPassword === confirmPassword ? null : { passwordMismatch: true };
  }

  hasMinLength(): boolean {
    const password = this.passwordForm.get('newPassword')?.value;
    return password ? password.length >= 8 : false;
  }

  onPasswordSubmit() {
    if (this.passwordForm.valid) {
      this.passwordError.set(null);
      this.passwordSuccess.set(false);
      this.changePassword.emit(this.passwordForm.value as ChangePasswordRequest);
      
      setTimeout(() => {
        this.passwordSuccess.set(true);
        this.passwordForm.reset();
        setTimeout(() => this.passwordSuccess.set(false), 3000);
      }, 500);
    }
  }

  onEnable2FA() {
    this.enabling2FA.set(true);
    this.enable2FA.emit();
    setTimeout(() => this.enabling2FA.set(false), 1000);
  }

  onDisable2FA() {
    if (confirm('Are you sure you want to disable two-factor authentication? This will make your account less secure.')) {
      this.disable2FA.emit();
    }
  }

  onTerminateSession(sessionId: string) {
    if (confirm('Are you sure you want to sign out this device?')) {
      this.terminateSession.emit(sessionId);
    }
  }

  onTerminateAllSessions() {
    if (confirm('Are you sure you want to sign out all other devices? You will remain signed in on this device.')) {
      this.terminateAllSessions.emit();
    }
  }

  formatDate(date: Date): string {
    const now = new Date();
    const diff = now.getTime() - new Date(date).getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return 'just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return new Date(date).toLocaleDateString();
  }
}