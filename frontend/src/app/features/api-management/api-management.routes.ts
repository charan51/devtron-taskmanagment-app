import { Routes } from '@angular/router';
import { authGuard } from '@core/guards/auth.guard';

export const apiManagementRoutes: Routes = [
  {
    path: '',
    redirectTo: 'access',
    pathMatch: 'full'
  },
  {
    path: 'access',
    loadComponent: () => 
      import('./pages/api-access-documentation-screen.component').then(
        m => m.ApiAccessDocumentationScreenComponent
      ),
    canActivate: [authGuard],
  },
  {
    path: 'integrations',
    loadComponent: () => 
      import('./pages/integration-marketplace-screen.component').then(
        m => m.IntegrationMarketplaceScreenComponent
      ),
    canActivate: [authGuard],
  },
];