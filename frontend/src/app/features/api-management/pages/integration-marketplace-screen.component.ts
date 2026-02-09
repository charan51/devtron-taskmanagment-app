import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ApiManagementService } from '../api-management.service';
import { Integration } from '../models/api-management.model';
import { IntegrationCardComponent } from '../components/integration-card.component';

@Component({
  selector: 'app-integration-marketplace-screen',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, IntegrationCardComponent],
  template: `
    <div class="container mx-auto px-4 py-8">
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900">Integration Marketplace</h1>
        <p class="text-gray-600 mt-2">Discover and install integrations to extend your application</p>
      </div>

      <!-- Filters and Search -->
      <div class="bg-white rounded-lg shadow-md p-6 mb-6">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="md:col-span-2">
            <label class="block text-sm font-medium text-gray-700 mb-1">Search</label>
            <input
              type="text"
              [(ngModel)]="searchQuery"
              (ngModelChange)="filterIntegrations()"
              placeholder="Search integrations..."
              class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select
              [(ngModel)]="selectedCategory"
              (ngModelChange)="filterIntegrations()"
              class="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Categories</option>
              @for (category of categories(); track category) {
                <option [value]="category">{{ category }}</option>
              }
            </select>
          </div>
        </div>

        <div class="flex gap-4 mt-4">
          <button
            (click)="selectedStatus.set('all'); filterIntegrations()"
            [class.bg-blue-600]="selectedStatus() === 'all'"
            [class.text-white]="selectedStatus() === 'all'"
            [class.bg-gray-100]="selectedStatus() !== 'all'"
            [class.text-gray-700]="selectedStatus() !== 'all'"
            class="px-4 py-2 rounded-md text-sm font-medium"
          >
            All ({{ integrations().length }})
          </button>
          <button
            (click)="selectedStatus.set('installed'); filterIntegrations()"
            [class.bg-blue-600]="selectedStatus() === 'installed'"
            [class.text-white]="selectedStatus() === 'installed'"
            [class.bg-gray-100]="selectedStatus() !== 'installed'"
            [class.text-gray-700]="selectedStatus() !== 'installed'"
            class="px-4 py-2 rounded-md text-sm font-medium"
          >
            Installed ({{ installedCount() }})
          </button>
          <button
            (click)="selectedStatus.set('available'); filterIntegrations()"
            [class.bg-blue-600]="selectedStatus() === 'available'"
            [class.text-white]="selectedStatus() === 'available'"
            [class.bg-gray-100]="selectedStatus() !== 'available'"
            [class.text-gray-700]="selectedStatus() !== 'available'"
            class="px-4 py-2 rounded-md text-sm font-medium"
          >
            Available ({{ availableCount() }})
          </button>
        </div>
      </div>

      @if (loading()) {
        <div class="text-center py-12">
          <div class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p class="mt-4 text-gray-600">Loading integrations...</p>
        </div>
      } @else if (error()) {
        <div class="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg">
          {{ error() }}
        </div>
      } @else if (filteredIntegrations().length === 0) {
        <div class="text-center py-12">
          <svg class="mx-auto h-16 w-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
          </svg>
          <h3 class="mt-4 text-lg font-medium text-gray-900">No integrations found</h3>
          <p class="mt-2 text-gray-600">Try adjusting your search or filters</p>
        </div>
      } @else {
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          @for (integration of filteredIntegrations(); track integration.id) {
            <app-integration-card
              [integration]="integration"
              (install)="installIntegration($event)"
              (uninstall)="uninstallIntegration($event)"
              (configure)="configureIntegration($event)"
              (viewDocs)="viewDocumentation($event)"
            />
          }
        </div>
      }
    </div>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class IntegrationMarketplaceScreenComponent implements OnInit {
  private service = inject(ApiManagementService);
  
  integrations = signal<Integration[]>([]);
  filteredIntegrations = signal<Integration[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);
  
  searchQuery = '';
  selectedCategory = 'all';
  selectedStatus = signal<'all' | 'installed' | 'available'>('all');

  categories = computed(() => {
    const cats = new Set(this.integrations().map(i => i.category));
    return Array.from(cats).sort();
  });

  installedCount = computed(() => 
    this.integrations().filter(i => i.status === 'installed').length
  );

  availableCount = computed(() => 
    this.integrations().filter(i => i.status === 'available').length
  );

  async ngOnInit() {
    await this.loadIntegrations();
  }

  async loadIntegrations() {
    this.loading.set(true);
    this.error.set(null);

    try {
      const integrations = await this.service.getIntegrations();
      this.integrations.set(integrations);
      this.filteredIntegrations.set(integrations);
    } catch (err: any) {
      this.error.set(err.message || 'Failed to load integrations');
    } finally {
      this.loading.set(false);
    }
  }

  filterIntegrations() {
    let filtered = this.integrations();

    // Filter by search query
    if (this.searchQuery) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(i =>
        i.name.toLowerCase().includes(query) ||
        i.description.toLowerCase().includes(query) ||
        i.provider.toLowerCase().includes(query)
      );
    }

    // Filter by category
    if (this.selectedCategory !== 'all') {
      filtered = filtered.filter(i => i.category === this.selectedCategory);
    }

    // Filter by status
    if (this.selectedStatus() !== 'all') {
      filtered = filtered.filter(i => i.status === this.selectedStatus());
    }

    this.filteredIntegrations.set(filtered);
  }

  async installIntegration(id: string) {
    try {
      await this.service.installIntegration(id);
      await this.loadIntegrations();
    } catch (err: any) {
      this.error.set(err.message || 'Failed to install integration');
    }
  }

  async uninstallIntegration(id: string) {
    if (!confirm('Are you sure you want to uninstall this integration?')) {
      return;
    }

    try {
      await this.service.uninstallIntegration(id);
      await this.loadIntegrations();
    } catch (err: any) {
      this.error.set(err.message || 'Failed to uninstall integration');
    }
  }

  configureIntegration(id: string) {
    // Navigate to integration configuration
    console.log('Configure integration:', id);
  }

  viewDocumentation(id: string) {
    const integration = this.integrations().find(i => i.id === id);
    if (integration?.documentation) {
      window.open(integration.documentation, '_blank');
    }
  }
}