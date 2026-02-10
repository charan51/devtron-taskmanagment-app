import { Routes } from '@angular/router';
import { authGuard } from '@core/guards/auth.guard';

export const performanceMonitoringRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/performance-monitoring-page.component').then(
        (m) => m.PerformanceMonitoringPageComponent
      ),
    canActivate: [authGuard],
    title: 'Performance Monitoring',
  },
];

export default performanceMonitoringRoutes;