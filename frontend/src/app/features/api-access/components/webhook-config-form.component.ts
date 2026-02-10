import { Component, inject, signal, input, output, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiAccessService } from '../api-access.service';
import { Webhook, CreateWebhookRequest } from '../models/api-access.model';

@Component({
  selector: 'app-webhook-config-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="bg-white rounded-lg shadow-md p-6">
      <h3 class="text-xl font-semibold text-gray-900 mb-4">
        {{ webhook() ? 'Edit Webhook' : 'Create Webhook' }}
      </h3>
      
      <form (ngSubmit)="saveWebhook()" class="space-y-4">
        <div>
          <label for="url" class="block text-sm font-medium text-gray-700 mb-1">
            Webhook URL *
          </label>
          <input
            type="url"
            id="url"
            [(ngModel)]="url"
            name="url"
            required
            placeholder="https://your-domain.com/webhook"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <p class="mt-1 text-xs text-gray-500">The URL where webhook events will be sent</p>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">
            Events to Subscribe *
          </label>
          <div class="space-y-2 max-h-48 overflow-y-auto border border-gray-200 rounded-md p-3">
            @for (event of availableEvents; track event.value) {
              <label class="flex items-start">
                <input
                  type="checkbox"
                  [value]="event.value"
                  (change)="toggleEvent(event.value)"
                  [checked]="selectedEvents().includes(event.value)"
                  class="mt-1 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <div class="ml-2">
                  <span class="text-sm text-gray-700 font-medium">{{ event.label }}</span>
                  <p class="text-xs text-gray-500">{{ event.description }}</p>
                </div>
              </label>
            }
          </div>
        </div>

        <div>
          <label class="flex items-center">
            <input
              type="checkbox"
              [(ngModel)]="active"
              name="active"
              class="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span class="ml-2 text-sm text-gray-700">Active</span>
          </label>
          <p class="mt-1 text-xs text-gray-500">Inactive webhooks won't receive events</p>
        </div>

        @if (webhook()) {
          <div class="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <h4 class="text-sm font-medium text-gray-700 mb-2">Webhook Secret</h4>
            <code class="text-xs bg-white border border-gray-300 px-2 py-1 rounded block break-all">
              {{ webhook()!.secret }}
            </code>
            <p class="mt-2 text-xs text-gray-500">
              Use this secret to verify webhook signatures
            </p>
          </div>
        }

        @if (error()) {
          <div class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {{ error() }}
          </div>
        }

        @if (testResult()) {
          <div [class]="testResult()!.success ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-700'" class="border px-4 py-3 rounded">
            {{ testResult()!.message }}
          </div>
        }

        <div class="flex gap-3">
          <button
            type="submit"
            [disabled]="loading() || !url || selectedEvents().length === 0"
            class="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            @if (loading()) {
              <span class="flex items-center justify-center">
                <svg class="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Saving...
              </span>
            } @else {
              {{ webhook() ? 'Update Webhook' : 'Create Webhook' }}
            }
          </button>
          
          @if (webhook()) {
            <button
              type="button"
              (click)="testWebhook()"
              [disabled]="testing()"
              class="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors disabled:bg-gray-100"
            >
              {{ testing() ? 'Testing...' : 'Test Webhook' }}
            </button>
          }
          
          <button
            type="button"
            (click)="cancel()"
            class="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [`:host { display: block; }`]
})
export class WebhookConfigFormComponent {
  private service = inject(ApiAccessService);
  
  webhook = input<Webhook | null>(null);
  
  url = '';
  selectedEvents = signal<string[]>([]);
  active = true;
  loading = signal(false);
  testing = signal(false);
  error = signal<string | null>(null);
  testResult = signal<{ success: boolean; message: string } | null>(null);
  
  webhookSaved = output<Webhook>();
  cancelled = output<void>();
  
  availableEvents = [
    { value: 'user.created', label: 'User Created', description: 'Triggered when a new user is created' },
    { value: 'user.updated', label: 'User Updated', description: 'Triggered when a user is updated' },
    { value: 'user.deleted', label: 'User Deleted', description: 'Triggered when a user is deleted' },
    { value: 'data.created', label: 'Data Created', description: 'Triggered when new data is created' },
    { value: 'data.updated', label: 'Data Updated', description: 'Triggered when data is updated' },
    { value: 'data.deleted', label: 'Data Deleted', description: 'Triggered when data is deleted' },
    { value: 'payment.success', label: 'Payment Success', description: 'Triggered on successful payment' },
    { value: 'payment.failed', label: 'Payment Failed', description: 'Triggered on failed payment' },
  ];
  
  constructor() {
    effect(() => {
      const webhook = this.webhook();
      if (webhook) {
        this.url = webhook.url;
        this.selectedEvents.set([...webhook.events]);
        this.active = webhook.active;
      }
    });
  }
  
  toggleEvent(event: string) {
    const current = this.selectedEvents();
    if (current.includes(event)) {
      this.selectedEvents.set(current.filter(e => e !== event));
    } else {
      this.selectedEvents.set([...current, event]);
    }
  }
  
  async saveWebhook() {
    if (!this.url || this.selectedEvents().length === 0) {
      return;
    }
    
    this.loading.set(true);
    this.error.set(null);
    
    try {
      const request: CreateWebhookRequest = {
        url: this.url,
        events: this.selectedEvents(),
        active: this.active
      };
      
      let savedWebhook: Webhook;
      if (this.webhook()) {
        savedWebhook = await this.service.updateWebhook(this.webhook()!.id, request);
      } else {
        savedWebhook = await this.service.createWebhook(request);
      }
      
      this.webhookSaved.emit(savedWebhook);
    } catch (err: any) {
      this.error.set(err.message || 'Failed to save webhook');
    } finally {
      this.loading.set(false);
    }
  }
  
  async testWebhook() {
    const webhook = this.webhook();
    if (!webhook) return;
    
    this.testing.set(true);
    this.testResult.set(null);
    
    try {
      const result = await this.service.testWebhook(webhook.id);
      this.testResult.set(result);
    } catch (err: any) {
      this.testResult.set({
        success: false,
        message: err.message || 'Failed to test webhook'
      });
    } finally {
      this.testing.set(false);
    }
  }
  
  cancel() {
    this.cancelled.emit();
  }
}