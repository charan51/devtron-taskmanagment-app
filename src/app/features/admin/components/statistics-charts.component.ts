import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChartData } from '../models/admin.model';

@Component({
  selector: 'app-statistics-charts',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- User Growth Chart -->
      @if (userGrowthData) {
        <div class="bg-white rounded-lg shadow-md p-6">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">User Growth</h3>
          <div class="h-64 flex items-end justify-around space-x-2">
            @for (value of userGrowthData.datasets[0].data; track $index) {
              <div class="flex-1 flex flex-col items-center">
                <div 
                  class="w-full bg-blue-500 rounded-t transition-all duration-300 hover:bg-blue-600"
                  [style.height.%]="getBarHeight(value, userGrowthData.datasets[0].data)"
                  [title]="userGrowthData.labels[$index] + ': ' + value"
                >
                </div>
                <span class="text-xs text-gray-600 mt-2">{{ userGrowthData.labels[$index] }}</span>
              </div>
            }
          </div>
        </div>
      }

      <!-- Task Status Chart -->
      @if (taskStatusData) {
        <div class="bg-white rounded-lg shadow-md p-6">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">Task Status Distribution</h3>
          <div class="h-64 flex items-center justify-center">
            <div class="relative w-48 h-48">
              @for (value of taskStatusData.datasets[0].data; track $index) {
                <div 
                  class="absolute inset-0 rounded-full"
                  [style.background]="getDonutSegment($index, taskStatusData)"
                >
                </div>
              }
              <div class="absolute inset-8 bg-white rounded-full flex items-center justify-center">
                <div class="text-center">
                  <div class="text-2xl font-bold text-gray-900">{{ getTotalTasks(taskStatusData) }}</div>
                  <div class="text-sm text-gray-500">Total Tasks</div>
                </div>
              </div>
            </div>
          </div>
          <div class="mt-4 grid grid-cols-2 gap-2">
            @for (label of taskStatusData.labels; track $index) {
              <div class="flex items-center">
                <div 
                  class="w-3 h-3 rounded-full mr-2"
                  [style.background-color]="getColorForIndex($index)"
                >
                </div>
                <span class="text-sm text-gray-700">{{ label }}: {{ taskStatusData.datasets[0].data[$index] }}</span>
              </div>
            }
          </div>
        </div>
      }

      <!-- Activity Chart -->
      @if (activityData) {
        <div class="bg-white rounded-lg shadow-md p-6 lg:col-span-2">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">Recent Activity (Last 7 Days)</h3>
          <div class="h-64">
            <div class="h-full flex items-end justify-around space-x-1">
              @for (value of activityData.datasets[0].data; track $index) {
                <div class="flex-1 flex flex-col items-center">
                  <div class="text-xs text-gray-600 mb-1">{{ value }}</div>
                  <div 
                    class="w-full bg-gradient-to-t from-orange-500 to-orange-400 rounded-t transition-all duration-300 hover:from-orange-600 hover:to-orange-500"
                    [style.height.%]="getBarHeight(value, activityData.datasets[0].data)"
                    [title]="activityData.labels[$index] + ': ' + value + ' activities'"
                  >
                  </div>
                  <span class="text-xs text-gray-600 mt-2">{{ activityData.labels[$index] }}</span>
                </div>
              }
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class StatisticsChartsComponent {
  @Input() userGrowthData: ChartData | null = null;
  @Input() taskStatusData: ChartData | null = null;
  @Input() activityData: ChartData | null = null;

  getBarHeight(value: number, allValues: number[]): number {
    const max = Math.max(...allValues);
    return max > 0 ? (value / max) * 100 : 0;
  }

  getTotalTasks(data: ChartData): number {
    return data.datasets[0].data.reduce((sum, val) => sum + val, 0);
  }

  getDonutSegment(index: number, data: ChartData): string {
    // Simple color coding for donut chart segments
    return this.getColorForIndex(index);
  }

  getColorForIndex(index: number): string {
    const colors = [
      '#10B981', // green
      '#3B82F6', // blue
      '#8B5CF6', // purple
      '#6B7280', // gray
      '#EF4444'  // red
    ];
    return colors[index % colors.length];
  }
}