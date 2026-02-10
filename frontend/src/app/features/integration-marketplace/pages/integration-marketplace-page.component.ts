import { Component, inject, signal, computed, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { IntegrationMarketplaceService } from '../integration-marketplace.service';
import { IntegrationMarketplace, IntegrationConfig, IntegrationSearchParams, InstallIntegrationRequest } from '../models/integration-marketplace.model';
import { IntegrationCardComponent } from '../components/integration-card.component';
import { IntegrationDetailsComponent } from '../components/integration-details.component';
import { IntegrationConfigFormComponent } from '../components/integration-config-form.component';
import { InstalledIntegrationsListComponent } from '../components/installed-integrations-list.component';
import { IntegrationSearchFilterComponent } from '../components/integration-search-filter.component';

@Component({
  selector: 'app-integration-marketplace-page',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    IntegrationCardComponent,
    IntegrationDetailsComponent,
    IntegrationConfigFormComponent,
    InstalledIntegrationsListComponent,
    IntegrationSearchFilterComponent
  ],
  template: `
    <div class="min-h-screen bg-gray-50">
      <!-- Header -->
      <div class="bg-white border-b border-gray-200">
        <div class="container mx-auto px-4 py-6">
          <div class="flex items-center justify-between">
            <div>
              <h1 class="text-3xl font-bold text-gray-900">Integration Marketplace</h1>
              <p class="text-gray-600 mt-1">Browse and manage third-party integrations</p>
            </div>
            
            <div class="flex space-x-3">
              <button (click)="activeView.set('marketplace')"
                      [class]="activeView() === 'marketplace' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 border border-gray-300'"
                      class="px-4 py-2 rounded-lg font-medium transition-colors">
                Marketplace
              </button>
              <button (click)="loadInstalled()"
                      [class]="activeView() === 'installed' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 border border-gray-300'"
                      class="px-4 py-2 rounded-lg font-medium transition-colors">
                Installed ({{ installedIntegrations().length }})
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="container mx-auto px-4 py-8">
        @if (activeView() === 'marketplace') {
          <!-- Marketplace View -->
          <div class="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <!-- Filters Sidebar -->
            <div class="lg:col-span-1">
              <app-integration-search-filter
                (filterChange)="onFilterChange($event)" />
            </div>

            <!-- Integrations Grid -->
            <div class="lg:col-span-3">
              @if (loading()) {
                <div class="flex items-center justify-center py-12">
                  <div class="text-center">
                    <svg class="animate-spin h-12 w-12 text-blue-600 mx-auto" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <p class="mt-4 text-gray-600">Loading integrations...</p>
                  </div>
                </div>
              } @else if (error()) {
                <div class="bg-red-50 border border-red-200 rounded-lg p-6">
                  <div class="flex items-start space-x-3">
                    <svg class="w-6 h-6 text-red-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                    <div>
                      <h3 class="text-lg font-semibold text-red-900">Error Loading Integrations</h3>
                      <p class="text-red-700 mt-1">{{ error() }}</p>
                      <button (click)="loadIntegrations()"
                              class="mt-3 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors">
                        Try Again
                      </button>
                    </div>
                  </div>
                </div>
              } @else if (filteredIntegrations().length === 0) {
                <div class="bg-white rounded-lg shadow p-12 text-center">
                  <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"/>
                  </svg>
                  <h3 class="mt-4 text-lg font-medium text-gray-900">No integrations found</h3>
                  <p class="mt-2 text-gray-600">Try adjusting your filters or search terms.</p>
                </div>
              } @else {
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                  @for (integration of filteredIntegrations(); track integration.id) {
                    <app-integration-card
                      [integration]="integration"
                      (cardClick)="showDetails($event)"
                      (actionClick)="handleAction($event)" />
                  }
                </div>
              }
            </div>
          </div>
        } @else {
          <!-- Installed View -->
          <app-installed-integrations-list
            [integrations]="installedIntegrations()"
            (configure)="showConfigForm($event)"
            (uninstall)="confirmUninstall($event)"
            (viewDetails)="showDetails($event)"
            (sync)="syncIntegration($event)" />
        }
      </div>
    </div>

    <!-- Details Modal -->
    @if (selectedIntegration()) {
      <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
           (click)="closeDetails()">
        <div class="max-w-4xl w-full max-h-[90vh] overflow-y-auto"
             (click)="$event.stopPropagation()">
          <app-integration-details
            [integration]="selectedIntegration()"
            (close)="closeDetails()"
            (install)="installIntegration($event)"
            (uninstall)="confirmUninstall($event)"
            (configure)="showConfigForm($event)" />
        </div>
      </div>
    }

    <!-- Config Form Modal -->
    @if (showConfig()) {
      <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
           (click)="closeConfigForm()">
        <div class="max-w-2xl w-full max-h-[90vh] overflow-y-auto"
             (click)="$event.stopPropagation()">
          <app-integration-config-form
            [integration]="configIntegration()"
            [config]="currentConfig()"
            (close)="closeConfigForm()"
            (save)="saveConfig($event)"
            (testConnection)="testConnection()" />
        </div>
      </div>
    }

    <!-- Success Toast -->
    @if (successMessage()) {
      <div class="fixed bottom-4 right-4 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-slide-up">
        <div class="flex items-center space-x-2">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
          </svg>
          <span>{{ successMessage() }}</span>
        </div>
      </div>
    }
  `,
  styles: [`
    :host {
      display: block;
    }
    @keyframes slide-up {
      from {
        transform: translateY(100%);
        opacity: 0;
      }
      to {
        transform: translateY(0);
        opacity: 1;
      }
    }
    .animate-slide-up {
      animation: slide-up 0.3s ease-out;
    }
  `]
})
export class IntegrationMarketplacePageComponent implements OnInit {
  private service = inject(IntegrationMarketplaceService);
  @ViewChild(IntegrationConfigFormComponent) configFormComponent?: IntegrationConfigFormComponent;

  integrations = signal<IntegrationMarketplace[]>([]);
  installedIntegrations = signal<IntegrationMarketplace[]>([]);
  filteredIntegrations = signal<IntegrationMarketplace[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);
  
  activeView = signal<'marketplace' | 'installed'>('marketplace');
  selectedIntegration = signal<IntegrationMarketplace | null>(null);
  showConfig = signal(false);
  configIntegration = signal<IntegrationMarketplace | null>(null);
  currentConfig = signal<IntegrationConfig | null>(null);
  successMessage = signal<string | null>(null);
  
  currentFilters: IntegrationSearchParams = {};

  async ngOnInit() {
    await this.loadIntegrations();
  }

  async loadIntegrations() {
    this.loading.set(true);
    this.error.set(null);
    try {
      const data = await this.service.getAll(this.currentFilters);
      this.integrations.set(data);
      this.filteredIntegrations.set(data);
    } catch (err: any) {
      this.error.set(err.message || 'Failed to load integrations');
    } finally {
      this.loading.set(false);
    }
  }

  async loadInstalled() {
    this.activeView.set('installed');
    this.loading.set(true);
    try {
      const data = await this.service.getInstalled();
      this.installedIntegrations.set(data);
    } catch (err: any) {
      this.showError('Failed to load installed integrations');
    } finally {
      this.loading.set(false);
    }
  }

  onFilterChange(params: IntegrationSearchParams) {
    this.currentFilters = params;
    this.loadIntegrations();
  }

  showDetails(integration: IntegrationMarketplace) {
    this.selectedIntegration.set(integration);
  }

  closeDetails() {
    this.selectedIntegration.set(null);
  }

  handleAction(integration: IntegrationMarketplace) {
    if (integration.isInstalled) {
      this.showConfigForm(integration);
    } else {
      this.installIntegration(integration);
    }
  }

  async installIntegration(integration: IntegrationMarketplace) {
    this.configIntegration.set(integration);
    this.currentConfig.set(null);
    this.showConfig.set(true);
    this.closeDetails();
  }

  async showConfigForm(integration: IntegrationMarketplace) {
    this.configIntegration.set(integration);
    this.loading.set(true);
    try {
      const config = await this.service.getConfig(integration.id);
      this.currentConfig.set(config);
    } catch (err) {
      this.currentConfig.set(null);
    } finally {
      this.loading.set(false);
    }
    this.showConfig.set(true);
    this.closeDetails();
  }

  closeConfigForm() {
    this.showConfig.set(false);
    this.configIntegration.set(null);
    this.currentConfig.set(null);
  }

  async saveConfig(configData: any) {
    if (!this.configFormComponent) return;
    
    try {
      const integration = this.configIntegration();
      if (!integration) return;

      if (integration.isInstalled) {
        await this.service.updateConfig(integration.id, configData);
        this.showSuccess('Configuration updated successfully');
      } else {
        const request: InstallIntegrationRequest = {
          integrationId: integration.id,
          apiKey: configData.apiKey,
          apiSecret: configData.apiSecret,
          webhookSecret: configData.webhookSecret,
          customSettings: configData.customSettings
        };
        await this.service.install(request);
        this.showSuccess('Integration installed successfully');
      }
      
      this.closeConfigForm();
      await this.loadIntegrations();
    } catch (err: any) {
      this.configFormComponent.setError(err.message || 'Failed to save configuration');
    } finally {
      this.configFormComponent.setLoading(false);
    }
  }

  async testConnection() {
    if (!this.configFormComponent) return;
    
    const integration = this.configIntegration();
    if (!integration) return;

    try {
      const result = await this.service.testConnection(integration.id);
      if (result.success) {
        this.showSuccess('Connection test successful');
      } else {
        this.configFormComponent.setError(result.message || 'Connection test failed');
      }
    } catch (err: any) {
      this.configFormComponent.setError(err.message || 'Connection test failed');
    } finally {
      this.configFormComponent.setTesting(false);
    }
  }

  async confirmUninstall(integration: IntegrationMarketplace) {
    if (confirm(`Are you sure you want to uninstall ${integration.name}? This will remove all configuration and data.`)) {
      await this.uninstallIntegration(integration);
    }
  }

  async uninstallIntegration(integration: IntegrationMarketplace) {
    this.loading.set(true);
    try {
      await this.service.uninstall(integration.id);
      this.showSuccess('Integration uninstalled successfully');
      this.closeDetails();
      await this.loadIntegrations();
      if (this.activeView() === 'installed') {
        await this.loadInstalled();
      }
    } catch (err: any) {
      this.showError(err.message || 'Failed to uninstall integration');
    } finally {
      this.loading.set(false);
    }
  }

  async syncIntegration(integration: IntegrationMarketplace) {
    this.loading.set(true);
    try {
      await this.service.syncIntegration(integration.id);
      this.showSuccess('Integration synced successfully');
    } catch (err: any) {
      this.showError(err.message || 'Failed to sync integration');
    } finally {
      this.loading.set(false);
    }
  }

  showSuccess(message: string) {
    this.successMessage.set(message);
    setTimeout(() => this.successMessage.set(null), 3000);
  }

  showError(message: string) {
    this.error.set(message);
    setTimeout(() => this.error.set(null), 5000);
  }
}