import { Routes } from '@angular/router';
import { authGuard } from '@core/guards/auth.guard';

export const userModuleRoutes: Routes = [
  {
    path: '',
    redirectTo: 'profile',
    pathMatch: 'full'
  },
  {
    path: 'profile',
    loadComponent: () => import('./pages/user-profile-page.component').then(m => m.UserProfilePageComponent),
    canActivate: [authGuard],
    data: { title: 'User Profile' }
  },
  {
    path: 'settings',
    loadComponent: () => import('./pages/user-settings-page.component').then(m => m.UserSettingsPageComponent),
    canActivate: [authGuard],
    data: { title: 'User Settings' }
  }
];