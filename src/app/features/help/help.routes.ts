import { Routes } from '@angular/router';
import { authGuard } from '@core/guards/auth.guard';

export const helpRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/help-center.component').then(m => m.HelpCenterComponent),
    canActivate: [authGuard],
  },
  {
    path: 'support',
    loadComponent: () => import('./pages/support-ticket.component').then(m => m.SupportTicketComponent),
    canActivate: [authGuard],
  },
];