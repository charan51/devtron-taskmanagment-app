import { Component, Input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ExportFormat, ExportOptions, DateRange } from '../models/analytics-dashboard.model';

@Component({
  selector: 'app-export-button',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="relative">
      <button
        (click)="toggleMenu()"
        [disabled]="exporting()"
        class="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
      >
        @if (exporting()) {
          <svg class="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span>Exporting...</span>
        } @else {
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          <span>Export</span>
        }
      </button>

      @if (showMenu()) {
        <div class="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
          <div class="p-2">
            <div class="px-3 py-2 text-xs font-semibold text-gray-500 uppercase">Export Format</div>
            @for (format of exportFormats; track format.value) {
              <button
                (click)="selectFormat(format.value)"
                class="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
              >
                <span [innerHTML]="format.icon"></span>
                <div class="flex-1 text-left">
                  <div class="font-medium">{{ format.label }}</div>
                  <div class="text-xs text-gray-500">{{ format.description }}</div>
                </div>
              </button>
            }
          </div>

          <div class="border-t border-gray-200 p-2">
            <div class="px-3 py-2">
              <label class="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  [(ngModel)]="includeCharts"
                  class="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span>Include charts</span>
              </label>
            </div>
          </div>
        </div>
      }
    </div>

    @if (showMenu()) {
      <div 
        class="fixed inset-0 z-40"
        (click)="closeMenu()"
      ></div>
    }
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class ExportButtonComponent {
  @Input() dashboardId?: string;
  @Input() dateRange?: DateRange;
  @Input() onExport?: (options: ExportOptions) => Promise<void>;

  showMenu = signal(false);
  exporting = signal(false);
  includeCharts = true;

  exportFormats = [
    {
      value: 'pdf' as ExportFormat,
      label: 'PDF Document',
      description: 'Printable report',
      icon: '<svg class="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 20 20"><path d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z"/></svg>'
    },
    {
      value: 'excel' as ExportFormat,
      label: 'Excel Spreadsheet',
      description: 'Data analysis',
      icon: '<svg class="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20"><path d="M9 2a2 2 0 00-2 2v8a2 2 0 002 2h6a2 2 0 002-2V6.414A2 2 0 0016.414 5L14 2.586A2 2 0 0012.586 2H9z"/></svg>'
    },
    {
      value: 'csv' as ExportFormat,
      label: 'CSV File',
      description: 'Raw data export',
      icon: '<svg class="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clip-rule="evenodd"/></svg>'
    },
    {
      value: 'png' as ExportFormat,
      label: 'PNG Image',
      description: 'Dashboard snapshot',
      icon: '<svg class="w-5 h-5 text-purple-500" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clip-rule="evenodd"/></svg>'
    }
  ];

  toggleMenu() {
    this.showMenu.update(v => !v);
  }

  closeMenu() {
    this.showMenu.set(false);
  }

  async selectFormat(format: ExportFormat) {
    this.closeMenu();
    
    if (!this.dateRange || !this.onExport) {
      console.warn('Export configuration missing');
      return;
    }

    this.exporting.set(true);
    
    try {
      const options: ExportOptions = {
        format,
        dateRange: this.dateRange,
        includeCharts: this.includeCharts
      };
      
      await this.onExport(options);
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      this.exporting.set(false);
    }
  }
}