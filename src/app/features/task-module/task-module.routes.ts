import { Routes } from '@angular/router';
import { authGuard } from '@core/guards/auth.guard';

export const taskModuleRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/task-dashboard.component').then(m => m.TaskDashboardComponent),
    canActivate: [authGuard],
  },
  {
    path: 'list',
    loadComponent: () => import('./pages/task-list-view.component').then(m => m.TaskListViewComponent),
    canActivate: [authGuard],
  },
];

export default taskModuleRoutes;