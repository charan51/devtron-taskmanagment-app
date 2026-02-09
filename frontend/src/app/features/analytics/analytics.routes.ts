import { Routes } from '@angular/router';
import { authGuard } from '@core/guards/auth.guard';

export const analyticsRoutes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./pages/analytics-dashboard-page.component').then(
        (m) => m.AnalyticsDashboardPageComponent
      ),
    canActivate: [authGuard],
    data: {
      title: 'Analytics Dashboard',
      description: 'Interactive analytics with charts, metrics, and exportable reports',
    },
  },
  {
    path: 'performance',
    loadComponent: () =>
      import('./pages/performance-monitoring-page.component').then(
        (m) => m.PerformanceMonitoringPageComponent
      ),
    canActivate: [authGuard],
    data: {
      title: 'Performance Monitoring',
      description: 'Real-time system performance and optimization metrics',
    },
  },
];