import { Routes } from '@angular/router';

export const authenticationRoutes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login-page.component').then(m => m.LoginPageComponent),
    title: 'Sign In',
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./pages/registration-page.component').then(m => m.RegistrationPageComponent),
    title: 'Create Account',
  },
  {
    path: 'password-reset',
    loadComponent: () =>
      import('./pages/password-reset-page.component').then(m => m.PasswordResetPageComponent),
    title: 'Reset Password',
  },
  {
    path: 'email-verification',
    loadComponent: () =>
      import('./pages/email-verification-page.component').then(m => m.EmailVerificationPageComponent),
    title: 'Verify Email',
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
];