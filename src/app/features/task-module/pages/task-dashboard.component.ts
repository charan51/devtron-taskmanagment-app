import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TaskModuleService } from '../task-module.service';
import { TaskModule, TaskFilters, TaskStats, CreateTaskModule } from '../models/task-module.model';
import { TaskCardComponent } from '../components/task-card.component';
import { TaskSearchBarComponent } from '../components/task-search-bar.component';
import { TaskFiltersComponent } from '../components/task-filters.component';
import { TaskCreateEditModalComponent } from './task-create-edit-modal.component';

@Component({
  selector: 'app-task-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    TaskCardComponent,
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
              <h1 class="text-3xl font-bold text-gray-900">Task Management</h1>
              <p class="text-gray-600 mt-1">Manage and track your tasks efficiently</p>
            </div>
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

      <!-- Stats Section -->
      @if (stats()) {
        <div class="bg-white border-b border-gray-200">
          <div class="container mx-auto px-4 py-6">
            <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
              <div class="bg-gray-50 rounded-lg p-4">
                <div class="text-2xl font-bold text-gray-900">{{ stats()!.total }}</div>
                <div class="text-sm text-gray-600">Total Tasks</div>
              </div>
              <div class="bg-gray-50 rounded-lg p-4">
                <div class="text-2xl font-bold text-gray-600">{{ stats()!.todo }}</div>
                <div class="text-sm text-gray-600">To Do</div>
              </div>
              <div class="bg-blue-50 rounded-lg p-4">
                <div class="text-2xl font-bold text-blue-600">{{ stats()!.inProgress }}</div>
                <div class="text-sm text-blue-600">In Progress</div>
              </div>
              <div class="bg-purple-50 rounded-lg p-4">
                <div class="text-2xl font-bold text-purple-600">{{ stats()!.inReview }}</div>
                <div class="text-sm text-purple-600">In Review</div>
              </div>
              <div class="bg-green-50 rounded-lg p-4">
                <div class="text-2xl font-bold text-green-600">{{ stats()!.completed }}</div>
                <div class="text-sm text-green-600">Completed</div>
              </div>
              <div class="bg-red-50 rounded-lg p-4">
                <div class="text-2xl font-bold text-red-600">{{ stats()!.blocked }}</div>
                <div class="text-sm text-red-600">Blocked</div>
              </div>
              <div class="bg-orange-50 rounded-lg p-4">
                <div class="text-2xl font-bold text-orange-600">{{ stats()!.overdue }}</div>
                <div class="text-sm text-orange-600">Overdue</div>
              </div>
            </div>
          </div>
        </div>
      }

      <!-- Main Content -->
      <div class="container mx-auto px-4 py-8">
        <div class="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <!-- Filters Sidebar -->
          <div class="lg:col-span-1">
            <app-task-filters (filtersChange)="onFiltersChange($event)" />
          </div>

          <!-- Tasks List -->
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
                <p class="text-gray-600 mb-4">{{ hasActiveFilters() ? 'Try adjusting your filters' : 'Get started by creating your first task' }}</p>
                @if (!hasActiveFilters()) {
                  <button
                    (click)="openCreateModal()"
                    class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                    Create Task
                  </button>
                }
              </div>
            }

            <!-- Tasks Grid -->
            @else {
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                @for (task of filteredTasks(); track task.id) {
                  <app-task-card
                    [task]="task"
                    (taskClick)="viewTask($event)"
                    (editClick)="editTask($event)"
                    (deleteClick)="deleteTask($event)"
                  />
                }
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
export class TaskDashboardComponent implements OnInit {
  private service = inject(TaskModuleService);

  tasks = signal<TaskModule[]>([]);
  stats = signal<TaskStats | null>(null);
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
    await this.loadStats();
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

  async loadStats() {
    try {
      const stats = await this.service.getStats();
      this.stats.set(stats);
    } catch (err) {
      console.error('Failed to load stats:', err);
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

  openCreateModal() {
    this.selectedTask.set(undefined);
    this.showModal.set(true);
  }

  viewTask(task: TaskModule) {
    this.selectedTask.set(task);
    this.showModal.set(true);
  }

  editTask(task: TaskModule) {
    this.selectedTask.set(task);
    this.showModal.set(true);
  }

  async deleteTask(task: TaskModule) {
    if (!confirm(`Are you sure you want to delete "${task.title}"?`)) {
      return;
    }

    try {
      await this.service.delete(task.id);
      await this.loadTasks();
      await this.loadStats();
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
    await this.loadStats();
  }
}