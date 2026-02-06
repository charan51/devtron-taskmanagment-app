import { Routes } from '@angular/router';
import { authGuard } from '@core/guards/auth.guard';

export const notificationRoutes: Routes = [
  {
    path: '',
    loadComponent: () => 
      import('./pages/notification-center-page.component').then(
        m => m.NotificationCenterPageComponent
      ),
    canActivate: [authGuard],
    title: 'Notification Center'
  }
];