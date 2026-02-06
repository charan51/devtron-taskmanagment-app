import { Component, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CreateSupportTicket } from '../models/help.model';

@Component({
  selector: 'app-support-ticket-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="bg-white rounded-lg shadow-sm p-6">
      <h2 class="text-2xl font-bold text-gray-900 mb-6">Submit a Support Ticket</h2>

      <form (ngSubmit)="onSubmit()" class="space-y-6">
        <!-- Subject -->
        <div>
          <label for="subject" class="block text-sm font-medium text-gray-700 mb-2">
            Subject <span class="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="subject"
            [(ngModel)]="formData.subject"
            name="subject"
            required
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Brief description of your issue"
          />
          @if (errors().subject) {
            <p class="mt-1 text-sm text-red-600">{{ errors().subject }}</p>
          }
        </div>

        <!-- Category -->
        <div>
          <label for="category" class="block text-sm font-medium text-gray-700 mb-2">
            Category <span class="text-red-500">*</span>
          </label>
          <select
            id="category"
            [(ngModel)]="formData.category"
            name="category"
            required
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Select a category</option>
            <option value="Technical Issue">Technical Issue</option>
            <option value="Account">Account</option>
            <option value="Billing">Billing</option>
            <option value="Feature Request">Feature Request</option>
            <option value="Other">Other</option>
          </select>
          @if (errors().category) {
            <p class="mt-1 text-sm text-red-600">{{ errors().category }}</p>
          }
        </div>

        <!-- Priority -->
        <div>
          <label for="priority" class="block text-sm font-medium text-gray-700 mb-2">
            Priority <span class="text-red-500">*</span>
          </label>
          <select
            id="priority"
            [(ngModel)]="formData.priority"
            name="priority"
            required
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="low">Low - General inquiry</option>
            <option value="medium">Medium - Issue affecting work</option>
            <option value="high">High - Significant impact</option>
            <option value="urgent">Urgent - Critical issue</option>
          </select>
          @if (errors().priority) {
            <p class="mt-1 text-sm text-red-600">{{ errors().priority }}</p>
          }
        </div>

        <!-- Description -->
        <div>
          <label for="description" class="block text-sm font-medium text-gray-700 mb-2">
            Description <span class="text-red-500">*</span>
          </label>
          <textarea
            id="description"
            [(ngModel)]="formData.description"
            name="description"
            required
            rows="6"
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Please provide detailed information about your issue..."
          ></textarea>
          @if (errors().description) {
            <p class="mt-1 text-sm text-red-600">{{ errors().description }}</p>
          }
          <p class="mt-1 text-sm text-gray-500">Minimum 20 characters</p>
        </div>

        <!-- Actions -->
        <div class="flex items-center justify-end space-x-4">
          <button
            type="button"
            (click)="cancel.emit()"
            class="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            [disabled]="submitting()"
            class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            @if (submitting()) {
              <span class="inline-flex items-center">
                <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Submitting...
              </span>
            } @else {
              Submit Ticket
            }
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class SupportTicketFormComponent {
  submit = output<CreateSupportTicket>();
  cancel = output<void>();

  formData: CreateSupportTicket = {
    subject: '',
    description: '',
    category: '',
    priority: 'medium'
  };

  errors = signal<Record<string, string>>({});
  submitting = signal(false);

  onSubmit() {
    const validationErrors: Record<string, string> = {};

    if (!this.formData.subject.trim()) {
      validationErrors.subject = 'Subject is required';
    } else if (this.formData.subject.length < 5) {
      validationErrors.subject = 'Subject must be at least 5 characters';
    }

    if (!this.formData.category) {
      validationErrors.category = 'Please select a category';
    }

    if (!this.formData.priority) {
      validationErrors.priority = 'Please select a priority';
    }

    if (!this.formData.description.trim()) {
      validationErrors.description = 'Description is required';
    } else if (this.formData.description.length < 20) {
      validationErrors.description = 'Description must be at least 20 characters';
    }

    this.errors.set(validationErrors);

    if (Object.keys(validationErrors).length === 0) {
      this.submitting.set(true);
      this.submit.emit(this.formData);
    }
  }

  reset() {
    this.formData = {
      subject: '',
      description: '',
      category: '',
      priority: 'medium'
    };
    this.errors.set({});
    this.submitting.set(false);
  }
}