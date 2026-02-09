import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MetricData } from '../models/analytics.model';

@Component({
  selector: 'app-metrics-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
      <div class="flex items-start justify-between">
        <div class="flex-1">
          <p class="text-sm font-medium text-gray-600 mb-1">{{ metric.name }}</p>
          <div class="flex items-baseline gap-2">
            <h3 class="text-3xl font-bold text-gray-900">
              {{ metric.value | number: '1.0-2' }}
              <span *ngIf="metric.unit" class="text-lg text-gray-600 ml-1">{{ metric.unit }}</span>
            </h3>
          </div>
        </div>
        <div *ngIf="metric.icon" 
             class="w-12 h-12 rounded-full flex items-center justify-center"
             [ngClass]="getIconBackgroundClass()">
          <span class="text-2xl">{{ metric.icon }}</span>
        </div>
      </div>
      
      <div *ngIf="metric.change !== 0" class="mt-4 flex items-center gap-1">
        <span class="text-sm font-medium" [ngClass]="getChangeClass()">
          <span *ngIf="metric.changeType === 'increase'">↑</span>
          <span *ngIf="metric.changeType === 'decrease'">↓</span>
          {{ Math.abs(metric.change) | number: '1.0-1' }}%
        </span>
        <span class="text-sm text-gray-600">vs previous period</span>
      </div>
    </div>
  `,
  styles: []
})
export class MetricsCardComponent {
  @Input({ required: true }) metric!: MetricData;
  
  Math = Math;

  getChangeClass(): string {
    switch (this.metric.changeType) {
      case 'increase':
        return 'text-green-600';
      case 'decrease':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  }

  getIconBackgroundClass(): string {
    if (this.metric.color) {
      return `bg-${this.metric.color}-100`;
    }
    switch (this.metric.changeType) {
      case 'increase':
        return 'bg-green-100';
      case 'decrease':
        return 'bg-red-100';
      default:
        return 'bg-blue-100';
    }
  }
}