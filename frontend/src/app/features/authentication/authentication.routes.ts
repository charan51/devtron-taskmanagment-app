import { Routes } from '@angular/router';

export const authenticationRoutes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login-page.component').then((m) => m.LoginPageComponent),
    title: 'Sign In',
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./pages/register-page.component').then((m) => m.RegisterPageComponent),
    title: 'Create Account',
  },
  {
    path: 'forgot-password',
    loadComponent: () =>
      import('./pages/forgot-password-page.component').then(
        (m) => m.ForgotPasswordPageComponent
      ),
    title: 'Forgot Password',
  },
  {
    path: 'verify-email',
    loadComponent: () =>
      import('./pages/verify-email-page.component').then(
        (m) => m.VerifyEmailPageComponent
      ),
    title: 'Verify Email',
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
];