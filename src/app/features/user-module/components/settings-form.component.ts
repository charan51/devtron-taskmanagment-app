import { Component, Input, Output, EventEmitter, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserModule, UpdateUserSettingsDto, ChangePasswordDto } from '../models/user-module.model';

@Component({
  selector: 'app-settings-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="space-y-8">
      <!-- Preferences Section -->
      <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 class="text-lg font-semibold text-gray-900 mb-6">Preferences</h3>
        <form [formGroup]="settingsForm" class="space-y-6">
          <!-- Theme Selection -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-3">Theme</label>
            <div class="grid grid-cols-3 gap-4">
              @for (theme of themes; track theme.value) {
                <label
                  class="relative flex flex-col items-center p-4 border-2 rounded-lg cursor-pointer transition-all"
                  [class.border-blue-600]="settingsForm.get('theme')?.value === theme.value"
                  [class.border-gray-200]="settingsForm.get('theme')?.value !== theme.value"
                  [class.bg-blue-50]="settingsForm.get('theme')?.value === theme.value"
                >
                  <input
                    type="radio"
                    formControlName="theme"
                    [value]="theme.value"
                    class="sr-only"
                  />
                  <svg class="w-8 h-8 mb-2" [class.text-blue-600]="settingsForm.get('theme')?.value === theme.value" [class.text-gray-400]="settingsForm.get('theme')?.value !== theme.value" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" [attr.d]="theme.icon" />
                  </svg>
                  <span class="text-sm font-medium" [class.text-blue-600]="settingsForm.get('theme')?.value === theme.value">{{ theme.label }}</span>
                </label>
              }
            </div>
          </div>

          <!-- Language Selection -->
          <div>
            <label for="language" class="block text-sm font-medium text-gray-700 mb-2">
              Language
            </label>
            <select
              id="language"
              formControlName="language"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="en">English</option>
              <option value="es">Spanish</option>
              <option value="fr">French</option>
              <option value="de">German</option>
              <option value="ja">Japanese</option>
              <option value="zh">Chinese</option>
            </select>
          </div>

          <!-- Timezone Selection -->
          <div>
            <label for="timezone" class="block text-sm font-medium text-gray-700 mb-2">
              Timezone
            </label>
            <select
              id="timezone"
              formControlName="timezone"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="America/New_York">Eastern Time (ET)</option>
              <option value="America/Chicago">Central Time (CT)</option>
              <option value="America/Denver">Mountain Time (MT)</option>
              <option value="America/Los_Angeles">Pacific Time (PT)</option>
              <option value="Europe/London">London (GMT)</option>
              <option value="Europe/Paris">Paris (CET)</option>
              <option value="Asia/Tokyo">Tokyo (JST)</option>
              <option value="Asia/Shanghai">Shanghai (CST)</option>
            </select>
          </div>

          <div class="flex justify-end pt-4 border-t">
            <button
              type="button"
              (click)="saveSettings()"
              [disabled]="settingsForm.invalid || savingSettings()"
              class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              @if (savingSettings()) {
                <span class="flex items-center">
                  <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Saving...
                </span>
              } @else {
                Save Preferences
              }
            </button>
          </div>
        </form>
      </div>

      <!-- Notifications Section -->
      <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 class="text-lg font-semibold text-gray-900 mb-6">Notifications</h3>
        <form [formGroup]="settingsForm" class="space-y-4">
          <div class="flex items-center justify-between py-3 border-b border-gray-200">
            <div>
              <p class="font-medium text-gray-900">Email Notifications</p>
              <p class="text-sm text-gray-500">Receive notifications via email</p>
            </div>
            <label class="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                formControlName="emailNotifications"
                class="sr-only peer"
              />
              <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>

          <div class="flex items-center justify-between py-3 border-b border-gray-200">
            <div>
              <p class="font-medium text-gray-900">Push Notifications</p>
              <p class="text-sm text-gray-500">Receive push notifications in browser</p>
            </div>
            <label class="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                formControlName="pushNotifications"
                class="sr-only peer"
              />
              <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>

          <div class="flex items-center justify-between py-3">
            <div>
              <p class="font-medium text-gray-900">SMS Notifications</p>
              <p class="text-sm text-gray-500">Receive notifications via SMS</p>
            </div>
            <label class="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                formControlName="smsNotifications"
                class="sr-only peer"
              />
              <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>

          <div class="flex justify-end pt-4 border-t">
            <button
              type="button"
              (click)="saveSettings()"
              [disabled]="settingsForm.invalid || savingSettings()"
              class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              Save Notification Settings
            </button>
          </div>
        </form>
      </div>

      <!-- Security Section -->
      <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 class="text-lg font-semibold text-gray-900 mb-6">Security</h3>
        
        <!-- Two-Factor Authentication -->
        <div class="mb-6 pb-6 border-b border-gray-200">
          <div class="flex items-center justify-between">
            <div>
              <p class="font-medium text-gray-900">Two-Factor Authentication</p>
              <p class="text-sm text-gray-500">Add an extra layer of security to your account</p>
            </div>
            <label class="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                [checked]="settingsForm.get('twoFactorEnabled')?.value"
                (change)="toggleTwoFactor($event)"
                class="sr-only peer"
              />
              <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>
        </div>

        <!-- Change Password -->
        <div>
          <h4 class="font-medium text-gray-900 mb-4">Change Password</h4>
          <form [formGroup]="passwordForm" (ngSubmit)="changePassword()" class="space-y-4">
            <div>
              <label for="currentPassword" class="block text-sm font-medium text-gray-700 mb-2">
                Current Password
              </label>
              <input
                id="currentPassword"
                type="password"
                formControlName="currentPassword"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                [class.border-red-500]="passwordForm.get('currentPassword')?.invalid && passwordForm.get('currentPassword')?.touched"
              />
            </div>

            <div>
              <label for="newPassword" class="block text-sm font-medium text-gray-700 mb-2">
                New Password
              </label>
              <input
                id="newPassword"
                type="password"
                formControlName="newPassword"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                [class.border-red-500]="passwordForm.get('newPassword')?.invalid && passwordForm.get('newPassword')?.touched"
              />
              @if (passwordForm.get('newPassword')?.invalid && passwordForm.get('newPassword')?.touched) {
                <p class="mt-1 text-sm text-red-600">Password must be at least 8 characters</p>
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
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                [class.border-red-500]="passwordForm.hasError('passwordMismatch') && passwordForm.get('confirmPassword')?.touched"
              />
              @if (passwordForm.hasError('passwordMismatch') && passwordForm.get('confirmPassword')?.touched) {
                <p class="mt-1 text-sm text-red-600">Passwords do not match</p>
              }
            </div>

            <div class="flex justify-end">
              <button
                type="submit"
                [disabled]="passwordForm.invalid || changingPassword()"
                class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
              >
                @if (changingPassword()) {
                  <span class="flex items-center">
                    <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Changing...
                  </span>
                } @else {
                  Change Password
                }
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [``]
})
export class SettingsFormComponent {
  @Input() user: UserModule | null = null;
  @Input() savingSettings = signal(false);
  @Input() changingPassword = signal(false);
  @Output() settingsSave = new EventEmitter<UpdateUserSettingsDto>();
  @Output() passwordChange = new EventEmitter<ChangePasswordDto>();
  @Output() twoFactorToggle = new EventEmitter<boolean>();

  settingsForm: FormGroup;
  passwordForm: FormGroup;

  themes = [
    { value: 'light', label: 'Light', icon: 'M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z' },
    { value: 'dark', label: 'Dark', icon: 'M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z' },
    { value: 'system', label: 'System', icon: 'M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z' }
  ];

  constructor(private fb: FormBuilder) {
    this.settingsForm = this.fb.group({
      theme: ['system'],
      language: ['en'],
      timezone: ['America/New_York'],
      emailNotifications: [true],
      pushNotifications: [true],
      smsNotifications: [false],
      twoFactorEnabled: [false]
    });

    this.passwordForm = this.fb.group({
      currentPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required]
    }, { validators: this.passwordMatchValidator });

    effect(() => {
      if (this.user) {
        this.settingsForm.patchValue({
          theme: this.user.theme || 'system',
          language: this.user.language || 'en',
          timezone: this.user.timezone || 'America/New_York',
          emailNotifications: this.user.emailNotifications,
          pushNotifications: this.user.pushNotifications,
          smsNotifications: this.user.smsNotifications,
          twoFactorEnabled: this.user.twoFactorEnabled
        });
      }
    });
  }

  passwordMatchValidator(form: FormGroup) {
    const newPassword = form.get('newPassword')?.value;
    const confirmPassword = form.get('confirmPassword')?.value;
    return newPassword === confirmPassword ? null : { passwordMismatch: true };
  }

  saveSettings() {
    if (this.settingsForm.valid) {
      const formValue = this.settingsForm.value;
      const updateData: UpdateUserSettingsDto = {
        theme: formValue.theme,
        language: formValue.language,
        timezone: formValue.timezone,
        emailNotifications: formValue.emailNotifications,
        pushNotifications: formValue.pushNotifications,
        smsNotifications: formValue.smsNotifications
      };
      this.settingsSave.emit(updateData);
    }
  }

  changePassword() {
    if (this.passwordForm.valid) {
      const formValue = this.passwordForm.value;
      const passwordData: ChangePasswordDto = {
        currentPassword: formValue.currentPassword,
        newPassword: formValue.newPassword,
        confirmPassword: formValue.confirmPassword
      };
      this.passwordChange.emit(passwordData);
      this.passwordForm.reset();
    }
  }

  toggleTwoFactor(event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
    this.twoFactorToggle.emit(checked);
  }
}