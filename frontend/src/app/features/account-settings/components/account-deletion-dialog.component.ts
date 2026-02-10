import { Component, inject, signal, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AccountDeletionRequest } from '../models/account-settings.model';

@Component({
  selector: 'app-account-deletion-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    @if (isOpen()) {
      <div class="fixed inset-0 z-50 overflow-y-auto" (click)="onBackdropClick($event)">
        <div class="flex min-h-screen items-center justify-center p-4">
          <!-- Backdrop -->
          <div class="fixed inset-0 bg-black bg-opacity-50 transition-opacity"></div>

          <!-- Dialog -->
          <div class="relative bg-white rounded-lg shadow-xl max-w-lg w-full p-6" (click)="$event.stopPropagation()">
            <!-- Header -->
            <div class="flex items-start justify-between mb-6">
              <div>
                <div class="flex items-center space-x-3">
                  <div class="flex-shrink-0 w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                    <svg class="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
                    </svg>
                  </div>
                  <div>
                    <h2 class="text-xl font-semibold text-gray-900">Delete Account</h2>
                    <p class="text-sm text-gray-500 mt-1">This action cannot be undone</p>
                  </div>
                </div>
              </div>
              <button
                type="button"
                (click)="onClose()"
                class="text-gray-400 hover:text-gray-500 transition-colors"
              >
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                </svg>
              </button>
            </div>

            <!-- Warning -->
            <div class="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <h3 class="text-sm font-semibold text-red-800 mb-2">Warning: This will permanently delete your account</h3>
              <ul class="text-sm text-red-700 space-y-1 list-disc list-inside">
                <li>All your data will be permanently deleted</li>
                <li>You will lose access to all services</li>
                <li>This action cannot be reversed</li>
                <li>Any active subscriptions will be cancelled</li>
              </ul>
            </div>

            <!-- Form -->
            <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Confirm your password *</label>
                <input
                  type="password"
                  formControlName="password"
                  placeholder="Enter your password"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  [class.border-red-500]="form.get('password')?.invalid && form.get('password')?.touched"
                >
                @if (form.get('password')?.invalid && form.get('password')?.touched) {
                  <p class="mt-1 text-sm text-red-600">Password is required</p>
                }
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Reason for leaving (optional)</label>
                <select
                  formControlName="reason"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                >
                  <option value="">Select a reason...</option>
                  <option value="not_useful">Not useful anymore</option>
                  <option value="too_expensive">Too expensive</option>
                  <option value="found_alternative">Found an alternative</option>
                  <option value="privacy_concerns">Privacy concerns</option>
                  <option value="technical_issues">Technical issues</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Additional feedback (optional)</label>
                <textarea
                  formControlName="feedback"
                  rows="3"
                  placeholder="Help us improve by sharing your feedback..."
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
                ></textarea>
              </div>

              <!-- Confirmation Checkbox -->
              <div class="flex items-start">
                <input
                  type="checkbox"
                  formControlName="confirmDeletion"
                  class="mt-1 w-4 h-4 text-red-600 rounded focus:ring-red-500"
                >
                <label class="ml-2 text-sm text-gray-700">
                  I understand that this action is permanent and cannot be undone. I want to delete my account and all associated data.
                </label>
              </div>

              @if (error()) {
                <div class="p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p class="text-sm text-red-600">{{ error() }}</p>
                </div>
              }

              <!-- Actions -->
              <div class="flex justify-end space-x-3 pt-4 border-t">
                <button
                  type="button"
                  (click)="onClose()"
                  class="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  [disabled]="form.invalid || deleting()"
                  class="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
                >
                  @if (deleting()) {
                    <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Deleting...</span>
                  } @else {
                    <span>Delete My Account</span>
                  }
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`:host { display: block; }`]
})
export class AccountDeletionDialogComponent {
  private fb = inject(FormBuilder);

  isOpen = signal(false);
  deleting = signal(false);
  error = signal<string | null>(null);

  delete = output<AccountDeletionRequest>();
  close = output<void>();

  form = this.fb.group({
    password: ['', Validators.required],
    reason: [''],
    feedback: [''],
    confirmDeletion: [false, Validators.requiredTrue]
  });

  open() {
    this.isOpen.set(true);
    this.form.reset();
    this.error.set(null);
  }

  onClose() {
    this.isOpen.set(false);
    this.form.reset();
    this.error.set(null);
    this.close.emit();
  }

  onBackdropClick(event: MouseEvent) {
    if (event.target === event.currentTarget) {
      this.onClose();
    }
  }

  onSubmit() {
    if (this.form.valid) {
      const confirmed = confirm(
        'FINAL WARNING: Are you absolutely sure you want to delete your account? This action is permanent and cannot be undone.'
      );
      
      if (confirmed) {
        this.error.set(null);
        const { confirmDeletion, ...data } = this.form.value;
        this.delete.emit(data as AccountDeletionRequest);
      }
    }
  }
}