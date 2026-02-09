import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ApiKeyGeneratorComponent } from '../components/api-key-generator.component';
import { ApiKeyListComponent } from '../components/api-key-list.component';
import { ApiDocumentationComponent } from '../components/api-documentation.component';
import { WebhookConfigComponent } from '../components/webhook-config.component';

@Component({
  selector: 'app-api-access-documentation-screen',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ApiKeyGeneratorComponent,
    ApiKeyListComponent,
    ApiDocumentationComponent,
    WebhookConfigComponent
  ],
  template: `
    <div class="container mx-auto px-4 py-8">
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900">API Management</h1>
        <p class="text-gray-600 mt-2">Manage your API keys, webhooks, and access documentation</p>
      </div>

      <!-- Tab Navigation -->
      <div class="border-b border-gray-200 mb-6">
        <nav class="-mb-px flex space-x-8">
          <button
            (click)="activeTab.set('keys')"
            [class.border-blue-500]="activeTab() === 'keys'"
            [class.text-blue-600]="activeTab() === 'keys'"
            [class.border-transparent]="activeTab() !== 'keys'"
            [class.text-gray-500]="activeTab() !== 'keys'"
            class="whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm hover:text-gray-700 hover:border-gray-300"
          >
            API Keys
          </button>
          <button
            (click)="activeTab.set('webhooks')"
            [class.border-blue-500]="activeTab() === 'webhooks'"
            [class.text-blue-600]="activeTab() === 'webhooks'"
            [class.border-transparent]="activeTab() !== 'webhooks'"
            [class.text-gray-500]="activeTab() !== 'webhooks'"
            class="whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm hover:text-gray-700 hover:border-gray-300"
          >
            Webhooks
          </button>
          <button
            (click)="activeTab.set('documentation')"
            [class.border-blue-500]="activeTab() === 'documentation'"
            [class.text-blue-600]="activeTab() === 'documentation'"
            [class.border-transparent]="activeTab() !== 'documentation'"
            [class.text-gray-500]="activeTab() !== 'documentation'"
            class="whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm hover:text-gray-700 hover:border-gray-300"
          >
            Documentation
          </button>
        </nav>
      </div>

      <!-- Tab Content -->
      @if (activeTab() === 'keys') {
        <div class="space-y-6">
          <app-api-key-generator (keyGenerated)="onKeyGenerated()" />
          <app-api-key-list />
        </div>
      } @else if (activeTab() === 'webhooks') {
        <app-webhook-config />
      } @else if (activeTab() === 'documentation') {
        <app-api-documentation />
      }
    </div>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class ApiAccessDocumentationScreenComponent implements OnInit {
  activeTab = signal<'keys' | 'webhooks' | 'documentation'>('keys');

  ngOnInit() {
    // Initialize component
  }

  onKeyGenerated() {
    // Refresh the key list when a new key is generated
    // The ApiKeyListComponent will handle its own refresh
  }
}