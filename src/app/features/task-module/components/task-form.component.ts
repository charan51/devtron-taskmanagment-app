import { Component, input, output, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TaskModule, CreateTaskModule, TaskStatus, TaskPriority } from '../models/task-module.model';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <form (ngSubmit)="onSubmit()" class="space-y-4">
      <!-- Title -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">
          Title <span class="text-red-500">*</span>
        </label>
        <input
          type="text"
          [(ngModel)]="formData.title"
          name="title"
          required
          class="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Enter task title"
        />
        @if (errors().title) {
          <p class="mt-1 text-sm text-red-600">{{ errors().title }}</p>
        }
      </div>

      <!-- Description -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">
          Description <span class="text-red-500">*</span>
        </label>
        <textarea
          [(ngModel)]="formData.description"
          name="description"
          required
          rows="4"
          class="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Enter task description"
        ></textarea>
        @if (errors().description) {
          <p class="mt-1 text-sm text-red-600">{{ errors().description }}</p>
        }
      </div>

      <!-- Status and Priority -->
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            Status <span class="text-red-500">*</span>
          </label>
          <select
            [(ngModel)]="formData.status"
            name="status"
            required
            class="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
            @for (status of statuses; track status) {
              <option [value]="status">{{ getStatusLabel(status) }}</option>
            }
          </select>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            Priority <span class="text-red-500">*</span>
          </label>
          <select
            [(ngModel)]="formData.priority"
            name="priority"
            required
            class="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
            @for (priority of priorities; track priority) {
              <option [value]="priority">{{ priority }}</option>
            }
          </select>
        </div>
      </div>

      <!-- Assigned To -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">
          Assigned To
        </label>
        <input
          type="text"
          [(ngModel)]="formData.assignedTo"
          name="assignedTo"
          class="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Enter user ID or email"
        />
      </div>

      <!-- Due Date -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">
          Due Date
        </label>
        <input
          type="date"
          [(ngModel)]="formData.dueDate"
          name="dueDate"
          class="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <!-- Estimated Hours -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">
          Estimated Hours
        </label>
        <input
          type="number"
          [(ngModel)]="formData.estimatedHours"
          name="estimatedHours"
          min="0"
          step="0.5"
          class="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="0"
        />
      </div>

      <!-- Tags -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">
          Tags
        </label>
        <input
          type="text"
          [(ngModel)]="tagsInput"
          name="tags"
          class="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Enter tags separated by commas"
        />
        <p class="mt-1 text-xs text-gray-500">Separate multiple tags with commas</p>
      </div>

      <!-- Form Actions -->
      <div class="flex justify-end gap-3 pt-4 border-t border-gray-200">
        <button
          type="button"
          (click)="cancel.emit()"
          class="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors">
          Cancel
        </button>
        <button
          type="submit"
          [disabled]="!isValid()"
          class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors">
          {{ task() ? 'Update Task' : 'Create Task' }}
        </button>
      </div>
    </form>
  `,
  styles: [`:host { display: block; }`]
})
export class TaskFormComponent {
  task = input<TaskModule>();
  submit = output<CreateTaskModule>();
  cancel = output<void>();

  statuses = Object.values(TaskStatus);
  priorities = Object.values(TaskPriority);

  formData: CreateTaskModule = {
    title: '',
    description: '',
    status: TaskStatus.TODO,
    priority: TaskPriority.MEDIUM
  };

  tagsInput = signal('');
  errors = signal<Record<string, string>>({});

  constructor() {
    effect(() => {
      const task = this.task();
      if (task) {
        this.formData = {
          title: task.title,
          description: task.description,
          status: task.status,
          priority: task.priority,
          assignedTo: task.assignedTo,
          dueDate: task.dueDate,
          estimatedHours: task.estimatedHours,
          tags: task.tags
        };
        this.tagsInput.set(task.tags?.join(', ') || '');
      }
    });
  }

  isValid(): boolean {
    return !!this.formData.title?.trim() && !!this.formData.description?.trim();
  }

  onSubmit() {
    const validationErrors: Record<string, string> = {};

    if (!this.formData.title?.trim()) {
      validationErrors.title = 'Title is required';
    }
    if (!this.formData.description?.trim()) {
      validationErrors.description = 'Description is required';
    }

    if (Object.keys(validationErrors).length > 0) {
      this.errors.set(validationErrors);
      return;
    }

    // Parse tags
    const tags = this.tagsInput()
      .split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0);

    const data: CreateTaskModule = {
      ...this.formData,
      tags: tags.length > 0 ? tags : undefined
    };

    this.errors.set({});
    this.submit.emit(data);
  }

  getStatusLabel(status: TaskStatus): string {
    const labels: Record<TaskStatus, string> = {
      [TaskStatus.TODO]: 'To Do',
      [TaskStatus.IN_PROGRESS]: 'In Progress',
      [TaskStatus.IN_REVIEW]: 'In Review',
      [TaskStatus.COMPLETED]: 'Completed',
      [TaskStatus.BLOCKED]: 'Blocked',
      [TaskStatus.CANCELLED]: 'Cancelled'
    };
    return labels[status];
  }
}