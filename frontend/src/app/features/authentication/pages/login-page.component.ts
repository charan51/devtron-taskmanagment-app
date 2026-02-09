import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoginFormComponent } from '../components/login-form.component';
import { OAuthButtonsComponent } from '../components/oauth-buttons.component';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [CommonModule, LoginFormComponent, OAuthButtonsComponent],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4 py-12">
      <app-login-form></app-login-form>
    </div>
  `,
  styles: [`:host { display: block; }`]
})
export class LoginPageComponent {}