import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RegistrationFormComponent } from '../components/registration-form.component';
import { OAuthButtonsComponent } from '../components/oauth-buttons.component';

@Component({
  selector: 'app-registration-page',
  standalone: true,
  imports: [CommonModule, RegistrationFormComponent, OAuthButtonsComponent],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4 py-12">
      <app-registration-form></app-registration-form>
    </div>
  `,
  styles: [`:host { display: block; }`]
})
export class RegistrationPageComponent {}