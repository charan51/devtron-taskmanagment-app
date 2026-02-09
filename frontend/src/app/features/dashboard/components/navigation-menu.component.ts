import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

interface MenuItem {
  id: string;
  label: string;
  icon: string;
  route: string;
  badge?: number;
  color: string;
}

@Component({
  selector: 'app-navigation-menu',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
      <h3 class="text-sm font-semibold text-gray-700 mb-3">Quick Access</h3>
      <div class="grid grid-cols-2 gap-3">
        <a
          *ngFor="let item of menuItems()"
          [routerLink]="item.route"
          class="flex flex-col items-center justify-center p-4 rounded-lg border-2 border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-all duration-200 relative"
        >
          <div 
            class="w-12 h-12 rounded-full flex items-center justify-center mb-2"
            [ngClass]="item.color"
          >
            <span class="text-2xl">{{ item.icon }}</span>
          </div>
          <span class="text-xs font-medium text-gray-700 text-center">{{ item.label }}</span>
          <span 
            *ngIf="item.badge"
            class="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center"
          >
            {{ item.badge }}
          </span>
        </a>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class NavigationMenuComponent {
  menuItems = signal<MenuItem[]>([
    {
      id: 'analytics',
      label: 'Analytics',
      icon: '📊',
      route: '/dashboard/analytics',
      color: 'bg-blue-100'
    },
    {
      id: 'subscriptions',
      label: 'Subscriptions',
      icon: '💳',
      route: '/subscriptions',
      color: 'bg-green-100'
    },
    {
      id: 'api',
      label: 'API Access',
      icon: '🔌',
      route: '/api-access',
      color: 'bg-purple-100'
    },
    {
      id: 'performance',
      label: 'Performance',
      icon: '⚡',
      route: '/performance',
      color: 'bg-yellow-100'
    },
    {
      id: 'reports',
      label: 'Reports',
      icon: '📈',
      route: '/reports',
      color: 'bg-indigo-100'
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: '⚙️',
      route: '/settings',
      color: 'bg-gray-100'
    }
  ]);
}