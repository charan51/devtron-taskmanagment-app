import { Component, input, output, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { IntegrationMarketplace, IntegrationConfig } from '../models/integration-marketplace.model';

@Component({
  selector: 'app-integration-config-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="bg-white rounded-lg shadow-lg p-6">
      <div class="flex items-center justify-between mb-6">
        <div>
          <h2 class="text-2xl font-bold text-gray-900">Configure {{ integration()?.name }}</h2>
          <p class="text-gray-600 mt-1">Set up your integration credentials and settings</p>
        </div>
        <button (click)="close.emit()"
                class="text-gray-400 hover:text-gray-600 transition-colors">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
          </svg>
        </button>
      </div>

      <form [formGroup]="configForm" (ngSubmit)="onSubmit()" class="space-y-6">
        <!-- API Key -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">
            API Key <span class="text-red-500">*</span>
          </label>
          <input type="text"
                 formControlName="apiKey"
                 class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                 placeholder="Enter your API key">
          @if (configForm.get('apiKey')?.invalid && configForm.get('apiKey')?.touched) {
            <p class="mt-1 text-sm text-red-600">API Key is required</p>
          }
        </div>

        <!-- API Secret -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">
            API Secret
          </label>
          <input type="password"
                 formControlName="apiSecret"
                 class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                 placeholder="Enter your API secret (optional)">
        </div>

        <!-- Webhook Secret -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">
            Webhook Secret
          </label>
          <input type="password"
                 formControlName="webhookSecret"
                 class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                 placeholder="Enter webhook secret (optional)">
          <p class="mt-1 text-sm text-gray-500">Used to verify webhook requests from the integration</p>
        </div>

        <!-- Active Toggle -->
        <div class="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div>
            <label class="text-sm font-medium text-gray-700">Active Status</label>
            <p class="text-sm text-gray-500">Enable or disable this integration</p>
          </div>
          <button type="button"
                  (click)="toggleActive()"
                  [class]="configForm.get('isActive')?.value ? 'bg-blue-600' : 'bg-gray-300'"
                  class="relative inline-flex h-6 w-11 items-center rounded-full transition-colors">
            <span [class]="configForm.get('isActive')?.value ? 'translate-x-6' : 'translate-x-1'"
                  class="inline-block h-4 w-4 transform rounded-full bg-white transition-transform"></span>
          </button>
        </div>

        <!-- Custom Settings -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">
            Custom Settings (JSON)
          </label>
          <textarea formControlName="customSettings"
                    rows="6"
                    class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
                    placeholder='{\n  "setting1": "value1",\n  "setting2": "value2"\n}'></textarea>
          @if (jsonError()) {
            <p class="mt-1 text-sm text-red-600">{{ jsonError() }}</p>
          }
          <p class="mt-1 text-sm text-gray-500">Additional configuration in JSON format</p>
        </div>

        <!-- Error Message -->
        @if (error()) {
          <div class="p-4 bg-red-50 border border-red-200 rounded-lg">
            <div class="flex items-start space-x-3">
              <svg class="w-5 h-5 text-red-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              <p class="text-sm text-red-800">{{ error() }}</p>
            </div>
          </div>
        }

        <!-- Action Buttons -->
        <div class="flex space-x-3 pt-4 border-t border-gray-200">
          <button type="button"
                  (click)="onTestConnection()"
                  [disabled]="loading() || configForm.invalid"
                  class="px-6 py-2 border-2 border-blue-600 text-blue-600 hover:bg-blue-50 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
            @if (testing()) {
              <span class="flex items-center space-x-2">
                <svg class="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Testing...</span>
              </span>
            } @else {
              <span>Test Connection</span>
            }
          </button>
          
          <button type="submit"
                  [disabled]="loading() || configForm.invalid"
                  class="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
            @if (loading()) {
              <span class="flex items-center justify-center space-x-2">
                <svg class="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Saving...</span>
              </span>
            } @else {
              <span>Save Configuration</span>
            }
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class IntegrationConfigFormComponent {
  integration = input<IntegrationMarketplace | null>(null);
  config = input<IntegrationConfig | null>(null);
  
  close = output<void>();
  save = output<any>();
  testConnection = output<void>();

  configForm: FormGroup;
  loading = signal(false);
  testing = signal(false);
  error = signal<string | null>(null);
  jsonError = signal<string | null>(null);

  constructor(private fb: FormBuilder) {
    this.configForm = this.fb.group({
      apiKey: ['', Validators.required],
      apiSecret: [''],
      webhookSecret: [''],
      isActive: [true],
      customSettings: ['']
    });

    // Watch for config changes
    effect(() => {
      const cfg = this.config();
      if (cfg) {
        this.configForm.patchValue({
          apiKey: cfg.apiKey || '',
          apiSecret: cfg.apiSecret || '',
          webhookSecret: cfg.webhookSecret || '',
          isActive: cfg.isActive,
          customSettings: cfg.customSettings ? JSON.stringify(cfg.customSettings, null, 2) : ''
        });
      }
    });

    // Validate JSON on change
    this.configForm.get('customSettings')?.valueChanges.subscribe(value => {
      if (value) {
        try {
          JSON.parse(value);
          this.jsonError.set(null);
        } catch (e) {
          this.jsonError.set('Invalid JSON format');
        }
      } else {
        this.jsonError.set(null);
      }
    });
  }

  toggleActive() {
    const current = this.configForm.get('isActive')?.value;
    this.configForm.patchValue({ isActive: !current });
  }

  onSubmit() {
    if (this.configForm.valid && !this.jsonError()) {
      this.loading.set(true);
      this.error.set(null);

      const formValue = this.configForm.value;
      let customSettings = {};
      
      if (formValue.customSettings) {
        try {
          customSettings = JSON.parse(formValue.customSettings);
        } catch (e) {
          this.error.set('Invalid JSON in custom settings');
          this.loading.set(false);
          return;
        }
      }

      const configData = {
        integrationId: this.integration()?.id,
        apiKey: formValue.apiKey,
        apiSecret: formValue.apiSecret || undefined,
        webhookSecret: formValue.webhookSecret || undefined,
        isActive: formValue.isActive,
        customSettings
      };

      this.save.emit(configData);
    }
  }

  onTestConnection() {
    this.testing.set(true);
    this.testConnection.emit();
  }

  setLoading(value: boolean) {
    this.loading.set(value);
  }

  setTesting(value: boolean) {
    this.testing.set(value);
  }

  setError(message: string | null) {
    this.error.set(message);
  }
}