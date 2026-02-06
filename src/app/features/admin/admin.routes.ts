import { Routes } from '@angular/router';
import { authGuard } from '@core/guards/auth.guard';

export const adminRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/admin-dashboard-page.component').then(
        (m) => m.AdminDashboardPageComponent
      ),
    canActivate: [authGuard],
  },
  {
    path: 'users',
    loadComponent: () =>
      import('./pages/user-management-page.component').then(
        (m) => m.UserManagementPageComponent
      ),
    canActivate: [authGuard],
  },
  {
    path: 'audit-logs',
    loadComponent: () =>
      import('./pages/audit-log-page.component').then(
        (m) => m.AuditLogPageComponent
      ),
    canActivate: [authGuard],
  },
];