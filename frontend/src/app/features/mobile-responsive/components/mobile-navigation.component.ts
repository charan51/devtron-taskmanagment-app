import { Component, inject, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MobileResponsiveService } from '../mobile-responsive.service';

@Component({
  selector: 'app-mobile-navigation',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <nav class="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-50 md:hidden">
      <div class="flex justify-around items-center h-16">
        <button
          *ngFor="let item of navItems"
          (click)="onNavigate(item.path)"
          class="flex flex-col items-center justify-center flex-1 h-full transition-colors"
          [class.text-blue-600]="item.active"
          [class.text-gray-600]="!item.active"
        >
          <svg class="w-6 h-6 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" [attr.d]="item.icon" />
          </svg>
          <span class="text-xs font-medium">{{ item.label }}</span>
        </button>
      </div>
    </nav>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class MobileNavigationComponent {
  private service = inject(MobileResponsiveService);
  navigate = output<string>();

  navItems = [
    {
      label: 'Home',
      path: '/dashboard',
      icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6',
      active: true,
    },
    {
      label: 'Search',
      path: '/search',
      icon: 'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z',
      active: false,
    },
    {
      label: 'Add',
      path: '/create',
      icon: 'M12 4v16m8-8H4',
      active: false,
    },
    {
      label: 'Messages',
      path: '/messages',
      icon: 'M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z',
      active: false,
    },
    {
      label: 'Profile',
      path: '/profile',
      icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z',
      active: false,
    },
  ];

  onNavigate(path: string) {
    this.navigate.emit(path);
  }
}