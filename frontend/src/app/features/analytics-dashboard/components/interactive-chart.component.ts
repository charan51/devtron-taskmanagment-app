import { Component, Input, signal, effect, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChartData, ChartType } from '../models/analytics-dashboard.model';

@Component({
  selector: 'app-interactive-chart',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white rounded-lg shadow-md p-6">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-lg font-semibold text-gray-900">{{ title() }}</h3>
        <div class="flex gap-2">
          @for (type of chartTypes; track type) {
            <button
              (click)="changeChartType(type)"
              class="px-3 py-1 text-sm rounded transition-colors"
              [class.bg-blue-600]="selectedChartType() === type"
              [class.text-white]="selectedChartType() === type"
              [class.bg-gray-100]="selectedChartType() !== type"
              [class.text-gray-700]="selectedChartType() !== type"
              [class.hover:bg-gray-200]="selectedChartType() !== type"
            >
              {{ type | titlecase }}
            </button>
          }
        </div>
      </div>

      <div class="relative" style="height: 300px;">
        @if (loading()) {
          <div class="absolute inset-0 flex items-center justify-center bg-gray-50 rounded">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        } @else if (chartData()) {
          <canvas #chartCanvas class="w-full h-full"></canvas>
        } @else {
          <div class="absolute inset-0 flex items-center justify-center bg-gray-50 rounded">
            <div class="text-center">
              <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
              </svg>
              <p class="mt-2 text-sm text-gray-500">No chart data available</p>
            </div>
          </div>
        }
      </div>

      @if (chartData() && chartData()!.datasets.length > 0) {
        <div class="mt-4 flex flex-wrap gap-4">
          @for (dataset of chartData()!.datasets; track dataset.label) {
            <div class="flex items-center gap-2">
              <div 
                class="w-4 h-4 rounded"
                [style.background-color]="dataset.backgroundColor || dataset.borderColor"
              ></div>
              <span class="text-sm text-gray-600">{{ dataset.label }}</span>
            </div>
          }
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
export class InteractiveChartComponent implements AfterViewInit {
  @ViewChild('chartCanvas') canvasRef?: ElementRef<HTMLCanvasElement>;

  @Input() set data(value: ChartData | null) {
    this.chartData.set(value);
  }
  @Input() set chartTitle(value: string) {
    this.title.set(value);
  }
  @Input() set type(value: ChartType) {
    this.selectedChartType.set(value);
  }
  @Input() set isLoading(value: boolean) {
    this.loading.set(value);
  }

  chartData = signal<ChartData | null>(null);
  title = signal('Chart');
  selectedChartType = signal<ChartType>('line');
  loading = signal(false);
  chartTypes: ChartType[] = ['line', 'bar', 'pie', 'doughnut', 'area'];

  private chartInstance: any = null;

  constructor() {
    effect(() => {
      const data = this.chartData();
      const type = this.selectedChartType();
      if (data && this.canvasRef) {
        this.renderChart();
      }
    });
  }

  ngAfterViewInit() {
    if (this.chartData()) {
      this.renderChart();
    }
  }

  changeChartType(type: ChartType) {
    this.selectedChartType.set(type);
  }

  private renderChart() {
    if (!this.canvasRef) return;

    const canvas = this.canvasRef.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear previous chart
    if (this.chartInstance) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    const data = this.chartData();
    if (!data) return;

    // Simple chart rendering (in production, use Chart.js or similar)
    this.drawSimpleChart(ctx, canvas, data);
  }

  private drawSimpleChart(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, data: ChartData) {
    const width = canvas.width;
    const height = canvas.height;
    const padding = 40;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;

    ctx.clearRect(0, 0, width, height);

    // Draw axes
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, height - padding);
    ctx.lineTo(width - padding, height - padding);
    ctx.stroke();

    if (data.datasets.length === 0) return;

    const type = this.selectedChartType();
    const dataset = data.datasets[0];
    const values = dataset.data;
    const max = Math.max(...values);
    const min = Math.min(...values, 0);
    const range = max - min || 1;

    if (type === 'line' || type === 'area') {
      this.drawLineChart(ctx, data, padding, chartWidth, chartHeight, min, range, type === 'area');
    } else if (type === 'bar') {
      this.drawBarChart(ctx, data, padding, chartWidth, chartHeight, min, range);
    } else if (type === 'pie' || type === 'doughnut') {
      this.drawPieChart(ctx, data, width / 2, height / 2, Math.min(chartWidth, chartHeight) / 2.5, type === 'doughnut');
    }
  }

  private drawLineChart(ctx: CanvasRenderingContext2D, data: ChartData, padding: number, width: number, height: number, min: number, range: number, filled: boolean) {
    data.datasets.forEach((dataset, index) => {
      const color = dataset.borderColor || this.getColor(index);
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();

      dataset.data.forEach((value, i) => {
        const x = padding + (i / (dataset.data.length - 1)) * width;
        const y = padding + height - ((value - min) / range) * height;
        
        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });

      ctx.stroke();

      if (filled) {
        ctx.lineTo(padding + width, padding + height);
        ctx.lineTo(padding, padding + height);
        ctx.closePath();
        ctx.fillStyle = color + '20';
        ctx.fill();
      }
    });
  }

  private drawBarChart(ctx: CanvasRenderingContext2D, data: ChartData, padding: number, width: number, height: number, min: number, range: number) {
    const dataset = data.datasets[0];
    const barWidth = width / dataset.data.length * 0.8;
    const gap = width / dataset.data.length * 0.2;

    dataset.data.forEach((value, i) => {
      const x = padding + i * (barWidth + gap) + gap / 2;
      const barHeight = ((value - min) / range) * height;
      const y = padding + height - barHeight;

      ctx.fillStyle = dataset.backgroundColor || this.getColor(i);
      ctx.fillRect(x, y, barWidth, barHeight);
    });
  }

  private drawPieChart(ctx: CanvasRenderingContext2D, data: ChartData, centerX: number, centerY: number, radius: number, isDoughnut: boolean) {
    const dataset = data.datasets[0];
    const total = dataset.data.reduce((sum, val) => sum + val, 0);
    let currentAngle = -Math.PI / 2;

    dataset.data.forEach((value, i) => {
      const sliceAngle = (value / total) * Math.PI * 2;
      
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
      ctx.closePath();
      
      ctx.fillStyle = this.getColor(i);
      ctx.fill();
      
      currentAngle += sliceAngle;
    });

    if (isDoughnut) {
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius * 0.6, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    }
  }

  private getColor(index: number): string {
    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
    return colors[index % colors.length];
  }
}