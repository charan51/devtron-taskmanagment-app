import { Component, Output, EventEmitter, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DateRange } from '../models/analytics.model';

@Component({
  selector: 'app-date-range-picker',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="bg-white rounded-lg shadow-md p-4">
      <div class="flex flex-wrap gap-2 mb-4">
        <button
          *ngFor="let preset of presets"
          (click)="selectPreset(preset.value)"
          [class.bg-blue-600]="selectedPreset() === preset.value"
          [class.text-white]="selectedPreset() === preset.value"
          [class.bg-gray-100]="selectedPreset() !== preset.value"
          [class.text-gray-700]="selectedPreset() !== preset.value"
          class="px-4 py-2 rounded-lg text-sm font-medium transition-colors hover:bg-blue-500 hover:text-white">
          {{ preset.label }}
        </button>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
          <input
            type="date"
            [(ngModel)]="startDate"
            (change)="onDateChange()"
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">End Date</label>
          <input
            type="date"
            [(ngModel)]="endDate"
            (change)="onDateChange()"
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      <div *ngIf="error()" class="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
        <p class="text-sm text-red-600">{{ error() }}</p>
      </div>

      <div class="mt-4 flex justify-end gap-2">
        <button
          (click)="reset()"
          class="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors">
          Reset
        </button>
        <button
          (click)="apply()"
          [disabled]="!isValid()"
          class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed">
          Apply
        </button>
      </div>
    </div>
  `,
  styles: []
})
export class DateRangePickerComponent {
  @Output() dateRangeChange = new EventEmitter<DateRange>();

  presets = [
    { label: 'Today', value: 'today' },
    { label: 'Yesterday', value: 'yesterday' },
    { label: 'Last 7 Days', value: 'last7days' },
    { label: 'Last 30 Days', value: 'last30days' },
    { label: 'This Month', value: 'thisMonth' },
    { label: 'Last Month', value: 'lastMonth' },
  ];

  selectedPreset = signal<string>('last7days');
  startDate = '';
  endDate = '';
  error = signal<string>('');

  constructor() {
    this.selectPreset('last7days');
  }

  selectPreset(preset: string) {
    this.selectedPreset.set(preset);
    const range = this.getPresetRange(preset);
    this.startDate = this.formatDateForInput(range.startDate);
    this.endDate = this.formatDateForInput(range.endDate);
    this.error.set('');
  }

  getPresetRange(preset: string): DateRange {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    switch (preset) {
      case 'today':
        return {
          startDate: today.toISOString(),
          endDate: now.toISOString(),
          preset: 'today',
        };
      case 'yesterday':
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        return {
          startDate: yesterday.toISOString(),
          endDate: today.toISOString(),
          preset: 'yesterday',
        };
      case 'last7days':
        const last7 = new Date(today);
        last7.setDate(last7.getDate() - 7);
        return {
          startDate: last7.toISOString(),
          endDate: now.toISOString(),
          preset: 'last7days',
        };
      case 'last30days':
        const last30 = new Date(today);
        last30.setDate(last30.getDate() - 30);
        return {
          startDate: last30.toISOString(),
          endDate: now.toISOString(),
          preset: 'last30days',
        };
      case 'thisMonth':
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        return {
          startDate: monthStart.toISOString(),
          endDate: now.toISOString(),
          preset: 'thisMonth',
        };
      case 'lastMonth':
        const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);
        return {
          startDate: lastMonthStart.toISOString(),
          endDate: lastMonthEnd.toISOString(),
          preset: 'lastMonth',
        };
      default:
        return this.getPresetRange('last7days');
    }
  }

  formatDateForInput(isoDate: string): string {
    return isoDate.split('T')[0];
  }

  onDateChange() {
    this.selectedPreset.set('custom');
    this.validate();
  }

  validate(): boolean {
    if (!this.startDate || !this.endDate) {
      this.error.set('Both start and end dates are required');
      return false;
    }

    const start = new Date(this.startDate);
    const end = new Date(this.endDate);

    if (start > end) {
      this.error.set('Start date must be before end date');
      return false;
    }

    if (end > new Date()) {
      this.error.set('End date cannot be in the future');
      return false;
    }

    this.error.set('');
    return true;
  }

  isValid(): boolean {
    return this.validate();
  }

  apply() {
    if (this.validate()) {
      const range: DateRange = {
        startDate: new Date(this.startDate).toISOString(),
        endDate: new Date(this.endDate).toISOString(),
        preset: this.selectedPreset() as any,
      };
      this.dateRangeChange.emit(range);
    }
  }

  reset() {
    this.selectPreset('last7days');
    this.apply();
  }
}