import { Routes } from '@angular/router';
import { authGuard } from '@core/guards/auth.guard';

export const mobileResponsiveRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/mobile-responsive-page.component').then(
        (m) => m.MobileResponsivePageComponent
      ),
    canActivate: [authGuard],
  },
];

export default mobileResponsiveRoutes;