import { Routes } from '@angular/router';
import { authGuard } from '@core/guards/auth.guard';

export const analyticsDashboardRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/analytics-dashboard-page.component').then(
        (m) => m.AnalyticsDashboardPageComponent
      ),
    canActivate: [authGuard],
  },
];

export default analyticsDashboardRoutes;