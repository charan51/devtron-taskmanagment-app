import { Routes } from '@angular/router';
import { authGuard } from '@core/guards/auth.guard';

export const dashboardRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/dashboard-home.component').then(
        (m) => m.DashboardHomeComponent
      ),
    canActivate: [authGuard],
    data: {
      title: 'Dashboard',
      description: 'Main dashboard with quick stats and overview'
    }
  },
  {
    path: 'analytics',
    loadComponent: () =>
      import('./pages/analytics-dashboard.component').then(
        (m) => m.AnalyticsDashboardComponent
      ),
    canActivate: [authGuard],
    data: {
      title: 'Analytics Dashboard',
      description: 'Interactive analytics with charts and reports'
    }
  }
];