import { Routes } from '@angular/router';
import { authGuard } from '@core/guards/auth.guard';

export const accountSettingsRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/account-settings-page.component').then(
        (m) => m.AccountSettingsPageComponent
      ),
    canActivate: [authGuard],
  },
];