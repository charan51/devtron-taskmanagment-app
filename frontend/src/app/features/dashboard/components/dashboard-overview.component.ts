import { Component, Input, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { DashboardData, SubscriptionTier, ApiUsage, PerformanceMetric } from '../models/dashboard.model';

@Component({
  selector: 'app-dashboard-overview',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="space-y-6">
      <!-- Subscription Tiers Overview -->
      <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-sm font-semibold text-gray-700">Subscription Tiers</h3>
          <a routerLink="/subscriptions" class="text-xs text-blue-600 hover:text-blue-700">View All →</a>
        </div>
        <div class="space-y-3">
          <div 
            *ngFor="let tier of subscriptionTiers()"
            class="flex items-center justify-between p-3 rounded-lg border border-gray-200"
          >
            <div class="flex items-center space-x-3">
              <div 
                class="w-3 h-3 rounded-full"
                [style.backgroundColor]="tier.color"
              ></div>
              <div>
                <div class="text-sm font-medium text-gray-900">{{ tier.name }}</div>
                <div class="text-xs text-gray-500">{{ tier.activeUsers }} active users</div>
              </div>
            </div>
            <div class="text-right">
              <div class="text-sm font-semibold text-gray-900">\${{ tier.price }}/mo</div>
              <div class="text-xs text-gray-500">{{ tier.apiLimit | number }} API calls</div>
            </div>
          </div>
        </div>
      </div>

      <!-- API Usage -->
      <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-sm font-semibold text-gray-700">Top API Endpoints</h3>
          <a routerLink="/api-access" class="text-xs text-blue-600 hover:text-blue-700">View All →</a>
        </div>
        <div class="space-y-2">
          <div 
            *ngFor="let usage of apiUsage()"
            class="flex items-center justify-between py-2 border-b border-gray-100 last:border-0"
          >
            <div class="flex-1">
              <div class="text-xs font-medium text-gray-900 truncate">{{ usage.endpoint }}</div>
              <div class="text-xs text-gray-500">Avg: {{ usage.avgResponseTime }}ms</div>
            </div>
            <div class="text-right ml-4">
              <div class="text-xs font-semibold text-gray-900">{{ usage.calls | number }}</div>
              <div 
                class="text-xs"
                [ngClass]="{
                  'text-green-600': usage.errorRate < 1,
                  'text-yellow-600': usage.errorRate >= 1 && usage.errorRate < 5,
                  'text-red-600': usage.errorRate >= 5
                }"
              >
                {{ usage.errorRate }}% errors
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Performance Metrics -->
      <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-sm font-semibold text-gray-700">Performance Metrics</h3>
          <a routerLink="/performance" class="text-xs text-blue-600 hover:text-blue-700">View All →</a>
        </div>
        <div class="space-y-3">
          <div 
            *ngFor="let metric of performanceMetrics()"
            class="flex items-center justify-between"
          >
            <div class="flex-1">
              <div class="text-xs font-medium text-gray-900">{{ metric.metric }}</div>
              <div class="mt-1 w-full bg-gray-200 rounded-full h-2">
                <div 
                  class="h-2 rounded-full transition-all duration-300"
                  [ngClass]="{
                    'bg-green-500': metric.status === 'good',
                    'bg-yellow-500': metric.status === 'warning',
                    'bg-red-500': metric.status === 'critical'
                  }"
                  [style.width.%]="(metric.value / metric.threshold) * 100"
                ></div>
              </div>
            </div>
            <div class="ml-4 text-right">
              <div class="text-xs font-semibold text-gray-900">{{ metric.value }}{{ metric.unit }}</div>
              <div class="text-xs text-gray-500">of {{ metric.threshold }}{{ metric.unit }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class DashboardOverviewComponent {
  @Input() set data(value: DashboardData | null) {
    if (value) {
      this._data.set(value);
    }
  }

  private _data = signal<DashboardData | null>(null);

  subscriptionTiers = computed(() => this._data()?.subscriptionTiers || []);
  apiUsage = computed(() => this._data()?.apiUsage?.slice(0, 5) || []);
  performanceMetrics = computed(() => this._data()?.performance || []);
}