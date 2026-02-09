import { Component, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-touch-optimized-controls',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="touch-controls space-y-6 p-4">
      <!-- Touch-Optimized Button -->
      <div class="control-group">
        <h3 class="text-sm font-semibold text-gray-700 mb-3">Touch Buttons</h3>
        <div class="flex flex-wrap gap-3">
          <button
            class="touch-btn px-6 py-4 bg-blue-500 text-white rounded-lg font-medium shadow-md active:shadow-sm active:scale-95 transition-all touch-manipulation"
            (click)="onButtonClick('primary')"
          >
            Primary Action
          </button>
          <button
            class="touch-btn px-6 py-4 bg-gray-200 text-gray-700 rounded-lg font-medium shadow-md active:shadow-sm active:scale-95 transition-all touch-manipulation"
            (click)="onButtonClick('secondary')"
          >
            Secondary
          </button>
        </div>
      </div>

      <!-- Touch-Optimized Toggle Switch -->
      <div class="control-group">
        <h3 class="text-sm font-semibold text-gray-700 mb-3">Toggle Switch</h3>
        <label class="flex items-center justify-between p-4 bg-white rounded-lg border border-gray-200 touch-manipulation cursor-pointer active:bg-gray-50">
          <span class="text-gray-700">Enable Feature</span>
          <div class="relative">
            <input
              type="checkbox"
              class="sr-only"
              [(ngModel)]="toggleValue"
              (change)="onToggleChange()"
            />
            <div
              class="toggle-bg w-14 h-8 rounded-full transition-colors"
              [class.bg-blue-500]="toggleValue()"
              [class.bg-gray-300]="!toggleValue()"
            >
              <div
                class="toggle-dot absolute top-1 left-1 w-6 h-6 bg-white rounded-full shadow-md transition-transform"
                [class.translate-x-6]="toggleValue()"
              ></div>
            </div>
          </div>
        </label>
      </div>

      <!-- Touch-Optimized Slider -->
      <div class="control-group">
        <h3 class="text-sm font-semibold text-gray-700 mb-3">Slider ({{ sliderValue() }}%)</h3>
        <div class="p-4 bg-white rounded-lg border border-gray-200">
          <input
            type="range"
            min="0"
            max="100"
            [(ngModel)]="sliderValue"
            (input)="onSliderChange()"
            class="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer touch-manipulation slider"
          />
        </div>
      </div>

      <!-- Touch-Optimized Radio Buttons -->
      <div class="control-group">
        <h3 class="text-sm font-semibold text-gray-700 mb-3">Options</h3>
        <div class="space-y-2">
          @for (option of options(); track option.value) {
            <label
              class="flex items-center p-4 bg-white rounded-lg border-2 transition-all touch-manipulation cursor-pointer active:bg-gray-50"
              [class.border-blue-500]="selectedOption() === option.value"
              [class.border-gray-200]="selectedOption() !== option.value"
              [class.bg-blue-50]="selectedOption() === option.value"
            >
              <input
                type="radio"
                name="option"
                [value]="option.value"
                [(ngModel)]="selectedOption"
                (change)="onOptionChange()"
                class="sr-only"
              />
              <div class="flex items-center flex-1">
                <div
                  class="w-6 h-6 rounded-full border-2 mr-3 flex items-center justify-center transition-all"
                  [class.border-blue-500]="selectedOption() === option.value"
                  [class.border-gray-300]="selectedOption() !== option.value"
                >
                  @if (selectedOption() === option.value) {
                    <div class="w-3 h-3 rounded-full bg-blue-500"></div>
                  }
                </div>
                <span class="text-gray-700 font-medium">{{ option.label }}</span>
              </div>
            </label>
          }
        </div>
      </div>

      <!-- Touch-Optimized Checkbox List -->
      <div class="control-group">
        <h3 class="text-sm font-semibold text-gray-700 mb-3">Multi-Select</h3>
        <div class="space-y-2">
          @for (item of checkboxItems(); track item.id) {
            <label
              class="flex items-center p-4 bg-white rounded-lg border border-gray-200 touch-manipulation cursor-pointer active:bg-gray-50"
            >
              <input
                type="checkbox"
                [(ngModel)]="item.checked"
                (change)="onCheckboxChange()"
                class="w-6 h-6 rounded border-gray-300 text-blue-500 focus:ring-blue-500 focus:ring-2 touch-manipulation cursor-pointer"
              />
              <span class="ml-3 text-gray-700">{{ item.label }}</span>
            </label>
          }
        </div>
      </div>

      <!-- Touch-Optimized Stepper -->
      <div class="control-group">
        <h3 class="text-sm font-semibold text-gray-700 mb-3">Quantity Stepper</h3>
        <div class="flex items-center justify-center space-x-4 p-4 bg-white rounded-lg border border-gray-200">
          <button
            (click)="decrementStepper()"
            class="w-12 h-12 rounded-full bg-gray-200 text-gray-700 text-2xl font-bold active:bg-gray-300 active:scale-95 transition-all touch-manipulation"
            [disabled]="stepperValue() <= 0"
            [class.opacity-50]="stepperValue() <= 0"
          >
            −
          </button>
          <span class="text-2xl font-semibold text-gray-700 min-w-[3rem] text-center">{{ stepperValue() }}</span>
          <button
            (click)="incrementStepper()"
            class="w-12 h-12 rounded-full bg-blue-500 text-white text-2xl font-bold active:bg-blue-600 active:scale-95 transition-all touch-manipulation"
          >
            +
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }

    .touch-btn {
      min-height: 48px;
      min-width: 120px;
      -webkit-tap-highlight-color: transparent;
    }

    .slider::-webkit-slider-thumb {
      appearance: none;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: #3b82f6;
      cursor: pointer;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
    }

    .slider::-moz-range-thumb {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: #3b82f6;
      cursor: pointer;
      border: none;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
    }

    input[type="checkbox"],
    input[type="radio"] {
      min-width: 24px;
      min-height: 24px;
    }

    .touch-manipulation {
      touch-action: manipulation;
    }
  `]
})
export class TouchOptimizedControlsComponent {
  // Outputs
  buttonClicked = output<string>();
  toggleChanged = output<boolean>();
  sliderChanged = output<number>();
  optionChanged = output<string>();
  checkboxChanged = output<any[]>();
  stepperChanged = output<number>();

  // State
  toggleValue = signal(false);
  sliderValue = signal(50);
  selectedOption = signal('option1');
  stepperValue = signal(1);

  options = signal([
    { value: 'option1', label: 'Option One' },
    { value: 'option2', label: 'Option Two' },
    { value: 'option3', label: 'Option Three' }
  ]);

  checkboxItems = signal([
    { id: 1, label: 'Feature A', checked: false },
    { id: 2, label: 'Feature B', checked: true },
    { id: 3, label: 'Feature C', checked: false }
  ]);

  onButtonClick(type: string) {
    this.buttonClicked.emit(type);
  }

  onToggleChange() {
    this.toggleChanged.emit(this.toggleValue());
  }

  onSliderChange() {
    this.sliderChanged.emit(this.sliderValue());
  }

  onOptionChange() {
    this.optionChanged.emit(this.selectedOption());
  }

  onCheckboxChange() {
    const selected = this.checkboxItems().filter(item => item.checked);
    this.checkboxChanged.emit(selected);
  }

  incrementStepper() {
    this.stepperValue.update(v => v + 1);
    this.stepperChanged.emit(this.stepperValue());
  }

  decrementStepper() {
    if (this.stepperValue() > 0) {
      this.stepperValue.update(v => v - 1);
      this.stepperChanged.emit(this.stepperValue());
    }
  }
}