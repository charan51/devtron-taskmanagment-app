import { Component, Input, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SystemHealth } from '../models/performance-monitoring.model';

@Component({
  selector: 'app-system-health-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white rounded-lg shadow-md p-6">
      <h2 class="text-xl font-semibold text-gray-800 mb-6">System Health Dashboard</h2>

      @if (loading()) {
        <div class="flex items-center justify-center py-12">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      } @else if (!health()) {
        <div class="text-center py-12 text-gray-500">
          <svg class="w-16 h-16 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
          <p class="text-lg font-medium">No health data available</p>
        </div>
      } @else {
        <div class="space-y-6">
          <!-- Overall Health Score -->
          <div class="bg-gradient-to-r rounded-lg p-6 text-white"
               [class.from-green-500]="health()!.overallStatus === 'healthy'"
               [class.to-green-600]="health()!.overallStatus === 'healthy'"
               [class.from-yellow-500]="health()!.overallStatus === 'warning'"
               [class.to-yellow-600]="health()!.overallStatus === 'warning'"
               [class.from-red-500]="health()!.overallStatus === 'critical'"
               [class.to-red-600]="health()!.overallStatus === 'critical'">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm opacity-90 mb-1">Overall System Status</p>
                <p class="text-3xl font-bold">{{ health()!.overallStatus | uppercase }}</p>
              </div>
              <div class="text-right">
                <p class="text-sm opacity-90 mb-1">Health Score</p>
                <div class="flex items-baseline gap-2">
                  <span class="text-5xl font-bold">{{ health()!.healthScore }}</span>
                  <span class="text-2xl">/100</span>
                </div>
              </div>
            </div>
            <p class="text-sm opacity-90 mt-4">
              Last updated: {{ health()!.lastUpdated | date:'medium' }}
            </p>
          </div>

          <!-- Resource Usage Grid -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <!-- CPU Usage -->
            <div class="border rounded-lg p-5">
              <div class="flex items-center justify-between mb-3">
                <h3 class="text-sm font-medium text-gray-600">CPU Usage</h3>
                <span class="text-2xl font-bold" [class.text-green-600]="health()!.cpuUsage < 70"
                      [class.text-yellow-600]="health()!.cpuUsage >= 70 && health()!.cpuUsage < 90"
                      [class.text-red-600]="health()!.cpuUsage >= 90">
                  {{ health()!.cpuUsage }}%
                </span>
              </div>
              <div class="w-full bg-gray-200 rounded-full h-3">
                <div class="h-3 rounded-full transition-all"
                     [class.bg-green-500]="health()!.cpuUsage < 70"
                     [class.bg-yellow-500]="health()!.cpuUsage >= 70 && health()!.cpuUsage < 90"
                     [class.bg-red-500]="health()!.cpuUsage >= 90"
                     [style.width.%]="health()!.cpuUsage"></div>
              </div>
            </div>

            <!-- Memory Usage -->
            <div class="border rounded-lg p-5">
              <div class="flex items-center justify-between mb-3">
                <h3 class="text-sm font-medium text-gray-600">Memory Usage</h3>
                <span class="text-2xl font-bold" [class.text-green-600]="health()!.memoryUsage < 70"
                      [class.text-yellow-600]="health()!.memoryUsage >= 70 && health()!.memoryUsage < 90"
                      [class.text-red-600]="health()!.memoryUsage >= 90">
                  {{ health()!.memoryUsage }}%
                </span>
              </div>
              <div class="w-full bg-gray-200 rounded-full h-3">
                <div class="h-3 rounded-full transition-all"
                     [class.bg-green-500]="health()!.memoryUsage < 70"
                     [class.bg-yellow-500]="health()!.memoryUsage >= 70 && health()!.memoryUsage < 90"
                     [class.bg-red-500]="health()!.memoryUsage >= 90"
                     [style.width.%]="health()!.memoryUsage"></div>
              </div>
            </div>

            <!-- Disk Usage -->
            <div class="border rounded-lg p-5">
              <div class="flex items-center justify-between mb-3">
                <h3 class="text-sm font-medium text-gray-600">Disk Usage</h3>
                <span class="text-2xl font-bold" [class.text-green-600]="health()!.diskUsage < 70"
                      [class.text-yellow-600]="health()!.diskUsage >= 70 && health()!.diskUsage < 90"
                      [class.text-red-600]="health()!.diskUsage >= 90">
                  {{ health()!.diskUsage }}%
                </span>
              </div>
              <div class="w-full bg-gray-200 rounded-full h-3">
                <div class="h-3 rounded-full transition-all"
                     [class.bg-green-500]="health()!.diskUsage < 70"
                     [class.bg-yellow-500]="health()!.diskUsage >= 70 && health()!.diskUsage < 90"
                     [class.bg-red-500]="health()!.diskUsage >= 90"
                     [style.width.%]="health()!.diskUsage"></div>
              </div>
            </div>

            <!-- Active Connections -->
            <div class="border rounded-lg p-5">
              <div class="flex items-center justify-between mb-3">
                <h3 class="text-sm font-medium text-gray-600">Active Connections</h3>
                <span class="text-2xl font-bold text-blue-600">
                  {{ health()!.activeConnections }}
                </span>
              </div>
              <div class="flex items-center gap-2 text-sm text-gray-600">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                <span>Current active users and services</span>
              </div>
            </div>
          </div>

          <!-- Error Rate -->
          <div class="border rounded-lg p-5">
            <div class="flex items-center justify-between mb-3">
              <div>
                <h3 class="text-sm font-medium text-gray-600">Error Rate</h3>
                <p class="text-xs text-gray-500 mt-1">Percentage of failed requests</p>
              </div>
              <span class="text-3xl font-bold" [class.text-green-600]="health()!.errorRate < 1"
                    [class.text-yellow-600]="health()!.errorRate >= 1 && health()!.errorRate < 5"
                    [class.text-red-600]="health()!.errorRate >= 5">
                {{ health()!.errorRate }}%
              </span>
            </div>
            <div class="w-full bg-gray-200 rounded-full h-3">
              <div class="h-3 rounded-full transition-all"
                   [class.bg-green-500]="health()!.errorRate < 1"
                   [class.bg-yellow-500]="health()!.errorRate >= 1 && health()!.errorRate < 5"
                   [class.bg-red-500]="health()!.errorRate >= 5"
                   [style.width.%]="Math.min(health()!.errorRate * 10, 100)"></div>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`:host { display: block; }`]
})
export class SystemHealthDashboardComponent {
  @Input() set healthData(value: SystemHealth | null) {
    this.health.set(value);
  }
  @Input() set isLoading(value: boolean) {
    this.loading.set(value);
  }

  health = signal<SystemHealth | null>(null);
  loading = signal(false);
  Math = Math;
}