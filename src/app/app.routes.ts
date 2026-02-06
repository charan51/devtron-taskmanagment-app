import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'auth/login',
    pathMatch: 'full',
  },
  {
    path: 'auth',
    loadChildren: () => import('./features/auth/auth.routes').then(m => m.authRoutes),
  },
  {
    path: 'authmodule',
    loadChildren: () => import('./features/authmodule/authmodule.routes').then(m => m.authmoduleRoutes),
  },
  {
    path: 'taskmodule',
    loadChildren: () => import('./features/taskmodule/taskmodule.routes').then(m => m.taskmoduleRoutes),
  },
  {
    path: 'usermodule',
    loadChildren: () => import('./features/usermodule/usermodule.routes').then(m => m.usermoduleRoutes),
  },
  {
    path: 'notificationmodule',
    loadChildren: () => import('./features/notificationmodule/notificationmodule.routes').then(m => m.notificationmoduleRoutes),
  },
  {
    path: 'adminmodule',
    loadChildren: () => import('./features/adminmodule/adminmodule.routes').then(m => m.adminmoduleRoutes),
  },
  {
    path: 'helpmodule',
    loadChildren: () => import('./features/helpmodule/helpmodule.routes').then(m => m.helpmoduleRoutes),
  },

  {
    path: '**',
    redirectTo: 'auth/login',
  },
];
