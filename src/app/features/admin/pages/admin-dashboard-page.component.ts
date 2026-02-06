import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AdminModuleService } from '../admin.service';
import { AdminStatsComponent } from '../components/admin-stats.component';
import { StatisticsChartsComponent } from '../components/statistics-charts.component';
import { DashboardStats, ChartData } from '../models/admin.model';

@Component({
  selector: 'app-admin-dashboard-page',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    AdminStatsComponent,
    StatisticsChartsComponent
  ],
  template: `
    <div class="container mx-auto px-4 py-8">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p class="text-gray-600 mt-2">Monitor system activity, manage users, and oversee tasks</p>
      </div>

      <!-- Loading State -->
      @if (loading()) {
        <div class="flex items-center justify-center py-12">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      }

      <!-- Error State -->
      @if (error()) {
        <div class="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <div class="flex items-center">
            <svg class="w-5 h-5 text-red-600 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
            </svg>
            <span class="text-red-800">{{ error() }}</span>
          </div>
        </div>
      }

      <!-- Dashboard Content -->
      @if (!loading() && !error()) {
        <!-- Statistics Cards -->
        <div class="mb-8">
          <app-admin-stats [stats]="stats()" />
        </div>

        <!-- Quick Actions -->
        <div class="mb-8">
          <h2 class="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <a
              routerLink="/admin/users"
              class="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow border-l-4 border-blue-500"
            >
              <div class="flex items-center">
                <div class="bg-blue-100 rounded-full p-3 mr-4">
                  <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                </div>
                <div>
                  <h3 class="text-lg font-semibold text-gray-900">Manage Users</h3>
                  <p class="text-sm text-gray-600">View and manage user accounts</p>
                </div>
              </div>
            </a>

            <a
              routerLink="/admin/tasks"
              class="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow border-l-4 border-purple-500"
            >
              <div class="flex items-center">
                <div class="bg-purple-100 rounded-full p-3 mr-4">
                  <svg class="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <div>
                  <h3 class="text-lg font-semibold text-gray-900">Oversee Tasks</h3>
                  <p class="text-sm text-gray-600">Monitor and manage all tasks</p>
                </div>
              </div>
            </a>

            <a
              routerLink="/admin/audit-logs"
              class="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow border-l-4 border-orange-500"
            >
              <div class="flex items-center">
                <div class="bg-orange-100 rounded-full p-3 mr-4">
                  <svg class="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div>
                  <h3 class="text-lg font-semibold text-gray-900">Audit Logs</h3>
                  <p class="text-sm text-gray-600">Review system activity logs</p>
                </div>
              </div>
            </a>
          </div>
        </div>

        <!-- Charts -->
        <div class="mb-8">
          <h2 class="text-xl font-semibold text-gray-900 mb-4">Analytics</h2>
          <app-statistics-charts
            [userGrowthData]="userGrowthData()"
            [taskStatusData]="taskStatusData()"
            [activityData]="activityData()"
          />
        </div>
      }
    </div>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class AdminDashboardPageComponent implements OnInit {
  private service = inject(AdminModuleService);

  stats = signal<DashboardStats | null>(null);
  userGrowthData = signal<ChartData | null>(null);
  taskStatusData = signal<ChartData | null>(null);
  activityData = signal<ChartData | null>(null);
  loading = signal(false);
  error = signal<string | null>(null);

  async ngOnInit() {
    await this.loadDashboardData();
  }

  async loadDashboardData() {
    this.loading.set(true);
    this.error.set(null);

    try {
      const [stats, userGrowth, taskStatus, activity] = await Promise.all([
        this.service.getDashboardStats(),
        this.service.getUserGrowthChart('month'),
        this.service.getTaskStatusChart(),
        this.service.getActivityChart(7)
      ]);

      this.stats.set(stats);
      this.userGrowthData.set(userGrowth);
      this.taskStatusData.set(taskStatus);
      this.activityData.set(activity);
    } catch (err: any) {
      this.error.set(err.message || 'Failed to load dashboard data');
    } finally {
      this.loading.set(false);
    }
  }
}