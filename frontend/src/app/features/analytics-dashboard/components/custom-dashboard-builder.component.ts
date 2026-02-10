import { Component, Input, Output, EventEmitter, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DashboardWidget, WidgetType, ChartType } from '../models/analytics-dashboard.model';

@Component({
  selector: 'app-custom-dashboard-builder',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="bg-white rounded-lg shadow-md p-6">
      <div class="flex items-center justify-between mb-6">
        <h2 class="text-xl font-bold text-gray-900">Dashboard Builder</h2>
        <button
          (click)="toggleBuilder()"
          class="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
        >
          {{ isOpen() ? 'Close' : 'Open' }} Builder
        </button>
      </div>

      @if (isOpen()) {
        <div class="space-y-6">
          <!-- Widget Type Selection -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Widget Type</label>
            <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
              @for (type of widgetTypes; track type.value) {
                <button
                  (click)="selectWidgetType(type.value)"
                  class="flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-all"
                  [class.border-blue-600]="selectedType() === type.value"
                  [class.bg-blue-50]="selectedType() === type.value"
                  [class.border-gray-200]="selectedType() !== type.value"
                  [class.hover:border-gray-300]="selectedType() !== type.value"
                >
                  <span [innerHTML]="type.icon" class="w-8 h-8"></span>
                  <span class="text-sm font-medium">{{ type.label }}</span>
                </button>
              }
            </div>
          </div>

          @if (selectedType() === 'chart') {
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Chart Type</label>
              <div class="grid grid-cols-3 md:grid-cols-5 gap-2">
                @for (chart of chartTypes; track chart) {
                  <button
                    (click)="selectedChartType.set(chart)"
                    class="px-3 py-2 text-sm rounded-md transition-colors"
                    [class.bg-blue-600]="selectedChartType() === chart"
                    [class.text-white]="selectedChartType() === chart"
                    [class.bg-gray-100]="selectedChartType() !== chart"
                    [class.text-gray-700]="selectedChartType() !== chart"
                  >
                    {{ chart | titlecase }}
                  </button>
                }
              </div>
            </div>
          }

          <!-- Widget Configuration -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Widget Title</label>
              <input
                type="text"
                [(ngModel)]="widgetTitle"
                placeholder="Enter widget title"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Data Source</label>
              <select
                [(ngModel)]="dataSource"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select data source</option>
                <option value="sales">Sales Data</option>
                <option value="users">User Analytics</option>
                <option value="revenue">Revenue Metrics</option>
                <option value="performance">Performance Stats</option>
              </select>
            </div>
          </div>

          <!-- Widget Size -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Widget Size</label>
            <div class="grid grid-cols-3 gap-3">
              @for (size of widgetSizes; track size.label) {
                <button
                  (click)="selectSize(size)"
                  class="px-4 py-3 text-sm rounded-lg border-2 transition-all"
                  [class.border-blue-600]="selectedSize()?.label === size.label"
                  [class.bg-blue-50]="selectedSize()?.label === size.label"
                  [class.border-gray-200]="selectedSize()?.label !== size.label"
                >
                  <div class="font-medium">{{ size.label }}</div>
                  <div class="text-xs text-gray-500">{{ size.width }}x{{ size.height }}</div>
                </button>
              }
            </div>
          </div>

          <!-- Actions -->
          <div class="flex gap-3 pt-4 border-t border-gray-200">
            <button
              (click)="addWidget()"
              [disabled]="!canAddWidget()"
              class="flex-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              Add Widget
            </button>
            <button
              (click)="resetForm()"
              class="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Reset
            </button>
          </div>
        </div>
      }

      <!-- Current Widgets Preview -->
      @if (widgets().length > 0) {
        <div class="mt-6 pt-6 border-t border-gray-200">
          <h3 class="text-sm font-semibold text-gray-700 mb-3">Current Widgets ({{ widgets().length }})</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            @for (widget of widgets(); track widget.id) {
              <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div class="flex-1">
                  <div class="font-medium text-sm">{{ widget.title }}</div>
                  <div class="text-xs text-gray-500">{{ widget.type | titlecase }}</div>
                </div>
                <button
                  (click)="removeWidget(widget.id)"
                  class="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                >
                  <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            }
          </div>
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
export class CustomDashboardBuilderComponent {
  @Input() set dashboardWidgets(value: DashboardWidget[]) {
    this.widgets.set(value || []);
  }
  @Output() widgetAdded = new EventEmitter<DashboardWidget>();
  @Output() widgetRemoved = new EventEmitter<string>();

  isOpen = signal(false);
  widgets = signal<DashboardWidget[]>([]);
  selectedType = signal<WidgetType>('metric');
  selectedChartType = signal<ChartType>('line');
  selectedSize = signal<any>(null);
  widgetTitle = '';
  dataSource = '';

  widgetTypes = [
    { value: 'metric' as WidgetType, label: 'Metric', icon: '<svg fill="currentColor" viewBox="0 0 20 20"><path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z"/></svg>' },
    { value: 'chart' as WidgetType, label: 'Chart', icon: '<svg fill="currentColor" viewBox="0 0 20 20"><path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z"/></svg>' },
    { value: 'table' as WidgetType, label: 'Table', icon: '<svg fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M5 4a3 3 0 00-3 3v6a3 3 0 003 3h10a3 3 0 003-3V7a3 3 0 00-3-3H5zm-1 9v-1h5v2H5a1 1 0 01-1-1zm7 1h4a1 1 0 001-1v-1h-5v2zm0-4h5V8h-5v2zM9 8H4v2h5V8z" clip-rule="evenodd"/></svg>' },
    { value: 'realtime' as WidgetType, label: 'Real-time', icon: '<svg fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clip-rule="evenodd"/></svg>' },
  ];

  chartTypes: ChartType[] = ['line', 'bar', 'pie', 'doughnut', 'area'];

  widgetSizes = [
    { label: 'Small', width: 1, height: 1 },
    { label: 'Medium', width: 2, height: 1 },
    { label: 'Large', width: 2, height: 2 },
  ];

  constructor() {
    this.selectedSize.set(this.widgetSizes[1]);
  }

  toggleBuilder() {
    this.isOpen.update(v => !v);
  }

  selectWidgetType(type: WidgetType) {
    this.selectedType.set(type);
  }

  selectSize(size: any) {
    this.selectedSize.set(size);
  }

  canAddWidget(): boolean {
    return !!this.widgetTitle && !!this.dataSource && !!this.selectedSize();
  }

  addWidget() {
    if (!this.canAddWidget()) return;

    const size = this.selectedSize()!;
    const widget: DashboardWidget = {
      id: `widget-${Date.now()}`,
      type: this.selectedType(),
      title: this.widgetTitle,
      position: {
        x: 0,
        y: 0,
        width: size.width,
        height: size.height
      },
      config: {
        chartType: this.selectedType() === 'chart' ? this.selectedChartType() : undefined,
        dataSource: this.dataSource,
        refreshInterval: this.selectedType() === 'realtime' ? 5000 : undefined
      }
    };

    this.widgetAdded.emit(widget);
    this.resetForm();
  }

  removeWidget(widgetId: string) {
    this.widgetRemoved.emit(widgetId);
  }

  resetForm() {
    this.widgetTitle = '';
    this.dataSource = '';
    this.selectedType.set('metric');
    this.selectedChartType.set('line');
    this.selectedSize.set(this.widgetSizes[1]);
  }
}