import { Component, inject, signal, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiAccessService } from '../api-access.service';
import { CreateApiKeyRequest, ApiKey } from '../models/api-access.model';

@Component({
  selector: 'app-api-key-generator',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="bg-white rounded-lg shadow-md p-6">
      <h3 class="text-xl font-semibold text-gray-900 mb-4">Generate New API Key</h3>
      
      <form (ngSubmit)="generateKey()" class="space-y-4">
        <div>
          <label for="keyName" class="block text-sm font-medium text-gray-700 mb-1">
            Key Name *
          </label>
          <input
            type="text"
            id="keyName"
            [(ngModel)]="keyName"
            name="keyName"
            required
            placeholder="e.g., Production API Key"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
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
                  [value]="permission"
                  (change)="togglePermission(permission)"
                  [checked]="selectedPermissions().includes(permission)"
                  class="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span class="ml-2 text-sm text-gray-700">{{ permission }}</span>
              </label>
            }
          </div>
        </div>

        <div>
          <label for="expiresIn" class="block text-sm font-medium text-gray-700 mb-1">
            Expires In (Days)
          </label>
          <select
            id="expiresIn"
            [(ngModel)]="expiresInDays"
            name="expiresIn"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option [ngValue]="null">Never</option>
            <option [ngValue]="30">30 days</option>
            <option [ngValue]="90">90 days</option>
            <option [ngValue]="180">180 days</option>
            <option [ngValue]="365">1 year</option>
          </select>
        </div>

        @if (error()) {
          <div class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {{ error() }}
          </div>
        }

        @if (generatedKey()) {
          <div class="bg-green-50 border border-green-200 rounded-lg p-4">
            <p class="text-sm font-medium text-green-800 mb-2">API Key Generated Successfully!</p>
            <div class="bg-white border border-green-300 rounded p-3 font-mono text-sm break-all">
              {{ generatedKey()?.key }}
            </div>
            <p class="text-xs text-green-700 mt-2">
              ⚠️ Save this key now. You won't be able to see it again!
            </p>
          </div>
        }

        <div class="flex gap-3">
          <button
            type="submit"
            [disabled]="loading() || !keyName || selectedPermissions().length === 0"
            class="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            @if (loading()) {
              <span class="flex items-center justify-center">
                <svg class="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Generating...
              </span>
            } @else {
              Generate API Key
            }
          </button>
          
          @if (generatedKey()) {
            <button
              type="button"
              (click)="copyToClipboard()"
              class="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
            >
              {{ copied() ? '✓ Copied' : 'Copy Key' }}
            </button>
          }
        </div>
      </form>
    </div>
  `,
  styles: [`:host { display: block; }`]
})
export class ApiKeyGeneratorComponent {
  private service = inject(ApiAccessService);
  
  keyName = '';
  expiresInDays: number | null = null;
  selectedPermissions = signal<string[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);
  generatedKey = signal<ApiKey | null>(null);
  copied = signal(false);
  
  keyGenerated = output<ApiKey>();
  
  availablePermissions = [
    'read:data',
    'write:data',
    'delete:data',
    'read:users',
    'write:users',
    'admin:all'
  ];
  
  togglePermission(permission: string) {
    const current = this.selectedPermissions();
    if (current.includes(permission)) {
      this.selectedPermissions.set(current.filter(p => p !== permission));
    } else {
      this.selectedPermissions.set([...current, permission]);
    }
  }
  
  async generateKey() {
    if (!this.keyName || this.selectedPermissions().length === 0) {
      return;
    }
    
    this.loading.set(true);
    this.error.set(null);
    this.generatedKey.set(null);
    
    try {
      const request: CreateApiKeyRequest = {
        name: this.keyName,
        permissions: this.selectedPermissions(),
        expiresInDays: this.expiresInDays ?? undefined
      };
      
      const key = await this.service.createApiKey(request);
      this.generatedKey.set(key);
      this.keyGenerated.emit(key);
      
      // Reset form
      this.keyName = '';
      this.selectedPermissions.set([]);
      this.expiresInDays = null;
    } catch (err: any) {
      this.error.set(err.message || 'Failed to generate API key');
    } finally {
      this.loading.set(false);
    }
  }
  
  async copyToClipboard() {
    const key = this.generatedKey()?.key;
    if (key) {
      try {
        await navigator.clipboard.writeText(key);
        this.copied.set(true);
        setTimeout(() => this.copied.set(false), 2000);
      } catch (err) {
        console.error('Failed to copy:', err);
      }
    }
  }
}