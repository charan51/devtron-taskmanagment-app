import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TaskModule } from '../models/task-module.model';
import { TaskStatusBadgeComponent } from './task-status-badge.component';
import { PriorityIndicatorComponent } from './priority-indicator.component';

@Component({
  selector: 'app-task-card',
  standalone: true,
  imports: [CommonModule, TaskStatusBadgeComponent, PriorityIndicatorComponent],
  template: `
    <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow cursor-pointer"
         (click)="taskClick.emit(task())">
      <div class="flex items-start justify-between mb-3">
        <div class="flex-1">
          <div class="flex items-center gap-2 mb-1">
            <app-priority-indicator [priority]="task().priority" />
            <h3 class="font-semibold text-gray-900 text-lg">{{ task().title }}</h3>
          </div>
          <p class="text-gray-600 text-sm line-clamp-2">{{ task().description }}</p>
        </div>
        <app-task-status-badge [status]="task().status" />
      </div>

      <div class="flex items-center justify-between text-sm text-gray-500">
        <div class="flex items-center gap-4">
          @if (task().assignedToName) {
            <div class="flex items-center gap-1">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <span>{{ task().assignedToName }}</span>
            </div>
          }
          @if (task().dueDate) {
            <div class="flex items-center gap-1" [class.text-red-600]="isOverdue()">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span>{{ formatDate(task().dueDate!) }}</span>
            </div>
          }
        </div>

        <div class="flex items-center gap-2">
          <button
            (click)="onEdit($event)"
            class="p-1 hover:bg-gray-100 rounded transition-colors"
            title="Edit task">
            <svg class="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button
            (click)="onDelete($event)"
            class="p-1 hover:bg-red-50 rounded transition-colors"
            title="Delete task">
            <svg class="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      @if (task().tags && task().tags!.length > 0) {
        <div class="flex flex-wrap gap-1 mt-3">
          @for (tag of task().tags; track tag) {
            <span class="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded-full">{{ tag }}</span>
          }
        </div>
      }

      @if (task().estimatedHours || task().actualHours) {
        <div class="flex items-center gap-3 mt-3 pt-3 border-t border-gray-100 text-xs text-gray-500">
          @if (task().estimatedHours) {
            <span>Est: {{ task().estimatedHours }}h</span>
          }
          @if (task().actualHours) {
            <span>Actual: {{ task().actualHours }}h</span>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    :host { display: block; }
    .line-clamp-2 {
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
  `]
})
export class TaskCardComponent {
  task = input.required<TaskModule>();
  taskClick = output<TaskModule>();
  editClick = output<TaskModule>();
  deleteClick = output<TaskModule>();

  isOverdue(): boolean {
    if (!this.task().dueDate) return false;
    const dueDate = new Date(this.task().dueDate!);
    return dueDate < new Date() && this.task().status !== 'COMPLETED';
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  onEdit(event: Event) {
    event.stopPropagation();
    this.editClick.emit(this.task());
  }

  onDelete(event: Event) {
    event.stopPropagation();
    this.deleteClick.emit(this.task());
  }
}