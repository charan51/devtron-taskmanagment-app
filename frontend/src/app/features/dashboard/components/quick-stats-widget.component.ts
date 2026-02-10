import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardStats } from '../models/dashboard.model';

@Component({
  selector: 'app-quick-stats-widget',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="grid grid-cols-2 gap-4">
      <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-600">Total Users</p>
            <p class="text-2xl font-bold text-gray-900 mt-1">
              {{ stats()?.totalUsers || 0 | number }}
            </p>
            @if (stats()?.growth?.users) {
              <div class="flex items-center mt-2">
                <span
                  class="text-xs font-medium"
                  [class.text-green-600]="stats()!.growth.users > 0"
                  [class.text-red-600]="stats()!.growth.users < 0"
                >
                  {{ stats()!.growth.users > 0 ? '+' : '' }}{{ stats()!.growth.users }}%
                </span>
              </div>
            }
          </div>
          <div class="p-3 bg-blue-100 rounded-lg">
            <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-600">Subscriptions</p>
            <p class="text-2xl font-bold text-gray-900 mt-1">
              {{ stats()?.activeSubscriptions || 0 | number }}
            </p>
            @if (stats()?.growth?.subscriptions) {
              <div class="flex items-center mt-2">
                <span
                  class="text-xs font-medium"
                  [class.text-green-600]="stats()!.growth.subscriptions > 0"
                  [class.text-red-600]="stats()!.growth.subscriptions < 0"
                >
                  {{ stats()!.growth.subscriptions > 0 ? '+' : '' }}{{ stats()!.growth.subscriptions }}%
                </span>
              </div>
            }
          </div>
          <div class="p-3 bg-green-100 rounded-lg">
            <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-600">API Calls</p>
            <p class="text-2xl font-bold text-gray-900 mt-1">
              {{ stats()?.apiCalls || 0 | number }}
            </p>
            @if (stats()?.growth?.apiCalls) {
              <div class="flex items-center mt-2">
                <span
                  class="text-xs font-medium"
                  [class.text-green-600]="stats()!.growth.apiCalls > 0"
                  [class.text-red-600]="stats()!.growth.apiCalls < 0"
                >
                  {{ stats()!.growth.apiCalls > 0 ? '+' : '' }}{{ stats()!.growth.apiCalls }}%
                </span>
              </div>
            }
          </div>
          <div class="p-3 bg-purple-100 rounded-lg">
            <svg class="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-600">Revenue</p>
            <p class="text-2xl font-bold text-gray-900 mt-1">
              ${{ stats()?.revenue || 0 | number:'1.0-0' }}
            </p>
            @if (stats()?.growth?.revenue) {
              <div class="flex items-center mt-2">
                <span
                  class="text-xs font-medium"
                  [class.text-green-600]="stats()!.growth.revenue > 0"
                  [class.text-red-600]="stats()!.growth.revenue < 0"
                >
                  {{ stats()!.growth.revenue > 0 ? '+' : '' }}{{ stats()!.growth.revenue }}%
                </span>
              </div>
            }
          </div>
          <div class="p-3 bg-yellow-100 rounded-lg">
            <svg class="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class QuickStatsWidgetComponent {
  stats = input<DashboardStats | null>(null);
}