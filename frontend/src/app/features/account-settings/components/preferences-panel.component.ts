import { Component, inject, signal, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserPreferences, UpdatePreferencesRequest } from '../models/account-settings.model';

@Component({
  selector: 'app-preferences-panel',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="bg-white rounded-lg shadow-sm p-6">
      <div class="mb-6">
        <h2 class="text-xl font-semibold text-gray-900">Preferences</h2>
        <p class="mt-1 text-sm text-gray-500">Customize your experience</p>
      </div>

      <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-6">
        <!-- Theme Selection -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-3">Theme</label>
          <div class="grid grid-cols-3 gap-4">
            @for (theme of themes; track theme.value) {
              <label
                class="relative flex flex-col items-center p-4 border-2 rounded-lg cursor-pointer transition-all"
                [class.border-blue-600]="form.get('theme')?.value === theme.value"
                [class.bg-blue-50]="form.get('theme')?.value === theme.value"
                [class.border-gray-200]="form.get('theme')?.value !== theme.value"
                [class.hover:border-gray-300]="form.get('theme')?.value !== theme.value"
              >
                <input
                  type="radio"
                  formControlName="theme"
                  [value]="theme.value"
                  class="sr-only"
                >
                <div class="text-3xl mb-2">{{ theme.icon }}</div>
                <span class="text-sm font-medium text-gray-900">{{ theme.label }}</span>
                @if (form.get('theme')?.value === theme.value) {
                  <div class="absolute top-2 right-2 w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center">
                    <svg class="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
                    </svg>
                  </div>
                }
              </label>
            }
          </div>
        </div>

        <!-- Language Selection -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Language</label>
          <select
            formControlName="language"
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            @for (lang of languages; track lang.value) {
              <option [value]="lang.value">{{ lang.label }}</option>
            }
          </select>
        </div>

        <!-- Timezone Selection -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Timezone</label>
          <select
            formControlName="timezone"
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            @for (tz of timezones; track tz.value) {
              <option [value]="tz.value">{{ tz.label }}</option>
            }
          </select>
        </div>

        <!-- Date Format -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Date Format</label>
          <div class="space-y-2">
            @for (format of dateFormats; track format.value) {
              <label class="flex items-center space-x-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                [class.border-blue-600]="form.get('dateFormat')?.value === format.value"
                [class.bg-blue-50]="form.get('dateFormat')?.value === format.value">
                <input
                  type="radio"
                  formControlName="dateFormat"
                  [value]="format.value"
                  class="w-4 h-4 text-blue-600 focus:ring-blue-500"
                >
                <div class="flex-1">
                  <div class="text-sm font-medium text-gray-900">{{ format.label }}</div>
                  <div class="text-xs text-gray-500">{{ format.example }}</div>
                </div>
              </label>
            }
          </div>
        </div>

        <!-- Time Format -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Time Format</label>
          <div class="grid grid-cols-2 gap-4">
            @for (format of timeFormats; track format.value) {
              <label
                class="flex items-center justify-center p-4 border-2 rounded-lg cursor-pointer transition-all"
                [class.border-blue-600]="form.get('timeFormat')?.value === format.value"
                [class.bg-blue-50]="form.get('timeFormat')?.value === format.value"
                [class.border-gray-200]="form.get('timeFormat')?.value !== format.value"
              >
                <input
                  type="radio"
                  formControlName="timeFormat"
                  [value]="format.value"
                  class="sr-only"
                >
                <div class="text-center">
                  <div class="text-sm font-medium text-gray-900">{{ format.label }}</div>
                  <div class="text-xs text-gray-500 mt-1">{{ format.example }}</div>
                </div>
              </label>
            }
          </div>
        </div>

        @if (error()) {
          <div class="p-4 bg-red-50 border border-red-200 rounded-lg">
            <p class="text-sm text-red-600">{{ error() }}</p>
          </div>
        }

        @if (success()) {
          <div class="p-4 bg-green-50 border border-green-200 rounded-lg">
            <p class="text-sm text-green-600">Preferences saved successfully!</p>
          </div>
        }

        <div class="flex justify-end space-x-3 pt-4 border-t">
          <button
            type="button"
            (click)="onReset()"
            class="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Reset
          </button>
          <button
            type="submit"
            [disabled]="form.invalid || saving()"
            class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
          >
            @if (saving()) {
              <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              <span>Saving...</span>
            } @else {
              <span>Save Preferences</span>
            }
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [`:host { display: block; }`]
})
export class PreferencesPanelComponent {
  private fb = inject(FormBuilder);

  preferences = input<UserPreferences | null>(null);
  saving = input<boolean>(false);
  error = signal<string | null>(null);
  success = signal(false);

  save = output<UpdatePreferencesRequest>();

  themes = [
    { value: 'light', label: 'Light', icon: '☀️' },
    { value: 'dark', label: 'Dark', icon: '🌙' },
    { value: 'system', label: 'System', icon: '💻' }
  ];

  languages = [
    { value: 'en', label: 'English' },
    { value: 'es', label: 'Español' },
    { value: 'fr', label: 'Français' },
    { value: 'de', label: 'Deutsch' },
    { value: 'ja', label: '日本語' },
    { value: 'zh', label: '中文' }
  ];

  timezones = [
    { value: 'America/New_York', label: 'Eastern Time (ET)' },
    { value: 'America/Chicago', label: 'Central Time (CT)' },
    { value: 'America/Denver', label: 'Mountain Time (MT)' },
    { value: 'America/Los_Angeles', label: 'Pacific Time (PT)' },
    { value: 'Europe/London', label: 'London (GMT)' },
    { value: 'Europe/Paris', label: 'Paris (CET)' },
    { value: 'Asia/Tokyo', label: 'Tokyo (JST)' },
    { value: 'Asia/Shanghai', label: 'Shanghai (CST)' },
    { value: 'Australia/Sydney', label: 'Sydney (AEDT)' }
  ];

  dateFormats = [
    { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY', example: '12/31/2024' },
    { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY', example: '31/12/2024' },
    { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD', example: '2024-12-31' },
    { value: 'DD MMM YYYY', label: 'DD MMM YYYY', example: '31 Dec 2024' }
  ];

  timeFormats = [
    { value: '12h', label: '12-hour', example: '2:30 PM' },
    { value: '24h', label: '24-hour', example: '14:30' }
  ];

  form = this.fb.group({
    theme: ['system', Validators.required],
    language: ['en', Validators.required],
    timezone: ['America/New_York', Validators.required],
    dateFormat: ['MM/DD/YYYY', Validators.required],
    timeFormat: ['12h', Validators.required]
  });

  ngOnInit() {
    if (this.preferences()) {
      this.form.patchValue(this.preferences()!);
    }
  }

  onSubmit() {
    if (this.form.valid) {
      this.error.set(null);
      this.success.set(false);
      this.save.emit(this.form.value as UpdatePreferencesRequest);
      
      setTimeout(() => {
        this.success.set(true);
        setTimeout(() => this.success.set(false), 3000);
      }, 500);
    }
  }

  onReset() {
    if (this.preferences()) {
      this.form.patchValue(this.preferences()!);
    } else {
      this.form.reset({
        theme: 'system',
        language: 'en',
        timezone: 'America/New_York',
        dateFormat: 'MM/DD/YYYY',
        timeFormat: '12h'
      });
    }
    this.error.set(null);
    this.success.set(false);
  }
}