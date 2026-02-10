import { Routes } from '@angular/router';
import { authGuard } from '@core/guards/auth.guard';

export const integrationMarketplaceRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/integration-marketplace-page.component').then(
        (m) => m.IntegrationMarketplacePageComponent
      ),
    canActivate: [authGuard],
  },
];