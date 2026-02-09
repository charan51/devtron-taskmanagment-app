import { Component, signal, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

interface NavItem {
  label: string;
  icon: string;
  route: string;
  badge?: number;
}

@Component({
  selector: 'app-mobile-navigation',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <nav class="mobile-nav fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-50 md:hidden">
      <div class="flex justify-around items-center h-16">
        @for (item of navItems(); track item.route) {
          <a
            [routerLink]="item.route"
            routerLinkActive="active"
            class="nav-item flex flex-col items-center justify-center flex-1 h-full relative touch-manipulation"
            (click)="onNavItemClick(item)"
          >
            <div class="relative">
              <span class="text-2xl" [innerHTML]="item.icon"></span>
              @if (item.badge && item.badge > 0) {
                <span class="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {{ item.badge > 99 ? '99+' : item.badge }}
                </span>
              }
            </div>
            <span class="text-xs mt-1">{{ item.label }}</span>
          </a>
        }
      </div>
    </nav>

    <!-- Hamburger Menu for Additional Options -->
    <div class="mobile-menu-toggle fixed top-4 right-4 z-50 md:hidden">
      <button
        (click)="toggleMenu()"
        class="p-3 bg-white rounded-full shadow-lg touch-manipulation active:scale-95 transition-transform"
        [attr.aria-expanded]="menuOpen()"
        aria-label="Toggle menu"
      >
        @if (menuOpen()) {
          <span class="text-2xl">✕</span>
        } @else {
          <span class="text-2xl">☰</span>
        }
      </button>
    </div>

    <!-- Slide-out Menu -->
    @if (menuOpen()) {
      <div class="fixed inset-0 z-40 md:hidden">
        <div class="absolute inset-0 bg-black bg-opacity-50" (click)="toggleMenu()"></div>
        <div class="absolute right-0 top-0 bottom-0 w-64 bg-white shadow-xl transform transition-transform">
          <div class="p-6 pt-20">
            <h3 class="text-lg font-semibold mb-4">Menu</h3>
            <ul class="space-y-3">
              @for (item of menuItems(); track item.label) {
                <li>
                  <button
                    (click)="onMenuItemClick(item.label)"
                    class="w-full text-left p-3 rounded-lg hover:bg-gray-100 touch-manipulation active:bg-gray-200 transition-colors"
                  >
                    <span class="mr-3" [innerHTML]="item.icon"></span>
                    {{ item.label }}
                  </button>
                </li>
              }
            </ul>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    :host {
      display: block;
    }

    .nav-item {
      color: #6b7280;
      transition: all 0.2s ease;
      -webkit-tap-highlight-color: transparent;
    }

    .nav-item:active {
      background-color: #f3f4f6;
      transform: scale(0.95);
    }

    .nav-item.active {
      color: #3b82f6;
      font-weight: 600;
    }

    .nav-item.active span:first-child {
      transform: scale(1.1);
    }

    .mobile-nav {
      padding-bottom: env(safe-area-inset-bottom);
    }

    @media (min-width: 768px) {
      :host {
        display: none;
      }
    }
  `]
})
export class MobileNavigationComponent {
  menuOpen = signal(false);
  itemClicked = output<NavItem>();
  menuItemClicked = output<string>();

  navItems = signal<NavItem[]>([
    { label: 'Home', icon: '🏠', route: '/dashboard' },
    { label: 'Search', icon: '🔍', route: '/search' },
    { label: 'Notifications', icon: '🔔', route: '/notifications', badge: 3 },
    { label: 'Profile', icon: '👤', route: '/profile' }
  ]);

  menuItems = signal([
    { label: 'Settings', icon: '⚙️' },
    { label: 'Help', icon: '❓' },
    { label: 'About', icon: 'ℹ️' },
    { label: 'Logout', icon: '🚪' }
  ]);

  toggleMenu() {
    this.menuOpen.update(v => !v);
  }

  onNavItemClick(item: NavItem) {
    this.itemClicked.emit(item);
  }

  onMenuItemClick(label: string) {
    this.menuItemClicked.emit(label);
    this.toggleMenu();
  }
}