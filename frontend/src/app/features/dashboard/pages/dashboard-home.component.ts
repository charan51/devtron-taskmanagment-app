import { Component, inject, signal, computed, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { DashboardService } from '../dashboard.service';
import { QuickStatsComponent } from '../components/quick-stats.component';
import { NavigationMenuComponent } from '../components/navigation-menu.component';
import { DashboardOverviewComponent } from '../components/dashboard-overview.component';
import { DashboardData, DashboardStats } from '../models/dashboard.model';

@Component({
  selector: 'app-dashboard-home',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    QuickStatsComponent,
    NavigationMenuComponent,
    DashboardOverviewComponent
  ],
  template: `
    <div class="min-h-screen bg-gray-50">
      <!-- Header -->
      <div class="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div class="px-4 py-4">
          <div class="flex items-center justify-between">
            <div>
              <h1 class="text-xl font-bold text-gray-900">Dashboard</h1>
              <p class="text-xs text-gray-500 mt-1">Welcome back! Here's your overview</p>
            </div>
            <button
              (click)="refreshDashboard()"
              [disabled]="loading()"
              class="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              [class.opacity-50]="loading()"
            >
              <svg 
                class="w-5 h-5 text-gray-600"
                [class.animate-spin]="loading()"
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
              </svg>
            </button>
          </div>
        </div>
      </div>

      <!-- Main Content -->
      <div class="px-4 py-6">
        <!-- Loading State -->
        <div *ngIf="loading() && !dashboardData()" class="flex items-center justify-center py-12">
          <div class="text-center">
            <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
            <p class="text-sm text-gray-600">Loading dashboard...</p>
          </div>
        </div>

        <!-- Error State -->
        <div *ngIf="error()" class="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <div class="flex items-start">
            <svg class="w-5 h-5 text-red-600 mt-0.5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
            <div class="flex-1">
              <h3 class="text-sm font-medium text-red-800">Error loading dashboard</h3>
              <p class="text-xs text-red-700 mt-1">{{ error() }}</p>
              <button
                (click)="loadDashboard()"
                class="mt-2 text-xs font-medium text-red-600 hover:text-red-700"
              >
                Try again
              </button>
            </div>
          </div>
        </div>

        <!-- Access Validation Warning -->
        <div *ngIf="!hasAccess() && !loading()" class="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
          <div class="flex items-start">
            <svg class="w-5 h-5 text-yellow-600 mt-0.5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
            </svg>
            <div class="flex-1">
              <h3 class="text-sm font-medium text-yellow-800">Limited Access</h3>
              <p class="text-xs text-yellow-700 mt-1">Some features may be restricted based on your subscription tier.</p>
            </div>
          </div>
        </div>

        <!-- Dashboard Content -->
        <div *ngIf="dashboardData() && !loading()">
          <!-- Quick Stats -->
          <app-quick-stats [stats]="stats()"></app-quick-stats>

          <!-- Navigation Menu -->
          <app-navigation-menu></app-navigation-menu>

          <!-- Dashboard Overview -->
          <app-dashboard-overview [data]="dashboardData()"></app-dashboard-overview>

          <!-- Real-time Updates Indicator -->
          <div class="mt-6 text-center">
            <div class="inline-flex items-center px-3 py-2 bg-green-50 border border-green-200 rounded-full">
              <div class="w-2 h-2 bg-green-500 rounded-full animate-pulse mr-2"></div>
              <span class="text-xs text-green-700 font-medium">Live updates enabled</span>
            </div>
            <p class="text-xs text-gray-500 mt-2">Last updated: {{ lastUpdated() | date:'short' }}</p>
          </div>
        </div>

        <!-- Empty State -->
        <div *ngIf="!dashboardData() && !loading() && !error()" class="text-center py-12">
          <svg class="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
          </svg>
          <h3 class="text-sm font-medium text-gray-900 mb-2">No data available</h3>
          <p class="text-xs text-gray-500 mb-4">Start using the platform to see your dashboard</p>
          <button
            (click)="loadDashboard()"
            class="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700"
          >
            Refresh Dashboard
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class DashboardHomeComponent implements OnInit, OnDestroy {
  private dashboardService = inject(DashboardService);
  
  loading = signal(false);
  error = signal<string | null>(null);
  dashboardData = signal<DashboardData | null>(null);
  stats = signal<DashboardStats | null>(null);
  hasAccess = signal(true);
  lastUpdated = signal(new Date());
  
  private refreshInterval?: number;

  async ngOnInit() {
    await this.loadDashboard();
    await this.validateAccess();
    this.startAutoRefresh();
  }

  ngOnDestroy() {
    this.stopAutoRefresh();
  }

  async loadDashboard() {
    this.loading.set(true);
    this.error.set(null);
    
    try {
      const response = await this.dashboardService.getDashboard();
      this.dashboardData.set(response.data);
      this.stats.set(response.data.stats);
      this.lastUpdated.set(new Date());
    } catch (err: any) {
      console.error('Error loading dashboard:', err);
      this.error.set(err.message || 'Failed to load dashboard data');
    } finally {
      this.loading.set(false);
    }
  }

  async refreshDashboard() {
    if (this.loading()) return;
    
    this.loading.set(true);
    try {
      const data = await this.dashboardService.refreshData();
      this.dashboardData.set(data);
      this.stats.set(data.stats);
      this.lastUpdated.set(new Date());
    } catch (err: any) {
      console.error('Error refreshing dashboard:', err);
      this.error.set('Failed to refresh data');
    } finally {
      this.loading.set(false);
    }
  }

  async validateAccess() {
    try {
      const result = await this.dashboardService.validateAccess('dashboard');
      this.hasAccess.set(result.hasAccess);
    } catch (err) {
      console.error('Error validating access:', err);
      this.hasAccess.set(false);
    }
  }

  private startAutoRefresh() {
    // Refresh every 30 seconds for real-time updates
    this.refreshInterval = window.setInterval(() => {
      this.refreshDashboard();
    }, 30000);
  }

  private stopAutoRefresh() {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
    }
  }
}