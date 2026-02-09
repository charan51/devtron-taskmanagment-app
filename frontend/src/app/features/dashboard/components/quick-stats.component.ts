import { Component, Input, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardStats } from '../models/dashboard.model';

@Component({
  selector: 'app-quick-stats',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="grid grid-cols-2 gap-4 mb-6">
      <div 
        *ngFor="let stat of displayStats()"
        class="bg-white rounded-lg shadow-sm p-4 border border-gray-200"
      >
        <div class="flex items-center justify-between mb-2">
          <span class="text-sm font-medium text-gray-600">{{ stat.label }}</span>
          <span 
            class="text-xs px-2 py-1 rounded-full"
            [ngClass]="{
              'bg-green-100 text-green-700': stat.growth >= 0,
              'bg-red-100 text-red-700': stat.growth < 0
            }"
          >
            {{ stat.growth >= 0 ? '+' : '' }}{{ stat.growth }}%
          </span>
        </div>
        <div class="flex items-baseline">
          <span class="text-2xl font-bold text-gray-900">{{ stat.value | number }}</span>
          <span class="ml-2 text-xs text-gray-500">{{ stat.unit }}</span>
        </div>
        <div class="mt-2 flex items-center">
          <svg 
            *ngIf="stat.growth >= 0"
            class="w-4 h-4 text-green-500 mr-1" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 10l7-7m0 0l7 7m-7-7v18"></path>
          </svg>
          <svg 
            *ngIf="stat.growth < 0"
            class="w-4 h-4 text-red-500 mr-1" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path>
          </svg>
          <span class="text-xs text-gray-500">vs last period</span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class QuickStatsComponent {
  @Input() set stats(value: DashboardStats | null) {
    if (value) {
      this._stats.set(value);
    }
  }

  private _stats = signal<DashboardStats | null>(null);

  displayStats = computed(() => {
    const stats = this._stats();
    if (!stats) return [];

    return [
      {
        label: 'Total Users',
        value: stats.totalUsers,
        growth: stats.growth.users,
        unit: ''
      },
      {
        label: 'Active Subscriptions',
        value: stats.activeSubscriptions,
        growth: stats.growth.subscriptions,
        unit: ''
      },
      {
        label: 'API Calls',
        value: stats.apiCalls,
        growth: stats.growth.apiCalls,
        unit: 'calls'
      },
      {
        label: 'Revenue',
        value: stats.revenue,
        growth: stats.growth.revenue,
        unit: '$'
      }
    ];
  });
}