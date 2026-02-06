import { Injectable, inject } from '@angular/core';
import { ApiService } from '@core/services/api.service';
import { TaskModule, CreateTaskModule, UpdateTaskModule, TaskFilters, TaskStats } from './models/task-module.model';

@Injectable({ providedIn: 'root' })
export class TaskModuleService {
  private api = inject(ApiService);
  private basePath = '/api/taskmodule';

  /**
   * Get all tasks with optional filters
   */
  getAll(filters?: TaskFilters) {
    const params = this.buildQueryParams(filters);
    const url = params ? `${this.basePath}?${params}` : this.basePath;
    return this.api.get<TaskModule[]>(url);
  }

  /**
   * Get task by ID
   */
  getById(id: string) {
    return this.api.get<TaskModule>(`${this.basePath}/${id}`);
  }

  /**
   * Create new task
   */
  create(data: CreateTaskModule) {
    return this.api.post<TaskModule>(this.basePath, data);
  }

  /**
   * Update existing task
   */
  update(id: string, data: UpdateTaskModule) {
    return this.api.put<TaskModule>(`${this.basePath}/${id}`, data);
  }

  /**
   * Delete task
   */
  delete(id: string) {
    return this.api.delete<void>(`${this.basePath}/${id}`);
  }

  /**
   * Get task statistics
   */
  getStats() {
    return this.api.get<TaskStats>(`${this.basePath}/stats`);
  }

  /**
   * Build query parameters from filters
   */
  private buildQueryParams(filters?: TaskFilters): string {
    if (!filters) return '';

    const params = new URLSearchParams();

    if (filters.status?.length) {
      filters.status.forEach(s => params.append('status', s));
    }
    if (filters.priority?.length) {
      filters.priority.forEach(p => params.append('priority', p));
    }
    if (filters.assignedTo) {
      params.append('assignedTo', filters.assignedTo);
    }
    if (filters.search) {
      params.append('search', filters.search);
    }
    if (filters.dueDateFrom) {
      params.append('dueDateFrom', filters.dueDateFrom);
    }
    if (filters.dueDateTo) {
      params.append('dueDateTo', filters.dueDateTo);
    }
    if (filters.tags?.length) {
      filters.tags.forEach(t => params.append('tags', t));
    }

    return params.toString();
  }
}