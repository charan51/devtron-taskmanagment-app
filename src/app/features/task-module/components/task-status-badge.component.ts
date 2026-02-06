import { Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TaskStatus } from '../models/task-module.model';

@Component({
  selector: 'app-task-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span [class]="badgeClasses()" class="px-3 py-1 rounded-full text-xs font-medium">
      {{ statusLabel() }}
    </span>
  `,
  styles: [`:host { display: inline-block; }`]
})
export class TaskStatusBadgeComponent {
  status = input.required<TaskStatus>();

  statusLabel = computed(() => {
    const labels: Record<TaskStatus, string> = {
      [TaskStatus.TODO]: 'To Do',
      [TaskStatus.IN_PROGRESS]: 'In Progress',
      [TaskStatus.IN_REVIEW]: 'In Review',
      [TaskStatus.COMPLETED]: 'Completed',
      [TaskStatus.BLOCKED]: 'Blocked',
      [TaskStatus.CANCELLED]: 'Cancelled'
    };
    return labels[this.status()];
  });

  badgeClasses = computed(() => {
    const classes: Record<TaskStatus, string> = {
      [TaskStatus.TODO]: 'bg-gray-100 text-gray-700',
      [TaskStatus.IN_PROGRESS]: 'bg-blue-100 text-blue-700',
      [TaskStatus.IN_REVIEW]: 'bg-purple-100 text-purple-700',
      [TaskStatus.COMPLETED]: 'bg-green-100 text-green-700',
      [TaskStatus.BLOCKED]: 'bg-red-100 text-red-700',
      [TaskStatus.CANCELLED]: 'bg-gray-100 text-gray-500'
    };
    return classes[this.status()];
  });
}