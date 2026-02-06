import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AdminModuleService } from '../admin.service';
import { UserTableComponent } from '../components/user-table.component';
import { User, UserRole, UserStatus, UserFilters } from '../models/admin.model';

@Component({
  selector: 'app-user-management-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, UserTableComponent],
  template: `
    <div class="container mx-auto px-4 py-8">
      <!-- Header -->
      <div class="mb-8">
        <div class="flex items-center justify-between">
          <div>
            <h1 class="text-3xl font-bold text-gray-900">User Management</h1>
            <p class="text-gray-600 mt-2">Manage user accounts, roles, and permissions</p>
          </div>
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

      <!-- Filters -->
      <div class="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Filters</h2>
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Search</label>
            <input
              type="text"
              [(ngModel)]="searchTerm"
              (ngModelChange)="onFilterChange()"
              placeholder="Search users..."
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Role</label>
            <select
              [(ngModel)]="selectedRole"
              (ngModelChange)="onFilterChange()"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option [ngValue]="null">All Roles</option>
              <option [ngValue]="'ADMIN'">Admin</option>
              <option [ngValue]="'MANAGER'">Manager</option>
              <option [ngValue]="'USER'">User</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <select
              [(ngModel)]="selectedStatus"
              (ngModelChange)="onFilterChange()"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option [ngValue]="null">All Statuses</option>
              <option [ngValue]="'ACTIVE'">Active</option>
              <option [ngValue]="'INACTIVE'">Inactive</option>
              <option [ngValue]="'SUSPENDED'">Suspended</option>
            </select>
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

      <!-- User Table -->
      @if (!loading() && !error()) {
        <app-user-table
          [users]="users()"
          (onEdit)="handleEdit($event)"
          (onDelete)="handleDelete($event)"
          (onSuspend)="handleSuspend($event)"
          (onActivate)="handleActivate($event)"
        />
      }
    </div>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class UserManagementPageComponent implements OnInit {
  private service = inject(AdminModuleService);

  users = signal<User[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  searchTerm = '';
  selectedRole: UserRole | null = null;
  selectedStatus: UserStatus | null = null;

  async ngOnInit() {
    await this.loadUsers();
  }

  async loadUsers() {
    this.loading.set(true);
    this.error.set(null);

    try {
      const filters: UserFilters = {
        search: this.searchTerm || undefined,
        role: this.selectedRole || undefined,
        status: this.selectedStatus || undefined
      };

      const data = await this.service.getUsers(filters);
      this.users.set(data);
    } catch (err: any) {
      this.error.set(err.message || 'Failed to load users');
    } finally {
      this.loading.set(false);
    }
  }

  onFilterChange() {
    this.loadUsers();
  }

  clearFilters() {
    this.searchTerm = '';
    this.selectedRole = null;
    this.selectedStatus = null;
    this.loadUsers();
  }

  handleEdit(user: User) {
    // TODO: Implement edit modal/form
    console.log('Edit user:', user);
  }

  async handleDelete(user: User) {
    if (!confirm(`Are you sure you want to delete ${user.firstName} ${user.lastName}?`)) {
      return;
    }

    try {
      await this.service.deleteUser(user.id);
      this.successMessage.set('User deleted successfully');
      setTimeout(() => this.successMessage.set(null), 3000);
      await this.loadUsers();
    } catch (err: any) {
      this.error.set(err.message || 'Failed to delete user');
    }
  }

  async handleSuspend(user: User) {
    if (!confirm(`Are you sure you want to suspend ${user.firstName} ${user.lastName}?`)) {
      return;
    }

    try {
      await this.service.suspendUser(user.id);
      this.successMessage.set('User suspended successfully');
      setTimeout(() => this.successMessage.set(null), 3000);
      await this.loadUsers();
    } catch (err: any) {
      this.error.set(err.message || 'Failed to suspend user');
    }
  }

  async handleActivate(user: User) {
    try {
      await this.service.activateUser(user.id);
      this.successMessage.set('User activated successfully');
      setTimeout(() => this.successMessage.set(null), 3000);
      await this.loadUsers();
    } catch (err: any) {
      this.error.set(err.message || 'Failed to activate user');
    }
  }
}