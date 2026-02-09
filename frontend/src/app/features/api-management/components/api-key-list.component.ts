import { Component, inject, signal, OnInit, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiManagementService } from '../api-management.service';
import { ApiKey } from '../models/api-management.model';

@Component({
  selector: 'app-api-key-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white rounded-lg shadow-md">
      <div class="p-6 border-b border-gray-200">
        <h3 class="text-xl font-semibold">API Keys</h3>
        <p class="text-sm text-gray-600 mt-1">Manage your API keys and access tokens</p>
      </div>

      @if (loading()) {
        <div class="p-8 text-center">
          <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p class="mt-2 text-gray-600">Loading API keys...</p>
        </div>
      } @else if (error()) {
        <div class="p-6">
          <div class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {{ error() }}
          </div>
        </div>
      } @else if (apiKeys().length === 0) {
        <div class="p-8 text-center">
          <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
          </svg>
          <h3 class="mt-2 text-sm font-medium text-gray-900">No API keys</h3>
          <p class="mt-1 text-sm text-gray-500">Get started by creating a new API key.</p>
        </div>
      } @else {
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Environment</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Key</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Usage</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Used</th>
                <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              @for (key of apiKeys(); track key.id) {
                <tr class="hover:bg-gray-50">
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm font-medium text-gray-900">{{ key.name }}</div>
                    <div class="text-xs text-gray-500">{{ key.permissions.length }} permissions</div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <span [class]="getEnvironmentClass(key.environment)">
                      {{ key.environment }}
                    </span>
                  </td>
                  <td class="px-6 py-4">
                    <div class="flex items-center gap-2">
                      <code class="text-xs bg-gray-100 px-2 py-1 rounded">{{ maskKey(key.key) }}</code>
                      <button
                        (click)="copyKey(key.key)"
                        class="text-gray-400 hover:text-gray-600"
                        title="Copy key"
                      >
                        <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      </button>
                    </div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <span [class]="getStatusClass(key.status)">
                      {{ key.status }}
                    </span>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {{ key.usageCount.toLocaleString() }}
                    @if (key.rateLimit) {
                      <div class="text-xs text-gray-500">Limit: {{ key.rateLimit }}/min</div>
                    }
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {{ key.lastUsed ? formatDate(key.lastUsed) : 'Never' }}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div class="flex justify-end gap-2">
                      @if (key.status === 'active') {
                        <button
                          (click)="regenerateKey(key.id)"
                          class="text-blue-600 hover:text-blue-900"
                          title="Regenerate"
                        >
                          <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                          </svg>
                        </button>
                      }
                      <button
                        (click)="revokeKey(key.id)"
                        [disabled]="key.status === 'revoked'"
                        class="text-red-600 hover:text-red-900 disabled:text-gray-400 disabled:cursor-not-allowed"
                        title="Revoke"
                      >
                        <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class ApiKeyListComponent implements OnInit {
  private service = inject(ApiManagementService);
  
  apiKeys = signal<ApiKey[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);

  keyRevoked = output<string>();
  keyRegenerated = output<string>();

  async ngOnInit() {
    await this.loadApiKeys();
  }

  async loadApiKeys() {
    this.loading.set(true);
    this.error.set(null);

    try {
      const keys = await this.service.getApiKeys();
      this.apiKeys.set(keys);
    } catch (err: any) {
      this.error.set(err.message || 'Failed to load API keys');
    } finally {
      this.loading.set(false);
    }
  }

  maskKey(key: string): string {
    if (key.length <= 8) return key;
    return `${key.substring(0, 4)}...${key.substring(key.length - 4)}`;
  }

  async copyKey(key: string) {
    try {
      await navigator.clipboard.writeText(key);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  }

  async regenerateKey(id: string) {
    if (!confirm('Are you sure you want to regenerate this API key? The old key will stop working immediately.')) {
      return;
    }

    try {
      await this.service.regenerateApiKey(id);
      this.keyRegenerated.emit(id);
      await this.loadApiKeys();
    } catch (err: any) {
      this.error.set(err.message || 'Failed to regenerate API key');
    }
  }

  async revokeKey(id: string) {
    if (!confirm('Are you sure you want to revoke this API key? This action cannot be undone.')) {
      return;
    }

    try {
      await this.service.revokeApiKey(id);
      this.keyRevoked.emit(id);
      await this.loadApiKeys();
    } catch (err: any) {
      this.error.set(err.message || 'Failed to revoke API key');
    }
  }

  getEnvironmentClass(environment: string): string {
    const classes = 'px-2 py-1 text-xs font-medium rounded-full';
    switch (environment) {
      case 'production':
        return `${classes} bg-red-100 text-red-800`;
      case 'staging':
        return `${classes} bg-yellow-100 text-yellow-800`;
      case 'development':
        return `${classes} bg-blue-100 text-blue-800`;
      default:
        return `${classes} bg-gray-100 text-gray-800`;
    }
  }

  getStatusClass(status: string): string {
    const classes = 'px-2 py-1 text-xs font-medium rounded-full';
    switch (status) {
      case 'active':
        return `${classes} bg-green-100 text-green-800`;
      case 'revoked':
        return `${classes} bg-red-100 text-red-800`;
      case 'expired':
        return `${classes} bg-gray-100 text-gray-800`;
      default:
        return `${classes} bg-gray-100 text-gray-800`;
    }
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}