import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Task, TaskStatus, TaskPriority } from '../models/admin.model';

@Component({
  selector: 'app-task-management-table',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white rounded-lg shadow-md overflow-hidden">
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Task
              </th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Assigned To
              </th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Priority
              </th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Due Date
              </th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            @if (tasks.length === 0) {
              <tr>
                <td colspan="6" class="px-6 py-12 text-center text-gray-500">
                  <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  <p class="mt-2">No tasks found</p>
                </td>
              </tr>
            }
            @for (task of tasks; track task.id) {
              <tr class="hover:bg-gray-50">
                <td class="px-6 py-4">
                  <div class="text-sm font-medium text-gray-900">{{ task.title }}</div>
                  @if (task.description) {
                    <div class="text-sm text-gray-500 truncate max-w-xs">{{ task.description }}</div>
                  }
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  @if (task.assignedToName) {
                    <div class="text-sm text-gray-900">{{ task.assignedToName }}</div>
                  } @else {
                    <span class="text-sm text-gray-400 italic">Unassigned</span>
                  }
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span [class]="getPriorityBadgeClass(task.priority)">
                    {{ task.priority }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span [class]="getStatusBadgeClass(task.status)">
                    {{ formatStatus(task.status) }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  @if (task.dueDate) {
                    <span [class]="getDueDateClass(task.dueDate)">
                      {{ task.dueDate | date:'short' }}
                    </span>
                  } @else {
                    <span class="text-gray-400">No due date</span>
                  }
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div class="flex space-x-2">
                    <button
                      (click)="onEdit.emit(task)"
                      class="text-blue-600 hover:text-blue-900"
                      title="Edit task"
                    >
                      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    <button
                      (click)="onReassign.emit(task)"
                      class="text-purple-600 hover:text-purple-900"
                      title="Reassign task"
                    >
                      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                      </svg>
                    </button>
                    <button
                      (click)="onDelete.emit(task)"
                      class="text-red-600 hover:text-red-900"
                      title="Delete task"
                    >
                      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class TaskManagementTableComponent {
  @Input() tasks: Task[] = [];
  @Output() onEdit = new EventEmitter<Task>();
  @Output() onDelete = new EventEmitter<Task>();
  @Output() onReassign = new EventEmitter<Task>();

  getPriorityBadgeClass(priority: TaskPriority): string {
    const baseClasses = 'px-2 inline-flex text-xs leading-5 font-semibold rounded-full';
    switch (priority) {
      case TaskPriority.URGENT:
        return `${baseClasses} bg-red-100 text-red-800`;
      case TaskPriority.HIGH:
        return `${baseClasses} bg-orange-100 text-orange-800`;
      case TaskPriority.MEDIUM:
        return `${baseClasses} bg-yellow-100 text-yellow-800`;
      case TaskPriority.LOW:
        return `${baseClasses} bg-green-100 text-green-800`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`;
    }
  }

  getStatusBadgeClass(status: TaskStatus): string {
    const baseClasses = 'px-2 inline-flex text-xs leading-5 font-semibold rounded-full';
    switch (status) {
      case TaskStatus.COMPLETED:
        return `${baseClasses} bg-green-100 text-green-800`;
      case TaskStatus.IN_PROGRESS:
        return `${baseClasses} bg-blue-100 text-blue-800`;
      case TaskStatus.REVIEW:
        return `${baseClasses} bg-purple-100 text-purple-800`;
      case TaskStatus.TODO:
        return `${baseClasses} bg-gray-100 text-gray-800`;
      case TaskStatus.CANCELLED:
        return `${baseClasses} bg-red-100 text-red-800`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`;
    }
  }

  formatStatus(status: TaskStatus): string {
    return status.replace('_', ' ');
  }

  getDueDateClass(dueDate: Date): string {
    const now = new Date();
    const due = new Date(dueDate);
    const diffDays = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) {
      return 'text-red-600 font-semibold';
    } else if (diffDays <= 3) {
      return 'text-orange-600 font-semibold';
    }
    return 'text-gray-900';
  }
}