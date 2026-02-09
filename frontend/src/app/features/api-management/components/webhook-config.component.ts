import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiManagementService } from '../api-management.service';
import { Webhook, CreateWebhookRequest } from '../models/api-management.model';

@Component({
  selector: 'app-webhook-config',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6">
      <!-- Create Webhook Form -->
      <div class="bg-white rounded-lg shadow-md p-6">
        <h3 class="text-xl font-semibold mb-4">Create Webhook</h3>
        
        @if (error()) {
          <div class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
            {{ error() }}
          </div>
        }

        @if (success()) {
          <div class="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded mb-4">
            {{ success() }}
          </div>
        }

        <form (ngSubmit)="createWebhook()" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Webhook URL *
            </label>
            <input
              type="url"
              [(ngModel)]="formData.url"
              name="url"
              required
              placeholder="https://your-domain.com/webhook"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Events to Subscribe *
            </label>
            <div class="grid grid-cols-2 gap-2">
              @for (event of availableEvents; track event) {
                <label class="flex items-center">
                  <input
                    type="checkbox"
                    [checked]="formData.events.includes(event)"
                    (change)="toggleEvent(event)"
                    class="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span class="ml-2 text-sm text-gray-700">{{ event }}</span>
                </label>
              }
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Retry Policy
            </label>
            <select
              [(ngModel)]="formData.retryPolicy"
              name="retryPolicy"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="none">None</option>
              <option value="linear">Linear (1, 2, 3 minutes)</option>
              <option value="exponential">Exponential (1, 2, 4, 8 minutes)</option>
            </select>
          </div>

          <button
            type="submit"
            [disabled]="loading() || !isFormValid()"
            class="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {{ loading() ? 'Creating...' : 'Create Webhook' }}
          </button>
        </form>
      </div>

      <!-- Webhooks List -->
      <div class="bg-white rounded-lg shadow-md">
        <div class="p-6 border-b border-gray-200">
          <h3 class="text-xl font-semibold">Active Webhooks</h3>
        </div>

        @if (loadingWebhooks()) {
          <div class="p-8 text-center">
            <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        } @else if (webhooks().length === 0) {
          <div class="p-8 text-center text-gray-500">
            <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            <p class="mt-2">No webhooks configured</p>
          </div>
        } @else {
          <div class="divide-y divide-gray-200">
            @for (webhook of webhooks(); track webhook.id) {
              <div class="p-6">
                <div class="flex items-start justify-between">
                  <div class="flex-1">
                    <div class="flex items-center gap-3 mb-2">
                      <code class="text-sm font-mono bg-gray-100 px-2 py-1 rounded">{{ webhook.url }}</code>
                      <span [class]="getStatusBadgeClass(webhook.status)">
                        {{ webhook.status }}
                      </span>
                    </div>
                    <div class="flex flex-wrap gap-2 mb-2">
                      @for (event of webhook.events; track event) {
                        <span class="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">{{ event }}</span>
                      }
                    </div>
                    <div class="text-sm text-gray-600 space-y-1">
                      <div>Retry Policy: <span class="font-medium">{{ webhook.retryPolicy }}</span></div>
                      <div>Last Triggered: <span class="font-medium">{{ webhook.lastTriggered ? formatDate(webhook.lastTriggered) : 'Never' }}</span></div>
                      @if (webhook.failureCount > 0) {
                        <div class="text-red-600">Failures: <span class="font-medium">{{ webhook.failureCount }}</span></div>
                      }
                    </div>
                  </div>
                  <div class="flex gap-2 ml-4">
                    <button
                      (click)="testWebhook(webhook.id)"
                      [disabled]="testingWebhook() === webhook.id"
                      class="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400"
                    >
                      {{ testingWebhook() === webhook.id ? 'Testing...' : 'Test' }}
                    </button>
                    <button
                      (click)="toggleWebhookStatus(webhook)"
                      class="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50"
                    >
                      {{ webhook.status === 'active' ? 'Disable' : 'Enable' }}
                    </button>
                    <button
                      (click)="deleteWebhook(webhook.id)"
                      class="px-3 py-1 text-sm text-red-600 border border-red-300 rounded hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            }
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class WebhookConfigComponent implements OnInit {
  private service = inject(ApiManagementService);
  
  webhooks = signal<Webhook[]>([]);
  loading = signal(false);
  loadingWebhooks = signal(false);
  testingWebhook = signal<string | null>(null);
  error = signal<string | null>(null);
  success = signal<string | null>(null);

  availableEvents = [
    'user.created',
    'user.updated',
    'user.deleted',
    'order.created',
    'order.completed',
    'payment.received',
    'payment.failed',
    'data.exported'
  ];

  formData: CreateWebhookRequest = {
    url: '',
    events: [],
    retryPolicy: 'exponential'
  };

  async ngOnInit() {
    await this.loadWebhooks();
  }

  async loadWebhooks() {
    this.loadingWebhooks.set(true);
    try {
      const webhooks = await this.service.getWebhooks();
      this.webhooks.set(webhooks);
    } catch (err: any) {
      console.error('Failed to load webhooks:', err);
    } finally {
      this.loadingWebhooks.set(false);
    }
  }

  toggleEvent(event: string) {
    const index = this.formData.events.indexOf(event);
    if (index > -1) {
      this.formData.events.splice(index, 1);
    } else {
      this.formData.events.push(event);
    }
  }

  isFormValid(): boolean {
    return !!this.formData.url && this.formData.events.length > 0;
  }

  async createWebhook() {
    if (!this.isFormValid()) return;

    this.loading.set(true);
    this.error.set(null);
    this.success.set(null);

    try {
      await this.service.createWebhook(this.formData);
      this.success.set('Webhook created successfully!');
      this.resetForm();
      await this.loadWebhooks();
      
      setTimeout(() => this.success.set(null), 3000);
    } catch (err: any) {
      this.error.set(err.message || 'Failed to create webhook');
    } finally {
      this.loading.set(false);
    }
  }

  async testWebhook(id: string) {
    this.testingWebhook.set(id);
    try {
      await this.service.testWebhook(id);
      this.success.set('Test webhook sent successfully!');
      setTimeout(() => this.success.set(null), 3000);
    } catch (err: any) {
      this.error.set(err.message || 'Failed to test webhook');
    } finally {
      this.testingWebhook.set(null);
    }
  }

  async toggleWebhookStatus(webhook: Webhook) {
    const newStatus = webhook.status === 'active' ? 'inactive' : 'active';
    try {
      await this.service.updateWebhook(webhook.id, { status: newStatus });
      await this.loadWebhooks();
    } catch (err: any) {
      this.error.set(err.message || 'Failed to update webhook');
    }
  }

  async deleteWebhook(id: string) {
    if (!confirm('Are you sure you want to delete this webhook?')) return;

    try {
      await this.service.deleteWebhook(id);
      await this.loadWebhooks();
    } catch (err: any) {
      this.error.set(err.message || 'Failed to delete webhook');
    }
  }

  resetForm() {
    this.formData = {
      url: '',
      events: [],
      retryPolicy: 'exponential'
    };
  }

  getStatusBadgeClass(status: string): string {
    const base = 'px-2 py-1 text-xs font-medium rounded-full';
    return status === 'active'
      ? `${base} bg-green-100 text-green-800`
      : `${base} bg-gray-100 text-gray-800`;
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}