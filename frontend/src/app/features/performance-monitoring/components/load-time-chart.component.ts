import { Component, Input, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoadTimeData } from '../models/performance-monitoring.model';

@Component({
  selector: 'app-load-time-chart',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white rounded-lg shadow-md p-6">
      <div class="flex items-center justify-between mb-6">
        <h2 class="text-xl font-semibold text-gray-800">Load Time Analysis</h2>
        <select
          [(ngModel)]="selectedTimeRange"
          (change)="onTimeRangeChange()"
          class="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
          <option value="1">Last Hour</option>
          <option value="6">Last 6 Hours</option>
          <option value="24">Last 24 Hours</option>
          <option value="168">Last Week</option>
        </select>
      </div>

      @if (loading()) {
        <div class="flex items-center justify-center py-12">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      } @else if (loadTimeData().length === 0) {
        <div class="text-center py-12 text-gray-500">
          <svg class="w-16 h-16 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          <p class="text-lg font-medium">No load time data available</p>
        </div>
      } @else {
        <div class="space-y-6">
          <!-- Summary Stats -->
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div class="bg-blue-50 rounded-lg p-4">
              <p class="text-sm text-blue-600 font-medium mb-1">Avg Page Load</p>
              <p class="text-2xl font-bold text-blue-900">{{ averagePageLoad() }}ms</p>
            </div>
            <div class="bg-green-50 rounded-lg p-4">
              <p class="text-sm text-green-600 font-medium mb-1">Avg API Response</p>
              <p class="text-2xl font-bold text-green-900">{{ averageApiResponse() }}ms</p>
            </div>
            <div class="bg-purple-50 rounded-lg p-4">
              <p class="text-sm text-purple-600 font-medium mb-1">Avg DB Query</p>
              <p class="text-2xl font-bold text-purple-900">{{ averageDbQuery() }}ms</p>
            </div>
            <div class="bg-orange-50 rounded-lg p-4">
              <p class="text-sm text-orange-600 font-medium mb-1">Avg Render</p>
              <p class="text-2xl font-bold text-orange-900">{{ averageRender() }}ms</p>
            </div>
          </div>

          <!-- Simple Bar Chart Visualization -->
          <div class="border rounded-lg p-4">
            <h3 class="text-sm font-medium text-gray-700 mb-4">Load Time Breakdown (Last 10 Samples)</h3>
            <div class="space-y-3">
              @for (data of recentData(); track data.timestamp) {
                <div>
                  <div class="flex items-center justify-between text-xs text-gray-600 mb-1">
                    <span>{{ data.timestamp | date:'short' }}</span>
                    <span class="font-medium">{{ data.total }}ms total</span>
                  </div>
                  <div class="flex gap-1 h-8">
                    <div class="bg-blue-500 rounded-l flex items-center justify-center text-white text-xs font-medium"
                         [style.width.%]="(data.pageLoadTime / data.total) * 100"
                         [title]="'Page Load: ' + data.pageLoadTime + 'ms'">
                      @if ((data.pageLoadTime / data.total) * 100 > 15) {
                        {{ data.pageLoadTime }}ms
                      }
                    </div>
                    <div class="bg-green-500 flex items-center justify-center text-white text-xs font-medium"
                         [style.width.%]="(data.apiResponseTime / data.total) * 100"
                         [title]="'API: ' + data.apiResponseTime + 'ms'">
                      @if ((data.apiResponseTime / data.total) * 100 > 15) {
                        {{ data.apiResponseTime }}ms
                      }
                    </div>
                    <div class="bg-purple-500 flex items-center justify-center text-white text-xs font-medium"
                         [style.width.%]="(data.databaseQueryTime / data.total) * 100"
                         [title]="'DB: ' + data.databaseQueryTime + 'ms'">
                      @if ((data.databaseQueryTime / data.total) * 100 > 15) {
                        {{ data.databaseQueryTime }}ms
                      }
                    </div>
                    <div class="bg-orange-500 rounded-r flex items-center justify-center text-white text-xs font-medium"
                         [style.width.%]="(data.renderTime / data.total) * 100"
                         [title]="'Render: ' + data.renderTime + 'ms'">
                      @if ((data.renderTime / data.total) * 100 > 15) {
                        {{ data.renderTime }}ms
                      }
                    </div>
                  </div>
                </div>
              }
            </div>
          </div>

          <!-- Legend -->
          <div class="flex flex-wrap gap-4 text-sm">
            <div class="flex items-center gap-2">
              <div class="w-4 h-4 bg-blue-500 rounded"></div>
              <span class="text-gray-700">Page Load Time</span>
            </div>
            <div class="flex items-center gap-2">
              <div class="w-4 h-4 bg-green-500 rounded"></div>
              <span class="text-gray-700">API Response Time</span>
            </div>
            <div class="flex items-center gap-2">
              <div class="w-4 h-4 bg-purple-500 rounded"></div>
              <span class="text-gray-700">Database Query Time</span>
            </div>
            <div class="flex items-center gap-2">
              <div class="w-4 h-4 bg-orange-500 rounded"></div>
              <span class="text-gray-700">Render Time</span>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`:host { display: block; }`]
})
export class LoadTimeChartComponent {
  @Input() set chartData(value: LoadTimeData[]) {
    this.loadTimeData.set(value || []);
  }
  @Input() set isLoading(value: boolean) {
    this.loading.set(value);
  }

  loadTimeData = signal<LoadTimeData[]>([]);
  loading = signal(false);
  selectedTimeRange = '24';

  recentData = computed(() => {
    return this.loadTimeData()
      .slice(-10)
      .map(d => ({
        ...d,
        total: d.pageLoadTime + d.apiResponseTime + d.databaseQueryTime + d.renderTime
      }));
  });

  averagePageLoad = computed(() => {
    const data = this.loadTimeData();
    if (data.length === 0) return 0;
    const sum = data.reduce((acc, d) => acc + d.pageLoadTime, 0);
    return Math.round(sum / data.length);
  });

  averageApiResponse = computed(() => {
    const data = this.loadTimeData();
    if (data.length === 0) return 0;
    const sum = data.reduce((acc, d) => acc + d.apiResponseTime, 0);
    return Math.round(sum / data.length);
  });

  averageDbQuery = computed(() => {
    const data = this.loadTimeData();
    if (data.length === 0) return 0;
    const sum = data.reduce((acc, d) => acc + d.databaseQueryTime, 0);
    return Math.round(sum / data.length);
  });

  averageRender = computed(() => {
    const data = this.loadTimeData();
    if (data.length === 0) return 0;
    const sum = data.reduce((acc, d) => acc + d.renderTime, 0);
    return Math.round(sum / data.length);
  });

  onTimeRangeChange() {
    // Emit event to parent to fetch new data based on time range
    console.log('Time range changed to:', this.selectedTimeRange);
  }
}