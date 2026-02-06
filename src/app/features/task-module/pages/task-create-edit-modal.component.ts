import { Component, inject, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TaskModuleService } from '../task-module.service';
import { TaskModule, CreateTaskModule } from '../models/task-module.model';
import { TaskFormComponent } from '../components/task-form.component';

@Component({
  selector: 'app-task-create-edit-modal',
  standalone: true,
  imports: [CommonModule, TaskFormComponent],
  template: `
    <!-- Modal Backdrop -->
    <div class="fixed inset-0 bg-black bg-opacity-50 z-40" (click)="close.emit()"></div>

    <!-- Modal Content -->
    <div class="fixed inset-0 z-50 overflow-y-auto">
      <div class="flex min-h-full items-center justify-center p-4">
        <div class="bg-white rounded-lg shadow-xl max-w-2xl w-full" (click)="$event.stopPropagation()">
          <!-- Modal Header -->
          <div class="flex items-center justify-between px-6 py-4 border-b border-gray-200">
            <h2 class="text-xl font-semibold text-gray-900">
              {{ task() ? 'Edit Task' : 'Create New Task' }}
            </h2>
            <button
              (click)="close.emit()"
              class="text-gray-400 hover:text-gray-600 transition-colors">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <!-- Modal Body -->
          <div class="px-6 py-4">
            @if (loading()) {
              <div class="flex items-center justify-center py-12">
                <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            } @else if (error()) {
              <div class="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                <div class="flex items-center gap-2 text-red-800">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span class="font-medium">{{ error() }}</span>
                </div>
              </div>
            }

            <app-task-form
              [task]="task()"
              (submit)="onSubmit($event)"
              (cancel)="close.emit()"
            />
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`:host { display: block; }`]
})
export class TaskCreateEditModalComponent {
  private service = inject(TaskModuleService);

  task = input<TaskModule>();
  close = output<void>();
  saved = output<void>();

  loading = signal(false);
  error = signal<string | null>(null);

  async onSubmit(data: CreateTaskModule) {
    this.loading.set(true);
    this.error.set(null);

    try {
      if (this.task()) {
        await this.service.update(this.task()!.id, data);
      } else {
        await this.service.create(data);
      }
      this.saved.emit();
    } catch (err: any) {
      this.error.set(err.message || 'Failed to save task');
    } finally {
      this.loading.set(false);
    }
  }
}