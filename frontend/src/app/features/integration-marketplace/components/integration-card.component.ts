import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IntegrationMarketplace, IntegrationStatus, PricingModel } from '../models/integration-marketplace.model';

@Component({
  selector: 'app-integration-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 overflow-hidden cursor-pointer"
         (click)="cardClick.emit(integration())">
      <!-- Header with Logo and Status -->
      <div class="p-6">
        <div class="flex items-start justify-between mb-4">
          <div class="flex items-center space-x-4">
            @if (integration().logoUrl) {
              <img [src]="integration().logoUrl" 
                   [alt]="integration().name"
                   class="w-12 h-12 rounded-lg object-cover">
            } @else {
              <div class="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-xl">
                {{ integration().name.charAt(0) }}
              </div>
            }
            <div>
              <h3 class="text-lg font-semibold text-gray-900">{{ integration().name }}</h3>
              <p class="text-sm text-gray-500">{{ integration().provider }}</p>
            </div>
          </div>
          
          <div class="flex flex-col items-end space-y-2">
            <span [class]="getStatusClass(integration().status)"
                  class="px-2 py-1 text-xs font-medium rounded-full">
              {{ integration().status }}
            </span>
            @if (integration().isInstalled) {
              <span class="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">
                Installed
              </span>
            }
          </div>
        </div>

        <!-- Description -->
        <p class="text-sm text-gray-600 mb-4 line-clamp-2">
          {{ integration().description }}
        </p>

        <!-- Stats -->
        <div class="flex items-center space-x-4 mb-4">
          <div class="flex items-center space-x-1">
            <svg class="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
            </svg>
            <span class="text-sm font-medium text-gray-700">{{ integration().rating.toFixed(1) }}</span>
            <span class="text-xs text-gray-500">({{ integration().reviewCount }})</span>
          </div>
          
          <div class="flex items-center space-x-1">
            <svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
            </svg>
            <span class="text-sm text-gray-600">{{ formatInstallCount(integration().installCount) }}</span>
          </div>
        </div>

        <!-- Features -->
        @if (integration().features.length > 0) {
          <div class="flex flex-wrap gap-2 mb-4">
            @for (feature of integration().features.slice(0, 3); track feature) {
              <span class="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded">
                {{ feature }}
              </span>
            }
            @if (integration().features.length > 3) {
              <span class="px-2 py-1 text-xs bg-gray-100 text-gray-500 rounded">
                +{{ integration().features.length - 3 }} more
              </span>
            }
          </div>
        }

        <!-- Footer -->
        <div class="flex items-center justify-between pt-4 border-t border-gray-200">
          <span [class]="getPricingClass(integration().pricing)"
                class="px-3 py-1 text-sm font-medium rounded-full">
            {{ integration().pricing }}
          </span>
          
          <button (click)="actionClick.emit(integration()); $event.stopPropagation()"
                  [class]="integration().isInstalled ? 'bg-gray-600 hover:bg-gray-700' : 'bg-blue-600 hover:bg-blue-700'"
                  class="px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors duration-200">
            {{ integration().isInstalled ? 'Configure' : 'Install' }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
    .line-clamp-2 {
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
  `]
})
export class IntegrationCardComponent {
  integration = input.required<IntegrationMarketplace>();
  cardClick = output<IntegrationMarketplace>();
  actionClick = output<IntegrationMarketplace>();

  getStatusClass(status: IntegrationStatus): string {
    const classes: Record<IntegrationStatus, string> = {
      [IntegrationStatus.ACTIVE]: 'bg-green-100 text-green-800',
      [IntegrationStatus.BETA]: 'bg-blue-100 text-blue-800',
      [IntegrationStatus.DEPRECATED]: 'bg-red-100 text-red-800',
      [IntegrationStatus.COMING_SOON]: 'bg-yellow-100 text-yellow-800'
    };
    return classes[status] || 'bg-gray-100 text-gray-800';
  }

  getPricingClass(pricing: PricingModel): string {
    const classes: Record<PricingModel, string> = {
      [PricingModel.FREE]: 'bg-green-100 text-green-800',
      [PricingModel.FREEMIUM]: 'bg-blue-100 text-blue-800',
      [PricingModel.PAID]: 'bg-purple-100 text-purple-800',
      [PricingModel.ENTERPRISE]: 'bg-gray-100 text-gray-800'
    };
    return classes[pricing] || 'bg-gray-100 text-gray-800';
  }

  formatInstallCount(count: number): string {
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
    return count.toString();
  }
}