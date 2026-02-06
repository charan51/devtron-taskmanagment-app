import { Component, inject, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { RegistrationFormComponent } from '../components/registration-form.component';
import { AuthModuleService } from '../auth.service';
import { RegistrationRequest } from '../models/auth.model';

@Component({
  selector: 'app-registration-page',
  standalone: true,
  imports: [CommonModule, RegistrationFormComponent],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4 py-12">
      <app-registration-form
        (submitRegistration)="handleRegistration($event)"
      ></app-registration-form>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class RegistrationPageComponent {
  private authService = inject(AuthModuleService);
  private router = inject(Router);

  @ViewChild(RegistrationFormComponent) registrationForm!: RegistrationFormComponent;

  async handleRegistration(data: RegistrationRequest): Promise<void> {
    this.registrationForm.setLoading(true);
    this.registrationForm.setError(null);

    try {
      // Validate SSN before submitting
      const ssnValidation = await this.authService.validateSsn(data.ssn);
      
      if (!ssnValidation.isValid) {
        this.registrationForm.setError(ssnValidation.message || 'Invalid SSN');
        this.registrationForm.setLoading(false);
        return;
      }

      // Register user
      const user = await this.authService.register(data);
      
      // Show success message and redirect to login
      await this.router.navigate(['/auth/login'], {
        queryParams: { registered: 'true' }
      });
    } catch (error: any) {
      const errorMessage = error?.error?.message || 'Registration failed. Please try again.';
      this.registrationForm.setError(errorMessage);
    } finally {
      this.registrationForm.setLoading(false);
    }
  }
}