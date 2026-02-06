import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AdminModuleService } from '../admin.service';
import { AuditLogViewerComponent } from '../components/audit-log-viewer.component';
import { AuditLog, AuditAction, AuditLogFilters } from '../models/admin.model';

@Component({
  selector: 'app-audit-log-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, AuditLogViewerComponent],
  template: `
    <div class="container mx-auto px-4 py-8">
      <!-- Header -->
      <div class="mb-8">
        <div class="flex items-center justify-between">
          <div>
            <h1 class="text-3xl font-bold text-gray-900">Audit Logs</h1>
            <p class="text-gray-600 mt-2">Review system activity and user actions</p>
          </div>
          <div class="flex space-x-3">
            <button
              (click)="exportLogs()"
              [disabled]="loading()"
              class="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
            >
              <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Export Logs
            </button>
            <a
              routerLink="/admin"
              class="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
            >
              <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back to Dashboard
            </a>
          </div>
        </div>
      </div>

      <!-- Filters -->
      <div class="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Filters</h2>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Search</label>
            <input
              type="text"
              [(ngModel)]="searchTerm"
              (ngModelChange)="onFilterChange()"
              placeholder="Search logs..."
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Action</label>
            <select
              [(ngModel)]="selectedAction"
              (ngModelChange)="onFilterChange()"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option [ngValue]="null">All Actions</option>
              <option [ngValue]="'CREATE'">Create</option>
              <option [ngValue]="'UPDATE'">Update</option>
              <option [ngValue]="'DELETE'">Delete</option>
              <option [ngValue]="'LOGIN'">Login</option>
              <option [ngValue]="'LOGOUT'">Logout</option>
              <option [ngValue]="'ACCESS'">Access</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Entity Type</label>
            <input
              type="text"
              [(ngModel)]="entityType"
              (ngModelChange)="onFilterChange()"
              placeholder="e.g., User, Task"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
            <input
              type="date"
              [(ngModel)]="startDate"
              (ngModelChange)="onFilterChange()"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">End Date</label>
            <input
              type="date"
              [(ngModel)]="endDate"
              (ngModelChange)="onFilterChange()"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div class="flex items-end">
            <button
              (click)="clearFilters()"
              class="w-full px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      <!-- Loading State -->
      @if (loading()) {
        <div class="flex items-center justify-center py-12">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      }

      <!-- Error State -->
      @if (error()) {
        <div class="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <div class="flex items-center">
            <svg class="w-5 h-5 text-red-600 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
            </svg>
            <span class="text-red-800">{{ error() }}</span>
          </div>
        </div>
      }

      <!-- Success Message -->
      @if (successMessage()) {
        <div class="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
          <div class="flex items-center">
            <svg class="w-5 h-5 text-green-600 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
            </svg>
            <span class="text-green-800">{{ successMessage() }}</span>
          </div>
        </div>
      }

      <!-- Audit Log Table -->
      @if (!loading() && !error()) {
        <app-audit-log-viewer
          [logs]="logs()"
          (onViewDetails)="handleViewDetails($event)"
        />
      }
    </div>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class AuditLogPageComponent implements OnInit {
  private service = inject(AdminModuleService);

  logs = signal<AuditLog[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  searchTerm = '';
  selectedAction: AuditAction | null = null;
  entityType = '';
  startDate = '';
  endDate = '';

  async ngOnInit() {
    await this.loadLogs();
  }

  async loadLogs() {
    this.loading.set(true);
    this.error.set(null);

    try {
      const filters: AuditLogFilters = {
        search: this.searchTerm || undefined,
        action: this.selectedAction || undefined,
        entityType: this.entityType || undefined,
        startDate: this.startDate ? new Date(this.startDate) : undefined,
        endDate: this.endDate ? new Date(this.endDate) : undefined
      };

      const data = await this.service.getAuditLogs(filters);
      this.logs.set(data);
    } catch (err: any) {
      this.error.set(err.message || 'Failed to load audit logs');
    } finally {
      this.loading.set(false);
    }
  }

  onFilterChange() {
    this.loadLogs();
  }

  clearFilters() {
    this.searchTerm = '';
    this.selectedAction = null;
    this.entityType = '';
    this.startDate = '';
    this.endDate = '';
    this.loadLogs();
  }

  async exportLogs() {
    try {
      const filters: AuditLogFilters = {
        action: this.selectedAction || undefined,
        entityType: this.entityType || undefined,
        startDate: this.startDate ? new Date(this.startDate) : undefined,
        endDate: this.endDate ? new Date(this.endDate) : undefined
      };

      const blob = await this.service.exportAuditLogs(filters);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `audit-logs-${new Date().toISOString()}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      this.successMessage.set('Audit logs exported successfully');
      setTimeout(() => this.successMessage.set(null), 3000);
    } catch (err: any) {
      this.error.set(err.message || 'Failed to export audit logs');
    }
  }

  handleViewDetails(log: AuditLog) {
    // TODO: Implement details modal
    console.log('View log details:', log);
  }
}