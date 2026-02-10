import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { DashboardService } from '../dashboard.service';
import { DashboardHeaderComponent } from '../components/dashboard-header.component';
import { QuickStatsWidgetComponent } from '../components/quick-stats-widget.component';
import { NavigationMenuComponent } from '../components/navigation-menu.component';
import { RecentActivityWidgetComponent } from '../components/recent-activity-widget.component';
import {
  DashboardStats,
  RecentActivity,
  PerformanceMetric,
  SubscriptionTier
} from '../models/dashboard.model';

@Component({
  selector: 'app-dashboard-home',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    DashboardHeaderComponent,
    QuickStatsWidgetComponent,
    NavigationMenuComponent,
    RecentActivityWidgetComponent
  ],
  template: `
    <div class="min-h-screen bg-gray-50">
      <app-dashboard-header
        [title]="'Dashboard'"
        [subtitle]="'Welcome back! Here\'s what\'s happening with your application.'"
        [refreshing]="refreshing()"
        (onRefresh)="handleRefresh()"
        (onExport)="handleExport()"
        (onSettings)="handleSettings()"
      />

      <div class="container mx-auto px-4 py-6">
        @if (error()) {
          <div class="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div class="flex items-start gap-3">
              <svg class="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div class="flex-1">
                <h3 class="text-sm font-medium text-red-800">Error loading dashboard</h3>
                <p class="text-sm text-red-700 mt-1">{{ error() }}</p>
                <button
                  (click)="handleRefresh()"
                  class="mt-2 text-sm font-medium text-red-600 hover:text-red-700"
                >
                  Try again
                </button>
              </div>
            </div>
          </div>
        }

        @if (loading()) {
          <div class="space-y-6">
            <div class="grid grid-cols-2 gap-4">
              @for (item of [1,2,3,4]; track item) {
                <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4 animate-pulse">
                  <div class="h-4 bg-gray-200 rounded w-1/2 mb-3"></div>
                  <div class="h-8 bg-gray-200 rounded w-3/4"></div>
                </div>
              }
            </div>
          </div>
        } @else {
          <div class="space-y-6">
            <!-- Quick Stats -->
            <app-quick-stats-widget [stats]="stats()" />

            <!-- Performance Metrics -->
            @if (performanceMetrics()?.length) {
              <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                <h3 class="text-lg font-semibold text-gray-900 mb-4">Performance Metrics</h3>
                <div class="space-y-3">
                  @for (metric of performanceMetrics(); track metric.id) {
                    <div class="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                      <div class="flex-1">
                        <p class="text-sm font-medium text-gray-900">{{ metric.name }}</p>
                        <p class="text-xs text-gray-600 mt-1">
                          {{ metric.value }} {{ metric.unit }}
                        </p>
                      </div>
                      <span
                        class="px-3 py-1 text-xs font-medium rounded-full"
                        [ngClass]="{
                          'bg-green-100 text-green-700': metric.status === 'good',
                          'bg-yellow-100 text-yellow-700': metric.status === 'warning',
                          'bg-red-100 text-red-700': metric.status === 'critical'
                        }"
                      >
                        {{ metric.status }}
                      </span>
                    </div>
                  }
                </div>
              </div>
            }

            <!-- Subscription Tiers -->
            @if (subscriptionTiers()?.length) {
              <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                <h3 class="text-lg font-semibold text-gray-900 mb-4">Subscription Overview</h3>
                <div class="space-y-3">
                  @for (tier of subscriptionTiers(); track tier.id) {
                    <div class="p-3 rounded-lg border border-gray-200">
                      <div class="flex items-center justify-between mb-2">
                        <h4 class="text-sm font-semibold text-gray-900">{{ tier.name }}</h4>
                        <span class="text-sm font-medium text-gray-600">
                          ${{ tier.price }}/mo
                        </span>
                      </div>
                      <div class="flex items-center justify-between text-xs text-gray-600">
                        <span>{{ tier.activeUsers }}/{{ tier.maxUsers }} users</span>
                        <span>{{ tier.apiLimit | number }} API calls</span>
                      </div>
                      <div class="mt-2 w-full bg-gray-200 rounded-full h-2">
                        <div
                          class="bg-blue-600 h-2 rounded-full transition-all"
                          [style.width.%]="(tier.activeUsers / tier.maxUsers) * 100"
                        ></div>
                      </div>
                    </div>
                  }
                </div>
              </div>
            }

            <!-- Navigation Menu -->
            <app-navigation-menu />

            <!-- Recent Activity -->
            <app-recent-activity-widget
              [activities]="recentActivities()"
              [loading]="activitiesLoading()"
            />

            <!-- API Access Stats -->
            @if (apiStats()) {
              <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                <h3 class="text-lg font-semibold text-gray-900 mb-4">API Access Statistics</h3>
                <div class="grid grid-cols-2 gap-4">
                  <div class="p-3 rounded-lg bg-blue-50">
                    <p class="text-xs text-blue-600 font-medium">Total Calls</p>
                    <p class="text-2xl font-bold text-blue-900 mt-1">
                      {{ apiStats()!.totalCalls | number }}
                    </p>
                  </div>
                  <div class="p-3 rounded-lg bg-green-50">
                    <p class="text-xs text-green-600 font-medium">Success Rate</p>
                    <p class="text-2xl font-bold text-green-900 mt-1">
                      {{ apiStats()!.successRate }}%
                    </p>
                  </div>
                  <div class="p-3 rounded-lg bg-purple-50">
                    <p class="text-xs text-purple-600 font-medium">Avg Response</p>
                    <p class="text-2xl font-bold text-purple-900 mt-1">
                      {{ apiStats()!.averageResponseTime }}ms
                    </p>
                  </div>
                  <div class="p-3 rounded-lg bg-red-50">
                    <p class="text-xs text-red-600 font-medium">Error Rate</p>
                    <p class="text-2xl font-bold text-red-900 mt-1">
                      {{ apiStats()!.errorRate }}%
                    </p>
                  </div>
                </div>
              </div>
            }
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class DashboardHomeComponent implements OnInit {
  private dashboardService = inject(DashboardService);

  stats = signal<DashboardStats | null>(null);
  recentActivities = signal<RecentActivity[]>([]);
  performanceMetrics = signal<PerformanceMetric[]>([]);
  subscriptionTiers = signal<SubscriptionTier[]>([]);
  apiStats = signal<any>(null);
  
  loading = signal(false);
  activitiesLoading = signal(false);
  refreshing = signal(false);
  error = signal<string | null>(null);

  async ngOnInit() {
    await this.loadDashboardData();
  }

  async loadDashboardData() {
    this.loading.set(true);
    this.error.set(null);

    try {
      // Load all dashboard data in parallel
      const [stats, activities, performance, tiers, apiStats] = await Promise.all([
        this.dashboardService.getDashboardStats(),
        this.dashboardService.getRecentActivity(10),
        this.dashboardService.getPerformanceMetrics(),
        this.dashboardService.getSubscriptionTiers(),
        this.dashboardService.getApiAccessStats('24h')
      ]);

      this.stats.set(stats);
      this.recentActivities.set(activities);
      this.performanceMetrics.set(performance);
      this.subscriptionTiers.set(tiers);
      this.apiStats.set(apiStats);
    } catch (err: any) {
      console.error('Error loading dashboard:', err);
      this.error.set(err.message || 'Failed to load dashboard data');
    } finally {
      this.loading.set(false);
    }
  }

  async handleRefresh() {
    this.refreshing.set(true);
    try {
      await this.dashboardService.refreshDashboard();
      await this.loadDashboardData();
    } catch (err: any) {
      console.error('Error refreshing dashboard:', err);
      this.error.set('Failed to refresh dashboard');
    } finally {
      this.refreshing.set(false);
    }
  }

  async handleExport() {
    try {
      const exportOptions = {
        format: 'pdf' as const,
        dateRange: {
          start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          end: new Date().toISOString()
        },
        metrics: ['users', 'subscriptions', 'apiCalls', 'revenue']
      };

      const blob = await this.dashboardService.exportAnalytics(exportOptions);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `dashboard-export-${new Date().toISOString().split('T')[0]}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      console.error('Error exporting dashboard:', err);
      this.error.set('Failed to export dashboard data');
    }
  }

  handleSettings() {
    // Navigate to settings or open settings modal
    console.log('Opening dashboard settings...');
  }
}