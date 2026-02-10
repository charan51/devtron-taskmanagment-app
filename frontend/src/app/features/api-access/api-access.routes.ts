import { Routes } from '@angular/router';
import { authGuard } from '@core/guards/auth.guard';

export const apiAccessRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/api-access-page.component').then(
        (m) => m.ApiAccessPageComponent
      ),
    canActivate: [authGuard],
  },
];
