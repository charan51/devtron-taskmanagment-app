import { Component, Input, OnInit, OnDestroy, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RealtimeData } from '../models/analytics-dashboard.model';

@Component({
  selector: 'app-realtime-data-widget',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white rounded-lg shadow-md p-6">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-lg font-semibold text-gray-900">{{ title() }}</h3>
        <div class="flex items-center gap-2">
          <span 
            class="flex h-3 w-3 relative"
            [class.opacity-100]="isActive()"
            [class.opacity-50]="!isActive()"
          >
            <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span class="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
          </span>
          <span class="text-xs text-gray-500">{{ isActive() ? 'Live' : 'Paused' }}</span>
        </div>
      </div>

      <div class="space-y-4">
        <!-- Current Value -->
        <div class="text-center py-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg">
          <div class="text-4xl font-bold text-gray-900">{{ currentValue() }}</div>
          <div class="text-sm text-gray-600 mt-1">{{ metric() }}</div>
          @if (change() !== 0) {
            <div class="mt-2">
              <span 
                class="inline-flex items-center gap-1 text-sm font-medium px-2 py-1 rounded"
                [class.text-green-700]="change() > 0"
                [class.bg-green-100]="change() > 0"
                [class.text-red-700]="change() < 0"
                [class.bg-red-100]="change() < 0"
              >
                @if (change() > 0) {
                  <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M5.293 9.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 7.414V15a1 1 0 11-2 0V7.414L6.707 9.707a1 1 0 01-1.414 0z" clip-rule="evenodd"/>
                  </svg>
                } @else {
                  <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M14.707 10.293a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 111.414-1.414L9 12.586V5a1 1 0 012 0v7.586l2.293-2.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
                  </svg>
                }
                {{ Math.abs(change()) }}%
              </span>
            </div>
          }
        </div>

        <!-- Real-time Chart -->
        <div class="relative h-32 bg-gray-50 rounded-lg p-4">
          <svg class="w-full h-full" viewBox="0 0 400 100" preserveAspectRatio="none">
            <defs>
              <linearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" style="stop-color:#3b82f6;stop-opacity:0.3" />
                <stop offset="100%" style="stop-color:#3b82f6;stop-opacity:0" />
              </linearGradient>
            </defs>
            @if (dataPoints().length > 1) {
              <polyline
                [attr.points]="getChartPoints()"
                fill="url(#gradient)"
                stroke="#3b82f6"
                stroke-width="2"
              />
            }
          </svg>
          @if (dataPoints().length === 0) {
            <div class="absolute inset-0 flex items-center justify-center">
              <p class="text-sm text-gray-400">Waiting for data...</p>
            </div>
          }
        </div>

        <!-- Recent Updates -->
        <div class="space-y-2">
          <div class="text-xs font-semibold text-gray-500 uppercase">Recent Updates</div>
          <div class="space-y-1 max-h-32 overflow-y-auto">
            @for (data of recentData(); track data.timestamp) {
              <div class="flex items-center justify-between text-sm py-1 px-2 bg-gray-50 rounded">
                <span class="text-gray-600">{{ formatTime(data.timestamp) }}</span>
                <span class="font-medium text-gray-900">{{ data.value }}</span>
              </div>
            }
          </div>
        </div>

        <!-- Controls -->
        <div class="flex gap-2 pt-2 border-t border-gray-200">
          <button
            (click)="toggleActive()"
            class="flex-1 px-3 py-2 text-sm font-medium rounded-lg transition-colors"
            [class.bg-green-600]="!isActive()"
            [class.text-white]="!isActive()"
            [class.hover:bg-green-700]="!isActive()"
            [class.bg-gray-600]="isActive()"
            [class.text-white]="isActive()"
            [class.hover:bg-gray-700]="isActive()"
          >
            {{ isActive() ? 'Pause' : 'Resume' }}
          </button>
          <button
            (click)="clearData()"
            class="px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
          >
            Clear
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class RealtimeDataWidgetComponent implements OnInit, OnDestroy {
  @Input() set widgetTitle(value: string) {
    this.title.set(value);
  }
  @Input() set metricName(value: string) {
    this.metric.set(value);
  }
  @Input() set refreshInterval(value: number) {
    this.interval = value;
  }
  @Input() dataSource?: () => Promise<RealtimeData[]>;

  title = signal('Real-time Data');
  metric = signal('Metric');
  currentValue = signal(0);
  change = signal(0);
  isActive = signal(true);
  dataPoints = signal<number[]>([]);
  recentData = signal<RealtimeData[]>([]);
  Math = Math;

  private interval = 5000;
  private intervalId?: any;
  private maxDataPoints = 50;

  ngOnInit() {
    this.startPolling();
  }

  ngOnDestroy() {
    this.stopPolling();
  }

  private startPolling() {
    this.stopPolling();
    this.fetchData();
    this.intervalId = setInterval(() => {
      if (this.isActive()) {
        this.fetchData();
      }
    }, this.interval);
  }

  private stopPolling() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = undefined;
    }
  }

  private async fetchData() {
    if (!this.dataSource) {
      // Simulate data for demo
      this.simulateData();
      return;
    }

    try {
      const data = await this.dataSource();
      if (data && data.length > 0) {
        this.updateData(data);
      }
    } catch (error) {
      console.error('Failed to fetch realtime data:', error);
    }
  }

  private simulateData() {
    const previousValue = this.currentValue();
    const newValue = Math.floor(Math.random() * 100) + 50;
    const changePercent = previousValue > 0 
      ? ((newValue - previousValue) / previousValue) * 100 
      : 0;

    this.currentValue.set(newValue);
    this.change.set(Math.round(changePercent));

    const points = [...this.dataPoints(), newValue];
    if (points.length > this.maxDataPoints) {
      points.shift();
    }
    this.dataPoints.set(points);

    const newData: RealtimeData = {
      timestamp: new Date(),
      value: newValue,
      metric: this.metric()
    };
    const recent = [newData, ...this.recentData()].slice(0, 5);
    this.recentData.set(recent);
  }

  private updateData(data: RealtimeData[]) {
    if (data.length === 0) return;

    const latest = data[data.length - 1];
    const previousValue = this.currentValue();
    const changePercent = previousValue > 0 
      ? ((latest.value - previousValue) / previousValue) * 100 
      : 0;

    this.currentValue.set(latest.value);
    this.change.set(Math.round(changePercent));

    const points = [...this.dataPoints(), ...data.map(d => d.value)];
    if (points.length > this.maxDataPoints) {
      this.dataPoints.set(points.slice(-this.maxDataPoints));
    } else {
      this.dataPoints.set(points);
    }

    const recent = [...data.reverse(), ...this.recentData()].slice(0, 5);
    this.recentData.set(recent);
  }

  toggleActive() {
    this.isActive.update(v => !v);
  }

  clearData() {
    this.dataPoints.set([]);
    this.recentData.set([]);
    this.currentValue.set(0);
    this.change.set(0);
  }

  getChartPoints(): string {
    const points = this.dataPoints();
    if (points.length < 2) return '';

    const max = Math.max(...points);
    const min = Math.min(...points);
    const range = max - min || 1;

    const chartPoints = points.map((value, index) => {
      const x = (index / (points.length - 1)) * 400;
      const y = 100 - ((value - min) / range) * 100;
      return `${x},${y}`;
    });

    // Add bottom corners for filled area
    chartPoints.push('400,100');
    chartPoints.unshift('0,100');

    return chartPoints.join(' ');
  }

  formatTime(date: Date): string {
    return new Date(date).toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    });
  }
}