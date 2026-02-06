import { Component, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TaskStatus, TaskPriority, TaskFilters } from '../models/task-module.model';

@Component({
  selector: 'app-task-filters',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
      <div class="flex items-center justify-between mb-4">
        <h3 class="font-semibold text-gray-900">Filters</h3>
        @if (hasActiveFilters()) {
          <button
            (click)="clearFilters()"
            class="text-sm text-blue-600 hover:text-blue-700">
            Clear all
          </button>
        }
      </div>

      <div class="space-y-4">
        <!-- Status Filter -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Status</label>
          <div class="space-y-2">
            @for (status of statuses; track status) {
              <label class="flex items-center">
                <input
                  type="checkbox"
                  [checked]="selectedStatuses().includes(status)"
                  (change)="toggleStatus(status)"
                  class="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span class="ml-2 text-sm text-gray-700">{{ getStatusLabel(status) }}</span>
              </label>
            }
          </div>
        </div>

        <!-- Priority Filter -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Priority</label>
          <div class="space-y-2">
            @for (priority of priorities; track priority) {
              <label class="flex items-center">
                <input
                  type="checkbox"
                  [checked]="selectedPriorities().includes(priority)"
                  (change)="togglePriority(priority)"
                  class="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span class="ml-2 text-sm text-gray-700">{{ priority }}</span>
              </label>
            }
          </div>
        </div>

        <!-- Due Date Filter -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Due Date Range</label>
          <div class="space-y-2">
            <input
              type="date"
              [(ngModel)]="dueDateFrom"
              (ngModelChange)="onFilterChange()"
              class="block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 text-sm"
              placeholder="From"
            />
            <input
              type="date"
              [(ngModel)]="dueDateTo"
              (ngModelChange)="onFilterChange()"
              class="block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 text-sm"
              placeholder="To"
            />
          </div>
        </div>

        <!-- Apply Button -->
        <button
          (click)="applyFilters()"
          class="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
          Apply Filters
        </button>
      </div>
    </div>
  `,
  styles: [`:host { display: block; }`]
})
export class TaskFiltersComponent {
  filtersChange = output<TaskFilters>();

  statuses = Object.values(TaskStatus);
  priorities = Object.values(TaskPriority);

  selectedStatuses = signal<TaskStatus[]>([]);
  selectedPriorities = signal<TaskPriority[]>([]);
  dueDateFrom = signal<string>('');
  dueDateTo = signal<string>('');

  toggleStatus(status: TaskStatus) {
    const current = this.selectedStatuses();
    if (current.includes(status)) {
      this.selectedStatuses.set(current.filter(s => s !== status));
    } else {
      this.selectedStatuses.set([...current, status]);
    }
  }

  togglePriority(priority: TaskPriority) {
    const current = this.selectedPriorities();
    if (current.includes(priority)) {
      this.selectedPriorities.set(current.filter(p => p !== priority));
    } else {
      this.selectedPriorities.set([...current, priority]);
    }
  }

  onFilterChange() {
    // Filters will be applied when user clicks Apply button
  }

  applyFilters() {
    const filters: TaskFilters = {};

    if (this.selectedStatuses().length > 0) {
      filters.status = this.selectedStatuses();
    }
    if (this.selectedPriorities().length > 0) {
      filters.priority = this.selectedPriorities();
    }
    if (this.dueDateFrom()) {
      filters.dueDateFrom = this.dueDateFrom();
    }
    if (this.dueDateTo()) {
      filters.dueDateTo = this.dueDateTo();
    }

    this.filtersChange.emit(filters);
  }

  clearFilters() {
    this.selectedStatuses.set([]);
    this.selectedPriorities.set([]);
    this.dueDateFrom.set('');
    this.dueDateTo.set('');
    this.filtersChange.emit({});
  }

  hasActiveFilters(): boolean {
    return this.selectedStatuses().length > 0 ||
           this.selectedPriorities().length > 0 ||
           !!this.dueDateFrom() ||
           !!this.dueDateTo();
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