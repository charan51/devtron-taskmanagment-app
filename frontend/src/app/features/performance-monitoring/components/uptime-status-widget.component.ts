import { Component, Input, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UptimeStatus } from '../models/performance-monitoring.model';

@Component({
  selector: 'app-uptime-status-widget',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white rounded-lg shadow-md p-6">
      <h2 class="text-xl font-semibold text-gray-800 mb-6">Service Uptime Status</h2>

      @if (loading()) {
        <div class="flex items-center justify-center py-12">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      } @else if (services().length === 0) {
        <div class="text-center py-12 text-gray-500">
          <svg class="w-16 h-16 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
          </svg>
          <p class="text-lg font-medium">No services monitored</p>
        </div>
      } @else {
        <div class="space-y-4">
          <!-- Overall Status Summary -->
          <div class="bg-gray-50 rounded-lg p-4 mb-6">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm text-gray-600">Overall System Status</p>
                <p class="text-2xl font-bold" [class.text-green-600]="overallStatus() === 'up'"
                   [class.text-yellow-600]="overallStatus() === 'degraded'"
                   [class.text-red-600]="overallStatus() === 'down'">
                  {{ overallStatus() | uppercase }}
                </p>
              </div>
              <div class="text-right">
                <p class="text-sm text-gray-600">Average Uptime</p>
                <p class="text-2xl font-bold text-gray-900">{{ averageUptime() }}%</p>
              </div>
            </div>
          </div>

          <!-- Service List -->
          @for (service of services(); track service.id) {
            <div class="border rounded-lg p-4 hover:shadow-md transition-shadow">
              <div class="flex items-center justify-between mb-3">
                <div class="flex items-center gap-3">
                  <div class="w-3 h-3 rounded-full"
                       [class.bg-green-500]="service.status === 'up'"
                       [class.bg-yellow-500]="service.status === 'degraded'"
                       [class.bg-red-500]="service.status === 'down'"
                       [class.animate-pulse]="service.status !== 'up'"></div>
                  <h3 class="text-lg font-semibold text-gray-800">{{ service.serviceName }}</h3>
                </div>
                <span class="px-3 py-1 text-sm font-medium rounded-full"
                      [class.bg-green-100]="service.status === 'up'"
                      [class.text-green-800]="service.status === 'up'"
                      [class.bg-yellow-100]="service.status === 'degraded'"
                      [class.text-yellow-800]="service.status === 'degraded'"
                      [class.bg-red-100]="service.status === 'down'"
                      [class.text-red-800]="service.status === 'down'">
                  {{ service.status | uppercase }}
                </span>
              </div>

              <div class="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <p class="text-gray-600">Uptime</p>
                  <p class="font-semibold text-gray-900">{{ service.uptime }}%</p>
                </div>
                <div>
                  <p class="text-gray-600">Response Time</p>
                  <p class="font-semibold text-gray-900">{{ service.responseTime }}ms</p>
                </div>
                <div>
                  <p class="text-gray-600">Incidents</p>
                  <p class="font-semibold" [class.text-red-600]="service.incidents > 0"
                     [class.text-gray-900]="service.incidents === 0">
                    {{ service.incidents }}
                  </p>
                </div>
                <div>
                  <p class="text-gray-600">Last Checked</p>
                  <p class="font-semibold text-gray-900">{{ service.lastChecked | date:'short' }}</p>
                </div>
              </div>

              <!-- Uptime Bar -->
              <div class="mt-4">
                <div class="w-full bg-gray-200 rounded-full h-2">
                  <div class="h-2 rounded-full transition-all"
                       [class.bg-green-500]="service.status === 'up'"
                       [class.bg-yellow-500]="service.status === 'degraded'"
                       [class.bg-red-500]="service.status === 'down'"
                       [style.width.%]="service.uptime"></div>
                </div>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`:host { display: block; }`]
})
export class UptimeStatusWidgetComponent {
  @Input() set statusData(value: UptimeStatus[]) {
    this.services.set(value || []);
  }
  @Input() set isLoading(value: boolean) {
    this.loading.set(value);
  }

  services = signal<UptimeStatus[]>([]);
  loading = signal(false);

  overallStatus = computed(() => {
    const statuses = this.services().map(s => s.status);
    if (statuses.some(s => s === 'down')) return 'down';
    if (statuses.some(s => s === 'degraded')) return 'degraded';
    return 'up';
  });

  averageUptime = computed(() => {
    const services = this.services();
    if (services.length === 0) return 0;
    const total = services.reduce((sum, s) => sum + s.uptime, 0);
    return (total / services.length).toFixed(2);
  });
}