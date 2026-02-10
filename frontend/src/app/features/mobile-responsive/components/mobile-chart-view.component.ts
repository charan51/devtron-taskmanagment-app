import { Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MobileChartConfig } from '../models/mobile-responsive.model';

@Component({
  selector: 'app-mobile-chart-view',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white rounded-lg shadow-md p-4">
      <!-- Chart Header -->
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-lg font-semibold text-gray-800">{{ config().title }}</h3>
        <button
          class="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          (click)="toggleFullscreen()"
        >
          <svg class="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
          </svg>
        </button>
      </div>

      <!-- Bar Chart -->
      <div *ngIf="config().type === 'bar'" class="space-y-3">
        <div *ngFor="let item of config().data" class="space-y-1">
          <div class="flex items-center justify-between text-sm">
            <span class="font-medium text-gray-700">{{ item.label }}</span>
            <span class="font-semibold text-blue-600">{{ item.value }}</span>
          </div>
          <div class="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div
              class="h-full rounded-full transition-all duration-500"
              [style.width.%]="getPercentage(item.value)"
              [style.background-color]="item.color || '#3b82f6'"
            ></div>
          </div>
        </div>
      </div>

      <!-- Line Chart (Simplified) -->
      <div *ngIf="config().type === 'line'" class="h-48 relative">
        <svg class="w-full h-full" viewBox="0 0 300 150" preserveAspectRatio="none">
          <polyline
            [attr.points]="linePoints()"
            fill="none"
            stroke="#3b82f6"
            stroke-width="2"
            class="transition-all duration-500"
          />
          <polyline
            [attr.points]="linePoints()"
            fill="url(#gradient)"
            opacity="0.3"
          />
          <defs>
            <linearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" style="stop-color:#3b82f6;stop-opacity:0.5" />
              <stop offset="100%" style="stop-color:#3b82f6;stop-opacity:0" />
            </linearGradient>
          </defs>
        </svg>
        <div class="flex justify-between mt-2 text-xs text-gray-600">
          <span *ngFor="let item of config().data">{{ item.label }}</span>
        </div>
      </div>

      <!-- Pie/Donut Chart -->
      <div *ngIf="config().type === 'pie' || config().type === 'donut'" class="flex flex-col items-center">
        <svg class="w-48 h-48" viewBox="0 0 100 100">
          <circle
            *ngFor="let segment of pieSegments(); let i = index"
            cx="50"
            cy="50"
            [attr.r]="config().type === 'donut' ? '25' : '40'"
            fill="none"
            [attr.stroke]="segment.color"
            stroke-width="20"
            [attr.stroke-dasharray]="segment.dashArray"
            [attr.stroke-dashoffset]="segment.dashOffset"
            transform="rotate(-90 50 50)"
            class="transition-all duration-500"
          />
        </svg>
      </div>

      <!-- Legend -->
      <div *ngIf="config().showLegend" class="mt-4 space-y-2">
        <div *ngFor="let item of config().data" class="flex items-center justify-between">
          <div class="flex items-center">
            <div
              class="w-3 h-3 rounded-full mr-2"
              [style.background-color]="item.color || '#3b82f6'"
            ></div>
            <span class="text-sm text-gray-700">{{ item.label }}</span>
          </div>
          <span class="text-sm font-semibold text-gray-800">{{ item.value }}</span>
        </div>
      </div>

      <!-- Summary Stats -->
      <div class="mt-4 pt-4 border-t border-gray-200 grid grid-cols-3 gap-4">
        <div class="text-center">
          <p class="text-xs text-gray-600 mb-1">Total</p>
          <p class="text-lg font-bold text-gray-800">{{ total() }}</p>
        </div>
        <div class="text-center">
          <p class="text-xs text-gray-600 mb-1">Average</p>
          <p class="text-lg font-bold text-gray-800">{{ average() }}</p>
        </div>
        <div class="text-center">
          <p class="text-xs text-gray-600 mb-1">Max</p>
          <p class="text-lg font-bold text-gray-800">{{ max() }}</p>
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
export class MobileChartViewComponent {
  config = input.required<MobileChartConfig>();

  total = computed(() => {
    return this.config().data.reduce((sum, item) => sum + item.value, 0);
  });

  average = computed(() => {
    const data = this.config().data;
    return data.length > 0 ? Math.round(this.total() / data.length) : 0;
  });

  max = computed(() => {
    return Math.max(...this.config().data.map(item => item.value));
  });

  linePoints = computed(() => {
    const data = this.config().data;
    const maxValue = this.max();
    const width = 300;
    const height = 150;
    const step = width / (data.length - 1 || 1);

    return data
      .map((item, index) => {
        const x = index * step;
        const y = height - (item.value / maxValue) * height;
        return `${x},${y}`;
      })
      .join(' ');
  });

  pieSegments = computed(() => {
    const data = this.config().data;
    const total = this.total();
    const circumference = 2 * Math.PI * 40;
    let currentOffset = 0;

    return data.map(item => {
      const percentage = (item.value / total) * 100;
      const dashLength = (percentage / 100) * circumference;
      const segment = {
        color: item.color || '#3b82f6',
        dashArray: `${dashLength} ${circumference}`,
        dashOffset: -currentOffset,
      };
      currentOffset += dashLength;
      return segment;
    });
  });

  getPercentage(value: number): number {
    const max = this.max();
    return max > 0 ? (value / max) * 100 : 0;
  }

  toggleFullscreen() {
    // Implement fullscreen toggle logic
    console.log('Toggle fullscreen');
  }
}