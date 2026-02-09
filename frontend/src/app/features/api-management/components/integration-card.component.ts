import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Integration } from '../models/api-management.model';

@Component({
  selector: 'app-integration-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow overflow-hidden">
      <div class="p-6">
        <div class="flex items-start justify-between mb-4">
          <div class="flex items-center gap-3">
            <div class="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white text-xl font-bold">
              {{ integration().icon || integration().name.charAt(0) }}
            </div>
            <div>
              <h3 class="text-lg font-semibold text-gray-900">{{ integration().name }}</h3>
              <p class="text-sm text-gray-500">{{ integration().provider }}</p>
            </div>
          </div>
          <span [class]="getStatusBadgeClass()">
            {{ getStatusLabel() }}
          </span>
        </div>

        <p class="text-gray-600 text-sm mb-4 line-clamp-2">{{ integration().description }}</p>

        <div class="mb-4">
          <span class="inline-block px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded mr-2">
            {{ integration().category }}
          </span>
        </div>

        @if (integration().features && integration().features.length > 0) {
          <div class="mb-4">
            <p class="text-xs font-medium text-gray-700 mb-2">Features:</p>
            <ul class="space-y-1">
              @for (feature of integration().features.slice(0, 3); track feature) {
                <li class="text-xs text-gray-600 flex items-center">
                  <svg class="h-3 w-3 text-green-500 mr-1" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
                  </svg>
                  {{ feature }}
                </li>
              }
            </ul>
            @if (integration().features.length > 3) {
              <p class="text-xs text-gray-500 mt-1">+{{ integration().features.length - 3 }} more</p>
            }
          </div>
        }

        <div class="flex gap-2">
          @if (integration().status === 'available') {
            <button
              (click)="install.emit(integration().id)"
              class="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 text-sm font-medium"
            >
              Install
            </button>
          } @else if (integration().status === 'installed') {
            <button
              (click)="configure.emit(integration().id)"
              class="flex-1 bg-gray-600 text-white py-2 px-4 rounded-md hover:bg-gray-700 text-sm font-medium"
            >
              Configure
            </button>
            <button
              (click)="uninstall.emit(integration().id)"
              class="px-4 py-2 border border-red-300 text-red-600 rounded-md hover:bg-red-50 text-sm font-medium"
            >
              Uninstall
            </button>
          } @else {
            <button
              disabled
              class="flex-1 bg-gray-300 text-gray-500 py-2 px-4 rounded-md cursor-not-allowed text-sm font-medium"
            >
              Coming Soon
            </button>
          }
          @if (integration().documentation) {
            <button
              (click)="viewDocs.emit(integration().id)"
              class="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 text-sm font-medium"
              title="View Documentation"
            >
              <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </button>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .line-clamp-2 {
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
  `]
})
export class IntegrationCardComponent {
  integration = input.required<Integration>();
  
  install = output<string>();
  uninstall = output<string>();
  configure = output<string>();
  viewDocs = output<string>();

  getStatusBadgeClass(): string {
    const base = 'px-2 py-1 text-xs font-medium rounded-full';
    switch (this.integration().status) {
      case 'installed':
        return `${base} bg-green-100 text-green-800`;
      case 'available':
        return `${base} bg-blue-100 text-blue-800`;
      case 'coming-soon':
        return `${base} bg-gray-100 text-gray-800`;
      default:
        return `${base} bg-gray-100 text-gray-800`;
    }
  }

  getStatusLabel(): string {
    switch (this.integration().status) {
      case 'installed':
        return 'Installed';
      case 'available':
        return 'Available';
      case 'coming-soon':
        return 'Coming Soon';
      default:
        return this.integration().status;
    }
  }
}