import { Routes } from '@angular/router';
import { authGuard } from '@core/guards/auth.guard';

export const securityAuditRoutes: Routes = [
  {
    path: '',
    loadComponent: () => 
      import('./pages/security-audit-page.component').then(m => m.SecurityAuditPageComponent),
    canActivate: [authGuard],
  },
];