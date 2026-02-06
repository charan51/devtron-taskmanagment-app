import { Injectable, inject } from '@angular/core';
import { ApiService } from '@core/services/api.service';
import {
  AdminModule,
  CreateAdminModule,
  UpdateAdminModule,
  User,
  Task,
  AuditLog,
  DashboardStats,
  UserFilters,
  TaskFilters,
  AuditLogFilters,
  ChartData
} from './models/admin.model';

@Injectable({ providedIn: 'root' })
export class AdminModuleService {
  private api = inject(ApiService);
  private basePath = '/api/adminmodule';

  // Base AdminModule CRUD operations
  getAll() {
    return this.api.get<AdminModule[]>(this.basePath);
  }

  getById(id: string) {
    return this.api.get<AdminModule>(`${this.basePath}/${id}`);
  }

  create(data: CreateAdminModule) {
    return this.api.post<AdminModule>(this.basePath, data);
  }

  update(id: string, data: UpdateAdminModule) {
    return this.api.put<AdminModule>(`${this.basePath}/${id}`, data);
  }

  delete(id: string) {
    return this.api.delete<void>(`${this.basePath}/${id}`);
  }

  // Dashboard Statistics
  getDashboardStats() {
    return this.api.get<DashboardStats>(`${this.basePath}/stats`);
  }

  getUserGrowthChart(period: 'week' | 'month' | 'year' = 'month') {
    return this.api.get<ChartData>(`${this.basePath}/stats/user-growth?period=${period}`);
  }

  getTaskStatusChart() {
    return this.api.get<ChartData>(`${this.basePath}/stats/task-status`);
  }

  getActivityChart(days: number = 7) {
    return this.api.get<ChartData>(`${this.basePath}/stats/activity?days=${days}`);
  }

  // User Management
  getUsers(filters?: UserFilters) {
    const params = new URLSearchParams();
    if (filters?.role) params.append('role', filters.role);
    if (filters?.status) params.append('status', filters.status);
    if (filters?.search) params.append('search', filters.search);
    
    const query = params.toString();
    return this.api.get<User[]>(`${this.basePath}/users${query ? '?' + query : ''}`);
  }

  getUserById(id: string) {
    return this.api.get<User>(`${this.basePath}/users/${id}`);
  }

  updateUser(id: string, data: Partial<User>) {
    return this.api.put<User>(`${this.basePath}/users/${id}`, data);
  }

  deleteUser(id: string) {
    return this.api.delete<void>(`${this.basePath}/users/${id}`);
  }

  suspendUser(id: string) {
    return this.api.post<User>(`${this.basePath}/users/${id}/suspend`, {});
  }

  activateUser(id: string) {
    return this.api.post<User>(`${this.basePath}/users/${id}/activate`, {});
  }

  // Task Management
  getTasks(filters?: TaskFilters) {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.priority) params.append('priority', filters.priority);
    if (filters?.assignedTo) params.append('assignedTo', filters.assignedTo);
    if (filters?.search) params.append('search', filters.search);
    
    const query = params.toString();
    return this.api.get<Task[]>(`${this.basePath}/tasks${query ? '?' + query : ''}`);
  }

  getTaskById(id: string) {
    return this.api.get<Task>(`${this.basePath}/tasks/${id}`);
  }

  updateTask(id: string, data: Partial<Task>) {
    return this.api.put<Task>(`${this.basePath}/tasks/${id}`, data);
  }

  deleteTask(id: string) {
    return this.api.delete<void>(`${this.basePath}/tasks/${id}`);
  }

  reassignTask(id: string, userId: string) {
    return this.api.post<Task>(`${this.basePath}/tasks/${id}/reassign`, { userId });
  }

  // Audit Logs
  getAuditLogs(filters?: AuditLogFilters) {
    const params = new URLSearchParams();
    if (filters?.userId) params.append('userId', filters.userId);
    if (filters?.action) params.append('action', filters.action);
    if (filters?.entityType) params.append('entityType', filters.entityType);
    if (filters?.startDate) params.append('startDate', filters.startDate.toISOString());
    if (filters?.endDate) params.append('endDate', filters.endDate.toISOString());
    if (filters?.search) params.append('search', filters.search);
    
    const query = params.toString();
    return this.api.get<AuditLog[]>(`${this.basePath}/audit-logs${query ? '?' + query : ''}`);
  }

  getAuditLogById(id: string) {
    return this.api.get<AuditLog>(`${this.basePath}/audit-logs/${id}`);
  }

  exportAuditLogs(filters?: AuditLogFilters) {
    const params = new URLSearchParams();
    if (filters?.userId) params.append('userId', filters.userId);
    if (filters?.action) params.append('action', filters.action);
    if (filters?.entityType) params.append('entityType', filters.entityType);
    if (filters?.startDate) params.append('startDate', filters.startDate.toISOString());
    if (filters?.endDate) params.append('endDate', filters.endDate.toISOString());
    
    const query = params.toString();
    return this.api.get<Blob>(`${this.basePath}/audit-logs/export${query ? '?' + query : ''}`, {
      responseType: 'blob' as any
    });
  }
}