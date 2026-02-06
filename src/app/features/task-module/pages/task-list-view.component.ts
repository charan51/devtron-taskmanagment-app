import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TaskModuleService } from '../task-module.service';
import { TaskModule, TaskFilters } from '../models/task-module.model';
import { TaskStatusBadgeComponent } from '../components/task-status-badge.component';
import { PriorityIndicatorComponent } from '../components/priority-indicator.component';
import { TaskSearchBarComponent } from '../components/task-search-bar.component';
import { TaskFiltersComponent } from '../components/task-filters.component';
import { TaskCreateEditModalComponent } from './task-create-edit-modal.component';

@Component({
  selector: 'app-task-list-view',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    TaskStatusBadgeComponent,
    PriorityIndicatorComponent,
    TaskSearchBarComponent,
    TaskFiltersComponent,
    TaskCreateEditModalComponent
  ],
  template: `
    <div class="min-h-screen bg-gray-50">
      <!-- Header -->
      <div class="bg-white border-b border-gray-200">
        <div class="container mx-auto px-4 py-6">
          <div class="flex items-center justify-between">
            <div>
              <h1 class="text-3xl font-bold text-gray-900">Task List</h1>
              <p class="text-gray-600 mt-1">Detailed view of all tasks</p>
            </div>
            <div class="flex items-center gap-3">
              <a
                routerLink="/tasks"
                class="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors">
                Dashboard View
              </a>
              <button
                (click)="openCreateModal()"
                class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                </svg>
                Create Task
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Main Content -->
      <div class="container mx-auto px-4 py-8">
        <div class="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <!-- Filters Sidebar -->
          <div class="lg:col-span-1">
            <app-task-filters (filtersChange)="onFiltersChange($event)" />
          </div>

          <!-- Tasks Table -->
          <div class="lg:col-span-3">
            <!-- Search Bar -->
            <div class="mb-6">
              <app-task-search-bar (searchChange)="onSearchChange($event)" />
            </div>

            <!-- Loading State -->
            @if (loading()) {
              <div class="flex items-center justify-center py-12">
                <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              </div>
            }

            <!-- Error State -->
            @else if (error()) {
              <div class="bg-red-50 border border-red-200 rounded-lg p-4">
                <div class="flex items-center gap-2 text-red-800">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span class="font-medium">{{ error() }}</span>
                </div>
              </div>
            }

            <!-- Empty State -->
            @else if (filteredTasks().length === 0) {
              <div class="bg-white rounded-lg border border-gray-200 p-12 text-center">
                <svg class="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                <h3 class="text-lg font-medium text-gray-900 mb-2">No tasks found</h3>
                <p class="text-gray-600">{{ hasActiveFilters() ? 'Try adjusting your filters' : 'Get started by creating your first task' }}</p>
              </div>
            }

            <!-- Tasks Table -->
            @else {
              <div class="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                <div class="overflow-x-auto">
                  <table class="min-w-full divide-y divide-gray-200">
                    <thead class="bg-gray-50">
                      <tr>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Priority</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Task</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Assigned To</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Due Date</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Hours</th>
                        <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody class="bg-white divide-y divide-gray-200">
                      @for (task of filteredTasks(); track task.id) {
                        <tr class="hover:bg-gray-50 cursor-pointer" (click)="viewTask(task)">
                          <td class="px-6 py-4 whitespace-nowrap">
                            <app-priority-indicator [priority]="task.priority" />
                          </td>
                          <td class="px-6 py-4">
                            <div class="text-sm font-medium text-gray-900">{{ task.title }}</div>
                            <div class="text-sm text-gray-500 truncate max-w-md">{{ task.description }}</div>
                          </td>
                          <td class="px-6 py-4 whitespace-nowrap">
                            <app-task-status-badge [status]="task.status" />
                          </td>
                          <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {{ task.assignedToName || '-' }}
                          </td>
                          <td class="px-6 py-4 whitespace-nowrap text-sm" [class.text-red-600]="isOverdue(task)">
                            {{ task.dueDate ? formatDate(task.dueDate) : '-' }}
                          </td>
                          <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            @if (task.estimatedHours || task.actualHours) {
                              <div>{{ task.actualHours || 0 }} / {{ task.estimatedHours || 0 }}h</div>
                            } @else {
                              <span>-</span>
                            }
                          </td>
                          <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <div class="flex items-center justify-end gap-2">
                              <button
                                (click)="editTask($event, task)"
                                class="text-blue-600 hover:text-blue-900"
                                title="Edit">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                </svg>
                              </button>
                              <button
                                (click)="deleteTask($event, task)"
                                class="text-red-600 hover:text-red-900"
                                title="Delete">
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
            }
          </div>
        </div>
      </div>
    </div>

    <!-- Create/Edit Modal -->
    @if (showModal()) {
      <app-task-create-edit-modal
        [task]="selectedTask()"
        (close)="closeModal()"
        (saved)="onTaskSaved()"
      />
    }
  `,
  styles: [`:host { display: block; }`]
})
export class TaskListViewComponent implements OnInit {
  private service = inject(TaskModuleService);

  tasks = signal<TaskModule[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);
  
  currentFilters = signal<TaskFilters>({});
  searchTerm = signal('');
  
  showModal = signal(false);
  selectedTask = signal<TaskModule | undefined>(undefined);

  filteredTasks = computed(() => {
    let filtered = this.tasks();
    const search = this.searchTerm().toLowerCase();
    
    if (search) {
      filtered = filtered.filter(task => 
        task.title.toLowerCase().includes(search) ||
        task.description.toLowerCase().includes(search)
      );
    }
    
    return filtered;
  });

  async ngOnInit() {
    await this.loadTasks();
  }

  async loadTasks() {
    this.loading.set(true);
    this.error.set(null);
    try {
      const data = await this.service.getAll(this.currentFilters());
      this.tasks.set(data);
    } catch (err: any) {
      this.error.set(err.message || 'Failed to load tasks');
    } finally {
      this.loading.set(false);
    }
  }

  onSearchChange(search: string) {
    this.searchTerm.set(search);
  }

  async onFiltersChange(filters: TaskFilters) {
    this.currentFilters.set(filters);
    await this.loadTasks();
  }

  hasActiveFilters(): boolean {
    const filters = this.currentFilters();
    return !!(filters.status?.length || filters.priority?.length || filters.dueDateFrom || filters.dueDateTo);
  }

  isOverdue(task: TaskModule): boolean {
    if (!task.dueDate) return false;
    const dueDate = new Date(task.dueDate);
    return dueDate < new Date() && task.status !== 'COMPLETED';
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  }

  openCreateModal() {
    this.selectedTask.set(undefined);
    this.showModal.set(true);
  }

  viewTask(task: TaskModule) {
    this.selectedTask.set(task);
    this.showModal.set(true);
  }

  editTask(event: Event, task: TaskModule) {
    event.stopPropagation();
    this.selectedTask.set(task);
    this.showModal.set(true);
  }

  async deleteTask(event: Event, task: TaskModule) {
    event.stopPropagation();
    if (!confirm(`Are you sure you want to delete "${task.title}"?`)) {
      return;
    }

    try {
      await this.service.delete(task.id);
      await this.loadTasks();
    } catch (err: any) {
      alert(err.message || 'Failed to delete task');
    }
  }

  closeModal() {
    this.showModal.set(false);
    this.selectedTask.set(undefined);
  }

  async onTaskSaved() {
    this.closeModal();
    await this.loadTasks();
  }
}