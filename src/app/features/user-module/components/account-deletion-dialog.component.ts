import { Component, Output, EventEmitter, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AccountDeletionRequest } from '../models/user-module.model';

@Component({
  selector: 'app-account-deletion-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    @if (isOpen()) {
      <div class="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
        <!-- Backdrop -->
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" (click)="close()"></div>

        <!-- Modal -->
        <div class="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
          <div class="relative transform overflow-hidden rounded-lg bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg">
            <div class="bg-white px-4 pb-4 pt-5 sm:p-6 sm:pb-4">
              <div class="sm:flex sm:items-start">
                <!-- Warning Icon -->
                <div class="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-red-100 sm:mx-0 sm:h-10 sm:w-10">
                  <svg class="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                  </svg>
                </div>

                <div class="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-left flex-1">
                  <h3 class="text-lg font-semibold leading-6 text-gray-900" id="modal-title">
                    Delete Account
                  </h3>
                  <div class="mt-4">
                    <p class="text-sm text-gray-500 mb-4">
                      This action cannot be undone. This will permanently delete your account and remove all your data from our servers.
                    </p>

                    <form [formGroup]="deletionForm" class="space-y-4">
                      <!-- Password Confirmation -->
                      <div>
                        <label for="password" class="block text-sm font-medium text-gray-700 mb-2">
                          Confirm your password <span class="text-red-500">*</span>
                        </label>
                        <input
                          id="password"
                          type="password"
                          formControlName="password"
                          placeholder="Enter your password"
                          class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                          [class.border-red-500]="deletionForm.get('password')?.invalid && deletionForm.get('password')?.touched"
                        />
                        @if (deletionForm.get('password')?.invalid && deletionForm.get('password')?.touched) {
                          <p class="mt-1 text-sm text-red-600">Password is required</p>
                        }
                      </div>

                      <!-- Reason Selection -->
                      <div>
                        <label for="reason" class="block text-sm font-medium text-gray-700 mb-2">
                          Reason for leaving (optional)
                        </label>
                        <select
                          id="reason"
                          formControlName="reason"
                          class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                        >
                          <option value="">Select a reason...</option>
                          <option value="not_useful">Not useful anymore</option>
                          <option value="too_expensive">Too expensive</option>
                          <option value="missing_features">Missing features</option>
                          <option value="technical_issues">Technical issues</option>
                          <option value="privacy_concerns">Privacy concerns</option>
                          <option value="switching_service">Switching to another service</option>
                          <option value="other">Other</option>
                        </select>
                      </div>

                      <!-- Feedback -->
                      <div>
                        <label for="feedback" class="block text-sm font-medium text-gray-700 mb-2">
                          Additional feedback (optional)
                        </label>
                        <textarea
                          id="feedback"
                          formControlName="feedback"
                          rows="3"
                          placeholder="Help us improve by sharing your experience..."
                          class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
                        ></textarea>
                      </div>

                      <!-- Confirmation Checkbox -->
                      <div class="flex items-start">
                        <div class="flex items-center h-5">
                          <input
                            id="confirm"
                            type="checkbox"
                            formControlName="confirmDeletion"
                            class="w-4 h-4 text-red-600 border-gray-300 rounded focus:ring-red-500"
                          />
                        </div>
                        <label for="confirm" class="ml-3 text-sm text-gray-700">
                          I understand that this action is permanent and cannot be undone
                        </label>
                      </div>
                    </form>

                    <!-- Warning Message -->
                    <div class="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                      <p class="text-sm text-red-800">
                        <strong>Warning:</strong> All your data including profile, settings, and history will be permanently deleted.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Actions -->
            <div class="bg-gray-50 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6 gap-3">
              <button
                type="button"
                (click)="confirmDeletion()"
                [disabled]="!canDelete() || deleting()"
                class="inline-flex w-full justify-center rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed sm:w-auto transition-colors"
              >
                @if (deleting()) {
                  <span class="flex items-center">
                    <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Deleting...
                  </span>
                } @else {
                  Delete Account
                }
              </button>
              <button
                type="button"
                (click)="close()"
                [disabled]="deleting()"
                class="mt-3 inline-flex w-full justify-center rounded-lg bg-white px-4 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed sm:mt-0 sm:w-auto transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    }
  `,
  styles: [``]
})
export class AccountDeletionDialogComponent {
  @Output() confirm = new EventEmitter<AccountDeletionRequest>();
  @Output() cancel = new EventEmitter<void>();

  isOpen = signal(false);
  deleting = signal(false);
  deletionForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.deletionForm = this.fb.group({
      password: ['', Validators.required],
      reason: [''],
      feedback: [''],
      confirmDeletion: [false, Validators.requiredTrue]
    });
  }

  open() {
    this.isOpen.set(true);
    this.deletionForm.reset();
  }

  close() {
    if (!this.deleting()) {
      this.isOpen.set(false);
      this.deletionForm.reset();
      this.cancel.emit();
    }
  }

  canDelete() {
    return this.deletionForm.valid && this.deletionForm.get('confirmDeletion')?.value === true;
  }

  confirmDeletion() {
    if (this.canDelete()) {
      const formValue = this.deletionForm.value;
      const request: AccountDeletionRequest = {
        password: formValue.password,
        reason: formValue.reason || undefined,
        feedback: formValue.feedback || undefined
      };
      this.confirm.emit(request);
    }
  }

  setDeleting(value: boolean) {
    this.deleting.set(value);
  }
}