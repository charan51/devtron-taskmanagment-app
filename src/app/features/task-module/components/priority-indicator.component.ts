import { Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TaskPriority } from '../models/task-module.model';

@Component({
  selector: 'app-priority-indicator',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div [class]="containerClasses()" [title]="priority()" class="flex items-center justify-center w-6 h-6 rounded">
      <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
        <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" />
      </svg>
    </div>
  `,
  styles: [`:host { display: inline-block; }`]
})
export class PriorityIndicatorComponent {
  priority = input.required<TaskPriority>();

  containerClasses = computed(() => {
    const classes: Record<TaskPriority, string> = {
      [TaskPriority.LOW]: 'bg-gray-100 text-gray-600',
      [TaskPriority.MEDIUM]: 'bg-yellow-100 text-yellow-600',
      [TaskPriority.HIGH]: 'bg-orange-100 text-orange-600',
      [TaskPriority.URGENT]: 'bg-red-100 text-red-600'
    };
    return classes[this.priority()];
  });
}