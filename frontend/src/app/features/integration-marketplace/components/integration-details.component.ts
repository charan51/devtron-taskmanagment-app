import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IntegrationMarketplace } from '../models/integration-marketplace.model';

@Component({
  selector: 'app-integration-details',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (integration()) {
      <div class="bg-white rounded-lg shadow-lg overflow-hidden">
        <!-- Header -->
        <div class="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-8 text-white">
          <div class="flex items-start justify-between">
            <div class="flex items-center space-x-4">
              @if (integration()!.logoUrl) {
                <img [src]="integration()!.logoUrl" 
                     [alt]="integration()!.name"
                     class="w-16 h-16 rounded-lg bg-white p-2">
              } @else {
                <div class="w-16 h-16 rounded-lg bg-white flex items-center justify-center text-blue-600 font-bold text-2xl">
                  {{ integration()!.name.charAt(0) }}
                </div>
              }
              <div>
                <h2 class="text-2xl font-bold">{{ integration()!.name }}</h2>
                <p class="text-blue-100">by {{ integration()!.provider }}</p>
                <p class="text-sm text-blue-100 mt-1">Version {{ integration()!.version }}</p>
              </div>
            </div>
            
            <button (click)="close.emit()"
                    class="text-white hover:text-gray-200 transition-colors">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>
        </div>

        <div class="p-6">
          <!-- Stats Bar -->
          <div class="grid grid-cols-3 gap-4 mb-6 pb-6 border-b border-gray-200">
            <div class="text-center">
              <div class="flex items-center justify-center space-x-1 mb-1">
                <svg class="w-5 h-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                </svg>
                <span class="text-2xl font-bold text-gray-900">{{ integration()!.rating.toFixed(1) }}</span>
              </div>
              <p class="text-sm text-gray-500">{{ integration()!.reviewCount }} reviews</p>
            </div>
            
            <div class="text-center">
              <p class="text-2xl font-bold text-gray-900">{{ formatInstallCount(integration()!.installCount) }}</p>
              <p class="text-sm text-gray-500">Installs</p>
            </div>
            
            <div class="text-center">
              <p class="text-2xl font-bold text-gray-900">{{ integration()!.pricing }}</p>
              <p class="text-sm text-gray-500">Pricing</p>
            </div>
          </div>

          <!-- Description -->
          <div class="mb-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-2">About</h3>
            <p class="text-gray-600 leading-relaxed">{{ integration()!.description }}</p>
          </div>

          <!-- Features -->
          @if (integration()!.features.length > 0) {
            <div class="mb-6">
              <h3 class="text-lg font-semibold text-gray-900 mb-3">Key Features</h3>
              <ul class="space-y-2">
                @for (feature of integration()!.features; track feature) {
                  <li class="flex items-start space-x-2">
                    <svg class="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                    </svg>
                    <span class="text-gray-700">{{ feature }}</span>
                  </li>
                }
              </ul>
            </div>
          }

          <!-- Required Scopes -->
          @if (integration()!.requiredScopes.length > 0) {
            <div class="mb-6">
              <h3 class="text-lg font-semibold text-gray-900 mb-3">Required Permissions</h3>
              <div class="flex flex-wrap gap-2">
                @for (scope of integration()!.requiredScopes; track scope) {
                  <span class="px-3 py-1 bg-blue-50 text-blue-700 text-sm rounded-full">
                    {{ scope }}
                  </span>
                }
              </div>
            </div>
          }

          <!-- Links -->
          <div class="mb-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-3">Resources</h3>
            <div class="space-y-2">
              @if (integration()!.documentationUrl) {
                <a [href]="integration()!.documentationUrl" 
                   target="_blank"
                   class="flex items-center space-x-2 text-blue-600 hover:text-blue-700">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                  </svg>
                  <span>Documentation</span>
                </a>
              }
              @if (integration()!.supportUrl) {
                <a [href]="integration()!.supportUrl" 
                   target="_blank"
                   class="flex items-center space-x-2 text-blue-600 hover:text-blue-700">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z"/>
                  </svg>
                  <span>Support</span>
                </a>
              }
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="flex space-x-3">
            @if (integration()!.isInstalled) {
              <button (click)="configure.emit(integration()!)"
                      class="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors">
                Configure Integration
              </button>
              <button (click)="uninstall.emit(integration()!)"
                      class="px-6 py-3 border-2 border-red-600 text-red-600 hover:bg-red-50 rounded-lg font-medium transition-colors">
                Uninstall
              </button>
            } @else {
              <button (click)="install.emit(integration()!)"
                      class="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors">
                Install Integration
              </button>
            }
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class IntegrationDetailsComponent {
  integration = input<IntegrationMarketplace | null>(null);
  close = output<void>();
  install = output<IntegrationMarketplace>();
  uninstall = output<IntegrationMarketplace>();
  configure = output<IntegrationMarketplace>();

  formatInstallCount(count: number): string {
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
    return count.toString();
  }
}