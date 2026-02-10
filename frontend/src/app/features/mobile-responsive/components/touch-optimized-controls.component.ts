import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface TouchControl {
  id: string;
  label: string;
  icon: string;
  type: 'button' | 'toggle' | 'slider';
  value?: any;
  disabled?: boolean;
}

@Component({
  selector: 'app-touch-optimized-controls',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-4">
      <div *ngFor="let control of controls()" class="touch-control">
        <!-- Button Control -->
        <button
          *ngIf="control.type === 'button'"
          (click)="onControlAction(control.id, control.value)"
          [disabled]="control.disabled"
          class="w-full min-h-[48px] px-6 py-3 bg-blue-500 text-white rounded-lg font-medium shadow-md active:shadow-sm active:scale-95 transition-all disabled:bg-gray-300 disabled:cursor-not-allowed"
        >
          <div class="flex items-center justify-center">
            <svg *ngIf="control.icon" class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" [attr.d]="control.icon" />
            </svg>
            <span>{{ control.label }}</span>
          </div>
        </button>

        <!-- Toggle Control -->
        <div
          *ngIf="control.type === 'toggle'"
          class="flex items-center justify-between p-4 bg-white rounded-lg shadow-sm border border-gray-200"
        >
          <div class="flex items-center">
            <svg *ngIf="control.icon" class="w-5 h-5 mr-3 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" [attr.d]="control.icon" />
            </svg>
            <span class="font-medium text-gray-700">{{ control.label }}</span>
          </div>
          <button
            (click)="onToggle(control.id, !control.value)"
            [disabled]="control.disabled"
            class="relative inline-flex h-8 w-14 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
            [class.bg-blue-500]="control.value"
            [class.bg-gray-300]="!control.value"
          >
            <span
              class="inline-block h-6 w-6 transform rounded-full bg-white shadow-lg transition-transform"
              [class.translate-x-7]="control.value"
              [class.translate-x-1]="!control.value"
            ></span>
          </button>
        </div>

        <!-- Slider Control -->
        <div
          *ngIf="control.type === 'slider'"
          class="p-4 bg-white rounded-lg shadow-sm border border-gray-200"
        >
          <div class="flex items-center justify-between mb-3">
            <div class="flex items-center">
              <svg *ngIf="control.icon" class="w-5 h-5 mr-3 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" [attr.d]="control.icon" />
              </svg>
              <span class="font-medium text-gray-700">{{ control.label }}</span>
            </div>
            <span class="text-sm font-semibold text-blue-600">{{ control.value }}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            [value]="control.value"
            (input)="onSliderChange(control.id, $event)"
            [disabled]="control.disabled"
            class="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer slider-thumb disabled:opacity-50"
          />
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }

    .touch-control {
      -webkit-tap-highlight-color: transparent;
    }

    input[type="range"]::-webkit-slider-thumb {
      appearance: none;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: #3b82f6;
      cursor: pointer;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
    }

    input[type="range"]::-moz-range-thumb {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: #3b82f6;
      cursor: pointer;
      border: none;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
    }
  `]
})
export class TouchOptimizedControlsComponent {
  controls = input<TouchControl[]>([]);
  controlAction = output<{ id: string; value: any }>();

  onControlAction(id: string, value: any) {
    this.controlAction.emit({ id, value });
  }

  onToggle(id: string, value: boolean) {
    this.controlAction.emit({ id, value });
  }

  onSliderChange(id: string, event: Event) {
    const value = (event.target as HTMLInputElement).value;
    this.controlAction.emit({ id, value: parseInt(value, 10) });
  }
}