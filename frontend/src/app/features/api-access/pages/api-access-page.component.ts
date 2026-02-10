import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ApiAccessService } from '../api-access.service';
import {
  ApiKey,
  Webhook,
  ApiDocumentation,
  SdkDownload,
  RateLimit
} from '../models/api-access.model';
import { ApiKeyGeneratorComponent } from '../components/api-key-generator.component';
import { ApiKeyListComponent } from '../components/api-key-list.component';
import { RateLimitDisplayComponent } from '../components/rate-limit-display.component';
import { WebhookConfigFormComponent } from '../components/webhook-config-form.component';
import { ApiDocumentationViewerComponent } from '../components/api-documentation-viewer.component';
import { SdkDownloadLinksComponent } from '../components/sdk-download-links.component';

@Component({
  selector: 'app-api-access-page',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ApiKeyGeneratorComponent,
    ApiKeyListComponent,
    RateLimitDisplayComponent,
    WebhookConfigFormComponent,
    ApiDocumentationViewerComponent,
    SdkDownloadLinksComponent
  ],
  template: `
    <div class="container mx-auto px-4 py-8">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900">API Access & Documentation</h1>
        <p class="mt-2 text-gray-600">
          Manage your API keys, configure webhooks, and explore our API documentation
        </p>
      </div>

      <!-- Tab Navigation -->
      <div class="border-b border-gray-200 mb-6">
        <nav class="-mb-px flex space-x-8">
          @for (tab of tabs; track tab.id) {
            <button
              (click)="activeTab.set(tab.id)"
              [class]="activeTab() === tab.id
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'"
              class="whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors"
            >
              {{ tab.label }}
            </button>
          }
        </nav>
      </div>

      @if (loading()) {
        <div class="flex justify-center items-center py-12">
          <div class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      } @else if (error()) {
        <div class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          <p class="font-medium">Error loading data</p>
          <p class="text-sm mt-1">{{ error() }}</p>
          <button
            (click)="loadData()"
            class="mt-3 text-sm underline hover:no-underline"
          >
            Try again
          </button>
        </div>
      } @else {
        <!-- API Keys Tab -->
        @if (activeTab() === 'keys') {
          <div class="space-y-6">
            <app-api-key-generator
              (keyGenerated)="onKeyGenerated($event)"
            />
            
            <app-api-key-list
              [keys]="apiKeys()"
              [loading]="keysLoading()"
              (keyRevoked)="onKeyRevoked($event)"
              (keyRegenerated)="onKeyRegenerated($event)"
              (viewRateLimit)="onViewRateLimit($event)"
            />
            
            @if (selectedKeyRateLimit()) {
              <app-rate-limit-display
                [rateLimit]="selectedKeyRateLimit()"
              />
            }
          </div>
        }

        <!-- Webhooks Tab -->
        @if (activeTab() === 'webhooks') {
          <div class="space-y-6">
            @if (!showWebhookForm()) {
              <div class="flex justify-end">
                <button
                  (click)="showWebhookForm.set(true)"
                  class="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
                >
                  + Create Webhook
                </button>
              </div>
            }
            
            @if (showWebhookForm()) {
              <app-webhook-config-form
                [webhook]="editingWebhook()"
                (webhookSaved)="onWebhookSaved($event)"
                (cancelled)="onWebhookFormCancelled()"
              />
            }
            
            <!-- Webhooks List -->
            <div class="bg-white rounded-lg shadow-md overflow-hidden">
              <div class="px-6 py-4 border-b border-gray-200">
                <h3 class="text-xl font-semibold text-gray-900">Configured Webhooks</h3>
              </div>
              
              @if (webhooks().length === 0) {
                <div class="p-8 text-center text-gray-500">
                  <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  <p class="mt-2">No webhooks configured</p>
                  <p class="text-sm">Create your first webhook to receive real-time events</p>
                </div>
              } @else {
                <div class="divide-y divide-gray-200">
                  @for (webhook of webhooks(); track webhook.id) {
                    <div class="p-6 hover:bg-gray-50">
                      <div class="flex items-start justify-between">
                        <div class="flex-1">
                          <div class="flex items-center gap-3">
                            <code class="text-sm font-mono text-gray-900">{{ webhook.url }}</code>
                            <span [class]="webhook.active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'" class="px-2 py-1 text-xs font-semibold rounded">
                              {{ webhook.active ? 'Active' : 'Inactive' }}
                            </span>
                          </div>
                          <div class="mt-2 flex flex-wrap gap-2">
                            @for (event of webhook.events; track event) {
                              <span class="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded">
                                {{ event }}
                              </span>
                            }
                          </div>
                          <p class="mt-2 text-xs text-gray-500">
                            Created: {{ formatDate(webhook.createdAt) }}
                            @if (webhook.lastTriggeredAt) {
                              • Last triggered: {{ formatDate(webhook.lastTriggeredAt) }}
                            }
                          </p>
                        </div>
                        <div class="flex gap-2 ml-4">
                          <button
                            (click)="editWebhook(webhook)"
                            class="text-blue-600 hover:text-blue-900"
                            title="Edit webhook"
                          >
                            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                          <button
                            (click)="deleteWebhook(webhook)"
                            class="text-red-600 hover:text-red-900"
                            title="Delete webhook"
                          >
                            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    </div>
                  }
                </div>
              }
            </div>
          </div>
        }

        <!-- Documentation Tab -->
        @if (activeTab() === 'documentation') {
          <app-api-documentation-viewer
            [documentation]="documentation()"
          />
        }

        <!-- SDKs Tab -->
        @if (activeTab() === 'sdks') {
          <app-sdk-download-links
            [sdks]="sdks()"
          />
        }
      }
    </div>
  `,
  styles: [`:host { display: block; }`]
})
export class ApiAccessPageComponent implements OnInit {
  private service = inject(ApiAccessService);
  
  activeTab = signal<string>('keys');
  loading = signal(false);
  keysLoading = signal(false);
  error = signal<string | null>(null);
  
  apiKeys = signal<ApiKey[]>([]);
  webhooks = signal<Webhook[]>([]);
  documentation = signal<ApiDocumentation | null>(null);
  sdks = signal<SdkDownload[]>([]);
  selectedKeyRateLimit = signal<RateLimit | null>(null);
  
  showWebhookForm = signal(false);
  editingWebhook = signal<Webhook | null>(null);
  
  tabs = [
    { id: 'keys', label: 'API Keys' },
    { id: 'webhooks', label: 'Webhooks' },
    { id: 'documentation', label: 'Documentation' },
    { id: 'sdks', label: 'SDKs' }
  ];
  
  async ngOnInit() {
    await this.loadData();
  }
  
  async loadData() {
    this.loading.set(true);
    this.error.set(null);
    
    try {
      await Promise.all([
        this.loadApiKeys(),
        this.loadWebhooks(),
        this.loadDocumentation(),
        this.loadSdks()
      ]);
    } catch (err: any) {
      this.error.set(err.message || 'Failed to load data');
    } finally {
      this.loading.set(false);
    }
  }
  
  async loadApiKeys() {
    this.keysLoading.set(true);
    try {
      const keys = await this.service.getApiKeys();
      this.apiKeys.set(keys);
    } finally {
      this.keysLoading.set(false);
    }
  }
  
  async loadWebhooks() {
    const webhooks = await this.service.getWebhooks();
    this.webhooks.set(webhooks);
  }
  
  async loadDocumentation() {
    const docs = await this.service.getDocumentation();
    this.documentation.set(docs);
  }
  
  async loadSdks() {
    const sdks = await this.service.getSdkDownloads();
    this.sdks.set(sdks);
  }
  
  async onKeyGenerated(key: ApiKey) {
    await this.loadApiKeys();
  }
  
  async onKeyRevoked(key: ApiKey) {
    try {
      await this.service.revokeApiKey(key.id);
      await this.loadApiKeys();
    } catch (err: any) {
      alert('Failed to revoke API key: ' + err.message);
    }
  }
  
  async onKeyRegenerated(key: ApiKey) {
    try {
      await this.service.regenerateApiKey(key.id);
      await this.loadApiKeys();
    } catch (err: any) {
      alert('Failed to regenerate API key: ' + err.message);
    }
  }
  
  async onViewRateLimit(key: ApiKey) {
    try {
      const keyWithRateLimit = await this.service.getRateLimitStatus(key.id);
      this.selectedKeyRateLimit.set(keyWithRateLimit.rateLimit);
    } catch (err: any) {
      alert('Failed to load rate limit: ' + err.message);
    }
  }
  
  async onWebhookSaved(webhook: Webhook) {
    this.showWebhookForm.set(false);
    this.editingWebhook.set(null);
    await this.loadWebhooks();
  }
  
  onWebhookFormCancelled() {
    this.showWebhookForm.set(false);
    this.editingWebhook.set(null);
  }
  
  editWebhook(webhook: Webhook) {
    this.editingWebhook.set(webhook);
    this.showWebhookForm.set(true);
  }
  
  async deleteWebhook(webhook: Webhook) {
    if (confirm(`Are you sure you want to delete the webhook for ${webhook.url}?`)) {
      try {
        await this.service.deleteWebhook(webhook.id);
        await this.loadWebhooks();
      } catch (err: any) {
        alert('Failed to delete webhook: ' + err.message);
      }
    }
  }
  
  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}