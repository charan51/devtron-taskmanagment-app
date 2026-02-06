import { Routes } from '@angular/router';

export const authRoutes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/login-page.component').then(m => m.LoginPageComponent),
    title: 'Login - GOA'
  },
  {
    path: 'register',
    loadComponent: () => import('./pages/registration-page.component').then(m => m.RegistrationPageComponent),
    title: 'Register - GOA'
  },
  {
    path: 'password-reset',
    loadComponent: () => import('./pages/password-reset-page.component').then(m => m.PasswordResetPageComponent),
    title: 'Reset Password - GOA'
  }
];