import { Component, inject, signal, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiManagementService } from '../api-management.service';
import { CreateApiKeyRequest } from '../models/api-management.model';

@Component({
  selector: 'app-api-key-generator',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="bg-white rounded-lg shadow-md p-6">
      <h3 class="text-xl font-semibold mb-4">Generate New API Key</h3>
      
      @if (error()) {
        <div class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
          {{ error() }}
        </div>
      }

      @if (generatedKey()) {
        <div class="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
          <div class="flex items-start justify-between mb-2">
            <div class="flex-1">
              <p class="text-sm text-green-800 font-medium mb-2">API Key Generated Successfully!</p>
              <div class="bg-white border border-green-300 rounded p-3 font-mono text-sm break-all">
                {{ generatedKey() }}
              </div>
            </div>
            <button
              (click)="copyToClipboard()"
              class="ml-3 px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
            >
              {{ copied() ? 'Copied!' : 'Copy' }}
            </button>
          </div>
          <p class="text-xs text-green-700 mt-2">⚠️ Save this key securely. You won't be able to see it again.</p>
        </div>
      }

      <form (ngSubmit)="generateKey()" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            Key Name *
          </label>
          <input
            type="text"
            [(ngModel)]="formData.name"
            name="name"
            required
            placeholder="e.g., Production API Key"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            Environment *
          </label>
          <select
            [(ngModel)]="formData.environment"
            name="environment"
            required
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="development">Development</option>
            <option value="staging">Staging</option>
            <option value="production">Production</option>
          </select>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">
            Permissions *
          </label>
          <div class="space-y-2">
            @for (permission of availablePermissions; track permission) {
              <label class="flex items-center">
                <input
                  type="checkbox"
                  [checked]="formData.permissions.includes(permission)"
                  (change)="togglePermission(permission)"
                  class="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span class="ml-2 text-sm text-gray-700">{{ permission }}</span>
              </label>
            }
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            Rate Limit (requests/minute)
          </label>
          <input
            type="number"
            [(ngModel)]="formData.rateLimit"
            name="rateLimit"
            min="1"
            placeholder="e.g., 1000"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            Expiration Date (Optional)
          </label>
          <input
            type="date"
            [(ngModel)]="expirationDate"
            name="expirationDate"
            [min]="minDate"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div class="flex gap-3 pt-4">
          <button
            type="submit"
            [disabled]="loading() || !isFormValid()"
            class="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {{ loading() ? 'Generating...' : 'Generate API Key' }}
          </button>
          <button
            type="button"
            (click)="resetForm()"
            class="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
          >
            Reset
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class ApiKeyGeneratorComponent {
  private service = inject(ApiManagementService);
  
  loading = signal(false);
  error = signal<string | null>(null);
  generatedKey = signal<string | null>(null);
  copied = signal(false);

  keyGenerated = output<void>();

  availablePermissions = [
    'read:all',
    'write:all',
    'delete:all',
    'read:users',
    'write:users',
    'read:data',
    'write:data'
  ];

  formData: CreateApiKeyRequest = {
    name: '',
    environment: 'development',
    permissions: [],
    rateLimit: undefined
  };

  expirationDate = '';
  minDate = new Date().toISOString().split('T')[0];

  togglePermission(permission: string) {
    const index = this.formData.permissions.indexOf(permission);
    if (index > -1) {
      this.formData.permissions.splice(index, 1);
    } else {
      this.formData.permissions.push(permission);
    }
  }

  isFormValid(): boolean {
    return !!this.formData.name && this.formData.permissions.length > 0;
  }

  async generateKey() {
    if (!this.isFormValid()) return;

    this.loading.set(true);
    this.error.set(null);
    this.generatedKey.set(null);

    try {
      const request: CreateApiKeyRequest = {
        ...this.formData,
        expiresAt: this.expirationDate ? new Date(this.expirationDate) : undefined
      };

      const result = await this.service.createApiKey(request);
      this.generatedKey.set(result.key);
      this.keyGenerated.emit();
      
      // Reset form after successful generation
      setTimeout(() => {
        this.resetForm();
      }, 5000);
    } catch (err: any) {
      this.error.set(err.message || 'Failed to generate API key');
    } finally {
      this.loading.set(false);
    }
  }

  async copyToClipboard() {
    const key = this.generatedKey();
    if (!key) return;

    try {
      await navigator.clipboard.writeText(key);
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  }

  resetForm() {
    this.formData = {
      name: '',
      environment: 'development',
      permissions: [],
      rateLimit: undefined
    };
    this.expirationDate = '';
    this.error.set(null);
    this.generatedKey.set(null);
  }
}