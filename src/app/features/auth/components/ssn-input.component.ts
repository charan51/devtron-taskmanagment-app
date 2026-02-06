import { Component, Input, Output, EventEmitter, signal, computed, forwardRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NG_VALUE_ACCESSOR, ControlValueAccessor } from '@angular/forms';

@Component({
  selector: 'app-ssn-input',
  standalone: true,
  imports: [CommonModule, FormsModule],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SsnInputComponent),
      multi: true
    }
  ],
  template: `
    <div class="space-y-2">
      <label [for]="inputId" class="block text-sm font-medium text-gray-700">
        {{ label }}
        @if (required) {
          <span class="text-red-500">*</span>
        }
      </label>
      <div class="relative">
        <input
          [id]="inputId"
          type="text"
          [value]="displayValue()"
          (input)="onInput($event)"
          (blur)="onTouched()"
          [placeholder]="placeholder"
          [disabled]="disabled"
          [maxlength]="11"
          class="block w-full px-3 py-2 border rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
          [class.border-gray-300]="!error()"
          [class.border-red-500]="error()"
          [class.bg-gray-50]="disabled"
        />
        @if (showMask() && value().length > 0) {
          <button
            type="button"
            (click)="toggleMask()"
            class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            @if (isMasked()) {
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            } @else {
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
              </svg>
            }
          </button>
        }
      </div>
      @if (error()) {
        <p class="text-sm text-red-600">{{ error() }}</p>
      }
      @if (hint && !error()) {
        <p class="text-sm text-gray-500">{{ hint }}</p>
      }
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class SsnInputComponent implements ControlValueAccessor {
  @Input() label = 'Social Security Number';
  @Input() placeholder = '###-##-####';
  @Input() required = false;
  @Input() hint = 'Format: XXX-XX-XXXX';
  @Input() showMask = signal(true);
  @Input() inputId = 'ssn-input';
  @Output() ssnChange = new EventEmitter<string>();

  value = signal('');
  isMasked = signal(true);
  error = signal<string | null>(null);
  disabled = false;

  private onChange: (value: string) => void = () => {};
  onTouched: () => void = () => {};

  displayValue = computed(() => {
    const val = this.value();
    if (!val) return '';
    
    const formatted = this.formatSsn(val);
    
    if (this.isMasked() && this.showMask()) {
      return this.maskSsn(formatted);
    }
    
    return formatted;
  });

  writeValue(value: string): void {
    this.value.set(value || '');
    this.validateSsn(value);
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  onInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const rawValue = input.value.replace(/\D/g, '');
    
    this.value.set(rawValue);
    this.onChange(rawValue);
    this.ssnChange.emit(rawValue);
    this.validateSsn(rawValue);
  }

  toggleMask(): void {
    this.isMasked.set(!this.isMasked());
  }

  private formatSsn(value: string): string {
    if (!value) return '';
    
    const cleaned = value.replace(/\D/g, '');
    const parts: string[] = [];
    
    if (cleaned.length > 0) {
      parts.push(cleaned.substring(0, 3));
    }
    if (cleaned.length > 3) {
      parts.push(cleaned.substring(3, 5));
    }
    if (cleaned.length > 5) {
      parts.push(cleaned.substring(5, 9));
    }
    
    return parts.join('-');
  }

  private maskSsn(formatted: string): string {
    if (formatted.length < 11) return formatted;
    return `***-**-${formatted.substring(7)}`;
  }

  private validateSsn(value: string): void {
    if (!value && this.required) {
      this.error.set('SSN is required');
      return;
    }

    if (!value) {
      this.error.set(null);
      return;
    }

    const cleaned = value.replace(/\D/g, '');

    if (cleaned.length !== 9) {
      this.error.set('SSN must be 9 digits');
      return;
    }

    // Basic SSN validation rules
    const area = cleaned.substring(0, 3);
    const group = cleaned.substring(3, 5);
    const serial = cleaned.substring(5, 9);

    if (area === '000' || area === '666' || parseInt(area) >= 900) {
      this.error.set('Invalid SSN area number');
      return;
    }

    if (group === '00') {
      this.error.set('Invalid SSN group number');
      return;
    }

    if (serial === '0000') {
      this.error.set('Invalid SSN serial number');
      return;
    }

    this.error.set(null);
  }
}