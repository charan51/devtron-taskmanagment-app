import { Component, inject, ViewChild, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { PasswordResetFormComponent } from '../components/password-reset-form.component';
import { AuthModuleService } from '../auth.service';
import { PasswordResetRequest, PasswordResetConfirm } from '../models/auth.model';

@Component({
  selector: 'app-password-reset-page',
  standalone: true,
  imports: [CommonModule, PasswordResetFormComponent],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4 py-12">
      <app-password-reset-form
        [resetToken]="resetToken"
        (submitResetRequest)="handleResetRequest($event)"
        (submitResetConfirm)="handleResetConfirm($event)"
      ></app-password-reset-form>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class PasswordResetPageComponent implements OnInit {
  private authService = inject(AuthModuleService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  @ViewChild(PasswordResetFormComponent) resetForm!: PasswordResetFormComponent;

  resetToken = signal<string | null>(null);

  ngOnInit(): void {
    // Check if there's a reset token in the URL
    this.route.queryParams.subscribe(params => {
      if (params['token']) {
        this.resetToken.set(params['token']);
      }
    });
  }

  async handleResetRequest(data: PasswordResetRequest): Promise<void> {
    this.resetForm.setLoading(true);
    this.resetForm.setError(null);
    this.resetForm.setSuccess(null);

    try {
      const response = await this.authService.requestPasswordReset(data);
      
      this.resetForm.setSuccess(
        'Password reset link has been sent to your email. Please check your inbox.'
      );
    } catch (error: any) {
      const errorMessage = error?.error?.message || 'Failed to send reset link. Please try again.';
      this.resetForm.setError(errorMessage);
    } finally {
      this.resetForm.setLoading(false);
    }
  }

  async handleResetConfirm(data: PasswordResetConfirm): Promise<void> {
    this.resetForm.setLoading(true);
    this.resetForm.setError(null);

    try {
      await this.authService.confirmPasswordReset(data);
      
      // Navigate to login with success message
      await this.router.navigate(['/auth/login'], {
        queryParams: { passwordReset: 'true' }
      });
    } catch (error: any) {
      const errorMessage = error?.error?.message || 'Failed to reset password. Please try again.';
      this.resetForm.setError(errorMessage);
    } finally {
      this.resetForm.setLoading(false);
    }
  }
}