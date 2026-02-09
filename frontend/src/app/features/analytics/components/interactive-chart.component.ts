import { Component, Input, OnInit, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChartData } from '../models/analytics.model';

@Component({
  selector: 'app-interactive-chart',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white rounded-lg shadow-md p-6">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-lg font-semibold text-gray-900">{{ chartData.title }}</h3>
        <div class="flex gap-2">
          <button
            *ngFor="let type of chartTypes"
            (click)="changeChartType(type)"
            [class.bg-blue-600]="selectedType() === type"
            [class.text-white]="selectedType() === type"
            [class.bg-gray-100]="selectedType() !== type"
            [class.text-gray-700]="selectedType() !== type"
            class="px-3 py-1 rounded text-sm font-medium transition-colors hover:bg-blue-500 hover:text-white">
            {{ type | titlecase }}
          </button>
        </div>
      </div>

      <div class="relative" style="height: 300px;">
        <!-- Line Chart -->
        <div *ngIf="selectedType() === 'line'" class="h-full">
          <svg class="w-full h-full" viewBox="0 0 800 300" preserveAspectRatio="none">
            <defs>
              <linearGradient id="lineGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" style="stop-color:rgb(59, 130, 246);stop-opacity:0.3" />
                <stop offset="100%" style="stop-color:rgb(59, 130, 246);stop-opacity:0" />
              </linearGradient>
            </defs>
            <polyline
              [attr.points]="getLinePoints()"
              fill="url(#lineGradient)"
              stroke="rgb(59, 130, 246)"
              stroke-width="2"
            />
            <polyline
              [attr.points]="getLinePoints()"
              fill="none"
              stroke="rgb(59, 130, 246)"
              stroke-width="3"
            />
            <g *ngFor="let point of getDataPoints(); let i = index">
              <circle
                [attr.cx]="point.x"
                [attr.cy]="point.y"
                r="4"
                fill="rgb(59, 130, 246)"
                class="cursor-pointer hover:r-6 transition-all"
                (mouseenter)="showTooltip(i)"
                (mouseleave)="hideTooltip()"
              />
            </g>
          </svg>
        </div>

        <!-- Bar Chart -->
        <div *ngIf="selectedType() === 'bar'" class="h-full flex items-end justify-around gap-2 px-4">
          <div
            *ngFor="let point of chartData.data; let i = index"
            class="flex-1 bg-blue-500 rounded-t hover:bg-blue-600 transition-colors cursor-pointer relative group"
            [style.height.%]="(point.value / maxValue()) * 100"
            (mouseenter)="showTooltip(i)"
            (mouseleave)="hideTooltip()">
            <div class="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white px-2 py-1 rounded text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
              {{ point.value | number: '1.0-0' }}
            </div>
          </div>
        </div>

        <!-- Pie Chart -->
        <div *ngIf="selectedType() === 'pie'" class="h-full flex items-center justify-center">
          <svg width="250" height="250" viewBox="0 0 250 250">
            <g *ngFor="let segment of getPieSegments(); let i = index"
               (mouseenter)="showTooltip(i)"
               (mouseleave)="hideTooltip()"
               class="cursor-pointer">
              <path
                [attr.d]="segment.path"
                [attr.fill]="segment.color"
                class="hover:opacity-80 transition-opacity"
              />
            </g>
          </svg>
        </div>

        <!-- Tooltip -->
        <div
          *ngIf="tooltipVisible() && tooltipData()"
          class="absolute bg-gray-900 text-white px-3 py-2 rounded shadow-lg text-sm z-10"
          [style.left.px]="tooltipPosition().x"
          [style.top.px]="tooltipPosition().y">
          <div class="font-semibold">{{ tooltipData()?.label }}</div>
          <div>Value: {{ tooltipData()?.value | number: '1.0-2' }}</div>
        </div>
      </div>

      <!-- Legend -->
      <div class="mt-4 flex flex-wrap gap-4 justify-center">
        <div *ngFor="let point of chartData.data.slice(0, 5); let i = index" class="flex items-center gap-2">
          <div class="w-3 h-3 rounded-full" [style.background-color]="getColor(i)"></div>
          <span class="text-sm text-gray-600">{{ point.label || point.timestamp | date: 'short' }}</span>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class InteractiveChartComponent implements OnInit {
  @Input({ required: true }) chartData!: ChartData;
  
  chartTypes = ['line', 'bar', 'pie'];
  selectedType = signal<string>('line');
  maxValue = signal<number>(0);
  tooltipVisible = signal<boolean>(false);
  tooltipData = signal<any>(null);
  tooltipPosition = signal<{ x: number; y: number }>({ x: 0, y: 0 });

  ngOnInit() {
    this.selectedType.set(this.chartData.type);
    this.calculateMaxValue();
  }

  changeChartType(type: string) {
    this.selectedType.set(type);
  }

  calculateMaxValue() {
    const max = Math.max(...this.chartData.data.map(d => d.value));
    this.maxValue.set(max);
  }

  getLinePoints(): string {
    const width = 800;
    const height = 300;
    const padding = 20;
    const max = this.maxValue();
    
    return this.chartData.data
      .map((point, i) => {
        const x = (i / (this.chartData.data.length - 1)) * (width - 2 * padding) + padding;
        const y = height - ((point.value / max) * (height - 2 * padding) + padding);
        return `${x},${y}`;
      })
      .join(' ');
  }

  getDataPoints(): Array<{ x: number; y: number }> {
    const width = 800;
    const height = 300;
    const padding = 20;
    const max = this.maxValue();
    
    return this.chartData.data.map((point, i) => ({
      x: (i / (this.chartData.data.length - 1)) * (width - 2 * padding) + padding,
      y: height - ((point.value / max) * (height - 2 * padding) + padding),
    }));
  }

  getPieSegments(): Array<{ path: string; color: string }> {
    const total = this.chartData.data.reduce((sum, d) => sum + d.value, 0);
    let currentAngle = 0;
    const centerX = 125;
    const centerY = 125;
    const radius = 100;

    return this.chartData.data.map((point, i) => {
      const angle = (point.value / total) * 360;
      const startAngle = currentAngle;
      const endAngle = currentAngle + angle;
      currentAngle = endAngle;

      const startRad = (startAngle - 90) * (Math.PI / 180);
      const endRad = (endAngle - 90) * (Math.PI / 180);

      const x1 = centerX + radius * Math.cos(startRad);
      const y1 = centerY + radius * Math.sin(startRad);
      const x2 = centerX + radius * Math.cos(endRad);
      const y2 = centerY + radius * Math.sin(endRad);

      const largeArc = angle > 180 ? 1 : 0;

      const path = [
        `M ${centerX} ${centerY}`,
        `L ${x1} ${y1}`,
        `A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2}`,
        'Z',
      ].join(' ');

      return { path, color: this.getColor(i) };
    });
  }

  getColor(index: number): string {
    const colors = [
      'rgb(59, 130, 246)',
      'rgb(16, 185, 129)',
      'rgb(245, 158, 11)',
      'rgb(239, 68, 68)',
      'rgb(139, 92, 246)',
      'rgb(236, 72, 153)',
    ];
    return colors[index % colors.length];
  }

  showTooltip(index: number) {
    const point = this.chartData.data[index];
    this.tooltipData.set(point);
    this.tooltipVisible.set(true);
    // Position would be calculated based on mouse position in real implementation
    this.tooltipPosition.set({ x: 100, y: 50 });
  }

  hideTooltip() {
    this.tooltipVisible.set(false);
  }
}