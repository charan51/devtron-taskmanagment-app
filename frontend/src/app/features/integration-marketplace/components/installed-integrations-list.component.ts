import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IntegrationMarketplace } from '../models/integration-marketplace.model';

@Component({
  selector: 'app-installed-integrations-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white rounded-lg shadow">
      <div class="px-6 py-4 border-b border-gray-200">
        <h3 class="text-lg font-semibold text-gray-900">Installed Integrations</h3>
        <p class="text-sm text-gray-600 mt-1">Manage your active integrations</p>
      </div>

      @if (integrations().length === 0) {
        <div class="px-6 py-12 text-center">
          <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"/>
          </svg>
          <h3 class="mt-2 text-sm font-medium text-gray-900">No installed integrations</h3>
          <p class="mt-1 text-sm text-gray-500">Get started by installing an integration from the marketplace.</p>
        </div>
      } @else {
        <div class="divide-y divide-gray-200">
          @for (integration of integrations(); track integration.id) {
            <div class="px-6 py-4 hover:bg-gray-50 transition-colors">
              <div class="flex items-center justify-between">
                <div class="flex items-center space-x-4 flex-1">
                  @if (integration.logoUrl) {
                    <img [src]="integration.logoUrl" 
                         [alt]="integration.name"
                         class="w-10 h-10 rounded-lg object-cover">
                  } @else {
                    <div class="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
                      {{ integration.name.charAt(0) }}
                    </div>
                  }
                  
                  <div class="flex-1">
                    <div class="flex items-center space-x-2">
                      <h4 class="text-sm font-medium text-gray-900">{{ integration.name }}</h4>
                      <span class="px-2 py-0.5 text-xs bg-green-100 text-green-800 rounded-full">
                        Active
                      </span>
                    </div>
                    <p class="text-sm text-gray-500">{{ integration.provider }} • v{{ integration.version }}</p>
                  </div>
                </div>

                <div class="flex items-center space-x-2">
                  <button (click)="sync.emit(integration)"
                          class="px-3 py-1.5 text-sm text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
                    </svg>
                  </button>
                  
                  <button (click)="configure.emit(integration)"
                          class="px-3 py-1.5 text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors">
                    Configure
                  </button>
                  
                  <button (click)="viewDetails.emit(integration)"
                          class="px-3 py-1.5 text-sm text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
                    Details
                  </button>
                  
                  <button (click)="uninstall.emit(integration)"
                          class="px-3 py-1.5 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors">
                    Uninstall
                  </button>
                </div>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class InstalledIntegrationsListComponent {
  integrations = input.required<IntegrationMarketplace[]>();
  
  configure = output<IntegrationMarketplace>();
  uninstall = output<IntegrationMarketplace>();
  viewDetails = output<IntegrationMarketplace>();
  sync = output<IntegrationMarketplace>();
}