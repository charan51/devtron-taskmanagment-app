import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PasswordResetFormComponent } from '../components/password-reset-form.component';

@Component({
  selector: 'app-password-reset-page',
  standalone: true,
  imports: [CommonModule, PasswordResetFormComponent],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4 py-12">
      <app-password-reset-form></app-password-reset-form>
    </div>
  `,
  styles: [`:host { display: block; }`]
})
export class PasswordResetPageComponent {}