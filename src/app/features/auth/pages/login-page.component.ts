import { Component, inject, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { LoginFormComponent } from '../components/login-form.component';
import { AuthModuleService } from '../auth.service';
import { LoginRequest } from '../models/auth.model';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [CommonModule, LoginFormComponent],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4 py-12">
      <app-login-form
        (submitLogin)="handleLogin($event)"
      ></app-login-form>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class LoginPageComponent {
  private authService = inject(AuthModuleService);
  private router = inject(Router);

  @ViewChild(LoginFormComponent) loginForm!: LoginFormComponent;

  async handleLogin(credentials: LoginRequest): Promise<void> {
    this.loginForm.setLoading(true);
    this.loginForm.setError(null);

    try {
      const response = await this.authService.login(credentials);
      
      // Store token in localStorage
      localStorage.setItem('auth_token', response.token);
      localStorage.setItem('refresh_token', response.refreshToken);
      localStorage.setItem('user', JSON.stringify(response.user));

      // Navigate to dashboard or home
      await this.router.navigate(['/dashboard']);
    } catch (error: any) {
      const errorMessage = error?.error?.message || 'Invalid email or password. Please try again.';
      this.loginForm.setError(errorMessage);
    } finally {
      this.loginForm.setLoading(false);
    }
  }
}