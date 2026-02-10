import { Component, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IntegrationCategory, IntegrationStatus, PricingModel, IntegrationSearchParams } from '../models/integration-marketplace.model';

@Component({
  selector: 'app-integration-search-filter',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="bg-white rounded-lg shadow p-6">
      <div class="space-y-4">
        <!-- Search -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Search</label>
          <div class="relative">
            <input type="text"
                   [(ngModel)]="searchText"
                   (ngModelChange)="onSearchChange()"
                   placeholder="Search integrations..."
                   class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
            <svg class="absolute left-3 top-2.5 h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
          </div>
        </div>

        <!-- Category Filter -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Category</label>
          <select [(ngModel)]="selectedCategory"
                  (ngModelChange)="onFilterChange()"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
            <option [value]="null">All Categories</option>
            @for (category of categories; track category) {
              <option [value]="category">{{ category }}</option>
            }
          </select>
        </div>

        <!-- Status Filter -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Status</label>
          <select [(ngModel)]="selectedStatus"
                  (ngModelChange)="onFilterChange()"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
            <option [value]="null">All Statuses</option>
            @for (status of statuses; track status) {
              <option [value]="status">{{ status }}</option>
            }
          </select>
        </div>

        <!-- Pricing Filter -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Pricing</label>
          <select [(ngModel)]="selectedPricing"
                  (ngModelChange)="onFilterChange()"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
            <option [value]="null">All Pricing</option>
            @for (pricing of pricingModels; track pricing) {
              <option [value]="pricing">{{ pricing }}</option>
            }
          </select>
        </div>

        <!-- Installation Status -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Installation</label>
          <div class="space-y-2">
            <label class="flex items-center space-x-2 cursor-pointer">
              <input type="radio"
                     name="installed"
                     [value]="null"
                     [(ngModel)]="installedFilter"
                     (ngModelChange)="onFilterChange()"
                     class="text-blue-600 focus:ring-blue-500">
              <span class="text-sm text-gray-700">All Integrations</span>
            </label>
            <label class="flex items-center space-x-2 cursor-pointer">
              <input type="radio"
                     name="installed"
                     [value]="true"
                     [(ngModel)]="installedFilter"
                     (ngModelChange)="onFilterChange()"
                     class="text-blue-600 focus:ring-blue-500">
              <span class="text-sm text-gray-700">Installed Only</span>
            </label>
            <label class="flex items-center space-x-2 cursor-pointer">
              <input type="radio"
                     name="installed"
                     [value]="false"
                     [(ngModel)]="installedFilter"
                     (ngModelChange)="onFilterChange()"
                     class="text-blue-600 focus:ring-blue-500">
              <span class="text-sm text-gray-700">Not Installed</span>
            </label>
          </div>
        </div>

        <!-- Sort By -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
          <select [(ngModel)]="sortBy"
                  (ngModelChange)="onFilterChange()"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
            <option value="name">Name</option>
            <option value="rating">Rating</option>
            <option value="installCount">Install Count</option>
            <option value="createdAt">Date Added</option>
          </select>
        </div>

        <!-- Sort Order -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Order</label>
          <div class="flex space-x-2">
            <button type="button"
                    (click)="setSortOrder('asc')"
                    [class]="sortOrder === 'asc' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700'"
                    class="flex-1 px-4 py-2 rounded-lg font-medium transition-colors">
              Ascending
            </button>
            <button type="button"
                    (click)="setSortOrder('desc')"
                    [class]="sortOrder === 'desc' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700'"
                    class="flex-1 px-4 py-2 rounded-lg font-medium transition-colors">
              Descending
            </button>
          </div>
        </div>

        <!-- Clear Filters -->
        <button type="button"
                (click)="clearFilters()"
                class="w-full px-4 py-2 text-sm text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
          Clear All Filters
        </button>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class IntegrationSearchFilterComponent {
  filterChange = output<IntegrationSearchParams>();

  searchText = '';
  selectedCategory: IntegrationCategory | null = null;
  selectedStatus: IntegrationStatus | null = null;
  selectedPricing: PricingModel | null = null;
  installedFilter: boolean | null = null;
  sortBy: 'name' | 'rating' | 'installCount' | 'createdAt' = 'name';
  sortOrder: 'asc' | 'desc' = 'asc';

  categories = Object.values(IntegrationCategory);
  statuses = Object.values(IntegrationStatus);
  pricingModels = Object.values(PricingModel);

  private searchTimeout: any;

  onSearchChange() {
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      this.onFilterChange();
    }, 300);
  }

  onFilterChange() {
    const params: IntegrationSearchParams = {
      search: this.searchText || undefined,
      category: this.selectedCategory || undefined,
      status: this.selectedStatus || undefined,
      pricing: this.selectedPricing || undefined,
      isInstalled: this.installedFilter !== null ? this.installedFilter : undefined,
      sortBy: this.sortBy,
      sortOrder: this.sortOrder
    };
    this.filterChange.emit(params);
  }

  setSortOrder(order: 'asc' | 'desc') {
    this.sortOrder = order;
    this.onFilterChange();
  }

  clearFilters() {
    this.searchText = '';
    this.selectedCategory = null;
    this.selectedStatus = null;
    this.selectedPricing = null;
    this.installedFilter = null;
    this.sortBy = 'name';
    this.sortOrder = 'asc';
    this.onFilterChange();
  }
}