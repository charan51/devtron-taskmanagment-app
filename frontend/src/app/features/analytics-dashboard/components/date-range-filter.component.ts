import { Component, Output, EventEmitter, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DateRange, DateRangePreset } from '../models/analytics-dashboard.model';

@Component({
  selector: 'app-date-range-filter',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="bg-white rounded-lg shadow-md p-4">
      <div class="flex flex-wrap items-center gap-4">
        <div class="flex items-center gap-2">
          <svg class="w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span class="text-sm font-medium text-gray-700">Date Range:</span>
        </div>

        <div class="flex flex-wrap gap-2">
          @for (preset of presets; track preset.value) {
            <button
              (click)="selectPreset(preset.value)"
              class="px-3 py-1.5 text-sm rounded-md transition-colors"
              [class.bg-blue-600]="selectedPreset() === preset.value"
              [class.text-white]="selectedPreset() === preset.value"
              [class.bg-gray-100]="selectedPreset() !== preset.value"
              [class.text-gray-700]="selectedPreset() !== preset.value"
              [class.hover:bg-gray-200]="selectedPreset() !== preset.value"
            >
              {{ preset.label }}
            </button>
          }
        </div>

        <div class="flex items-center gap-2 ml-auto">
          <div class="flex items-center gap-2">
            <label class="text-sm text-gray-600">From:</label>
            <input
              type="date"
              [(ngModel)]="startDate"
              (change)="onDateChange()"
              class="px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div class="flex items-center gap-2">
            <label class="text-sm text-gray-600">To:</label>
            <input
              type="date"
              [(ngModel)]="endDate"
              (change)="onDateChange()"
              class="px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            (click)="applyFilter()"
            class="px-4 py-1.5 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors"
          >
            Apply
          </button>
        </div>
      </div>

      @if (selectedPreset() === 'custom') {
        <div class="mt-2 text-xs text-gray-500">
          Custom range: {{ formatDate(startDate) }} - {{ formatDate(endDate) }}
        </div>
      }
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class DateRangeFilterComponent {
  @Output() dateRangeChange = new EventEmitter<DateRange>();

  selectedPreset = signal<DateRangePreset>('last7days');
  startDate = this.getDateString(this.getDaysAgo(7));
  endDate = this.getDateString(new Date());

  presets = [
    { label: 'Today', value: 'today' as DateRangePreset },
    { label: 'Yesterday', value: 'yesterday' as DateRangePreset },
    { label: 'Last 7 Days', value: 'last7days' as DateRangePreset },
    { label: 'Last 30 Days', value: 'last30days' as DateRangePreset },
    { label: 'This Month', value: 'thisMonth' as DateRangePreset },
    { label: 'Last Month', value: 'lastMonth' as DateRangePreset },
    { label: 'Custom', value: 'custom' as DateRangePreset },
  ];

  selectPreset(preset: DateRangePreset) {
    this.selectedPreset.set(preset);
    
    const today = new Date();
    let start: Date;
    let end: Date;

    switch (preset) {
      case 'today':
        start = new Date(today.setHours(0, 0, 0, 0));
        end = new Date(today.setHours(23, 59, 59, 999));
        break;
      case 'yesterday':
        start = this.getDaysAgo(1);
        start.setHours(0, 0, 0, 0);
        end = this.getDaysAgo(1);
        end.setHours(23, 59, 59, 999);
        break;
      case 'last7days':
        start = this.getDaysAgo(7);
        end = new Date();
        break;
      case 'last30days':
        start = this.getDaysAgo(30);
        end = new Date();
        break;
      case 'thisMonth':
        start = new Date(today.getFullYear(), today.getMonth(), 1);
        end = new Date();
        break;
      case 'lastMonth':
        start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        end = new Date(today.getFullYear(), today.getMonth(), 0);
        break;
      case 'custom':
        return; // Don't auto-apply for custom
      default:
        start = this.getDaysAgo(7);
        end = new Date();
    }

    this.startDate = this.getDateString(start);
    this.endDate = this.getDateString(end);
    
    if (preset !== 'custom') {
      this.applyFilter();
    }
  }

  onDateChange() {
    this.selectedPreset.set('custom');
  }

  applyFilter() {
    const dateRange: DateRange = {
      startDate: new Date(this.startDate),
      endDate: new Date(this.endDate),
      preset: this.selectedPreset()
    };
    this.dateRangeChange.emit(dateRange);
  }

  private getDaysAgo(days: number): Date {
    const date = new Date();
    date.setDate(date.getDate() - days);
    return date;
  }

  private getDateString(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }
}