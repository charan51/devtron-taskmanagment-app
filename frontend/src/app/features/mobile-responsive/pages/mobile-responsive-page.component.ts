import { Component, inject, signal, computed, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MobileResponsiveService } from '../mobile-responsive.service';
import { MobileNavigationComponent } from '../components/mobile-navigation.component';
import { MobileMenuComponent } from '../components/mobile-menu.component';
import { TouchOptimizedControlsComponent, TouchControl } from '../components/touch-optimized-controls.component';
import { ResponsiveGridComponent, GridItem } from '../components/responsive-grid.component';
import { MobileChartViewComponent } from '../components/mobile-chart-view.component';
import { MobileChartConfig } from '../models/mobile-responsive.model';

@Component({
  selector: 'app-mobile-responsive-page',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MobileNavigationComponent,
    MobileMenuComponent,
    TouchOptimizedControlsComponent,
    ResponsiveGridComponent,
    MobileChartViewComponent,
  ],
  template: `
    <div class="min-h-screen bg-gray-50">
      <!-- Mobile Header -->
      <header class="sticky top-0 z-30 bg-white border-b border-gray-200 shadow-sm">
        <div class="flex items-center justify-between px-4 py-3">
          <button
            (click)="toggleMenu()"
            class="p-2 rounded-lg hover:bg-gray-100 transition-colors md:hidden"
          >
            <svg class="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <h1 class="text-xl font-bold text-gray-800">Mobile Responsive</h1>
          <button class="p-2 rounded-lg hover:bg-gray-100 transition-colors">
            <svg class="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
          </button>
        </div>

        <!-- Device Info Banner -->
        <div class="px-4 py-2 bg-blue-50 border-t border-blue-100">
          <div class="flex items-center justify-between text-xs">
            <div class="flex items-center space-x-4">
              <span class="font-medium text-blue-900">
                {{ deviceInfo().isMobile ? '📱 Mobile' : deviceInfo().isTablet ? '📱 Tablet' : '🖥️ Desktop' }}
              </span>
              <span class="text-blue-700">
                {{ deviceInfo().screenWidth }}x{{ deviceInfo().screenHeight }}
              </span>
              <span class="text-blue-700">
                {{ deviceInfo().orientation }}
              </span>
            </div>
            <span class="text-blue-700">
              {{ deviceInfo().touchSupported ? '👆 Touch' : '🖱️ Mouse' }}
            </span>
          </div>
        </div>
      </header>

      <!-- Mobile Menu -->
      <app-mobile-menu
        [isOpen]="isMenuOpen()"
        (close)="closeMenu()"
        (logout)="handleLogout()"
      />

      <!-- Main Content -->
      <main class="pb-20 md:pb-8">
        <div class="container mx-auto px-4 py-6 space-y-6">
          <!-- Loading State -->
          <div *ngIf="loading()" class="flex items-center justify-center py-12">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          </div>

          <!-- Error State -->
          <div *ngIf="error()" class="bg-red-50 border border-red-200 rounded-lg p-4">
            <div class="flex items-start">
              <svg class="w-5 h-5 text-red-500 mt-0.5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div>
                <h3 class="text-sm font-medium text-red-800">Error</h3>
                <p class="text-sm text-red-700 mt-1">{{ error() }}</p>
              </div>
            </div>
          </div>

          <!-- Content Sections -->
          <div *ngIf="!loading() && !error()">
            <!-- Stats Cards -->
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div *ngFor="let stat of stats()" class="bg-white rounded-lg shadow-md p-4">
                <div class="flex items-center justify-between mb-2">
                  <span class="text-2xl">{{ stat.icon }}</span>
                  <span
                    class="text-xs font-semibold px-2 py-1 rounded-full"
                    [class.bg-green-100]="stat.trend === 'up'"
                    [class.text-green-700]="stat.trend === 'up'"
                    [class.bg-red-100]="stat.trend === 'down'"
                    [class.text-red-700]="stat.trend === 'down'"
                  >
                    {{ stat.change }}
                  </span>
                </div>
                <p class="text-2xl font-bold text-gray-800">{{ stat.value }}</p>
                <p class="text-xs text-gray-600 mt-1">{{ stat.label }}</p>
              </div>
            </div>

            <!-- Touch Controls Section -->
            <div class="bg-white rounded-lg shadow-md p-4">
              <h2 class="text-lg font-semibold text-gray-800 mb-4">Touch Controls</h2>
              <app-touch-optimized-controls
                [controls]="touchControls()"
                (controlAction)="handleControlAction($event)"
              />
            </div>

            <!-- Chart Section -->
            <div>
              <h2 class="text-lg font-semibold text-gray-800 mb-4">Analytics</h2>
              <app-mobile-chart-view [config]="chartConfig()" />
            </div>

            <!-- Grid Section -->
            <div>
              <div class="flex items-center justify-between mb-4">
                <h2 class="text-lg font-semibold text-gray-800">Recent Items</h2>
                <button class="text-sm text-blue-600 font-medium">View All</button>
              </div>
              <app-responsive-grid
                [items]="gridItems()"
                [columns]="deviceInfo().isMobile ? 1 : deviceInfo().isTablet ? 2 : 3"
              />
            </div>

            <!-- Action Buttons -->
            <div class="fixed bottom-20 right-4 md:bottom-8 space-y-3 z-20">
              <button
                (click)="handleQuickAction('add')"
                class="w-14 h-14 bg-blue-500 text-white rounded-full shadow-lg hover:bg-blue-600 active:scale-95 transition-all flex items-center justify-center"
              >
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                </svg>
              </button>
              <button
                (click)="handleQuickAction('refresh')"
                class="w-14 h-14 bg-white text-gray-700 rounded-full shadow-lg hover:bg-gray-50 active:scale-95 transition-all flex items-center justify-center"
              >
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </main>

      <!-- Mobile Bottom Navigation -->
      <app-mobile-navigation (navigate)="handleNavigation($event)" />
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class MobileResponsivePageComponent implements OnInit {
  private service = inject(MobileResponsiveService);
  private router = inject(Router);

  loading = signal(false);
  error = signal<string | null>(null);
  deviceInfo = this.service.deviceInfo;
  isMenuOpen = this.service.isMobileMenuOpen;

  stats = signal([
    { icon: '👥', label: 'Active Users', value: '2,543', change: '+12%', trend: 'up' },
    { icon: '📊', label: 'Revenue', value: '$45.2K', change: '+8%', trend: 'up' },
    { icon: '📈', label: 'Growth', value: '23%', change: '-3%', trend: 'down' },
    { icon: '⭐', label: 'Rating', value: '4.8', change: '+0.2', trend: 'up' },
  ]);

  touchControls = signal<TouchControl[]>([
    {
      id: 'notifications',
      label: 'Enable Notifications',
      icon: 'M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9',
      type: 'toggle',
      value: true,
    },
    {
      id: 'darkMode',
      label: 'Dark Mode',
      icon: 'M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z',
      type: 'toggle',
      value: false,
    },
    {
      id: 'volume',
      label: 'Volume',
      icon: 'M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z',
      type: 'slider',
      value: 75,
    },
    {
      id: 'sync',
      label: 'Sync Data',
      icon: 'M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15',
      type: 'button',
    },
  ]);

  chartConfig = signal<MobileChartConfig>({
    type: 'bar',
    title: 'Weekly Performance',
    showLegend: true,
    responsive: true,
    data: [
      { label: 'Mon', value: 65, color: '#3b82f6' },
      { label: 'Tue', value: 78, color: '#3b82f6' },
      { label: 'Wed', value: 90, color: '#3b82f6' },
      { label: 'Thu', value: 72, color: '#3b82f6' },
      { label: 'Fri', value: 85, color: '#3b82f6' },
      { label: 'Sat', value: 45, color: '#3b82f6' },
      { label: 'Sun', value: 38, color: '#3b82f6' },
    ],
  });

  gridItems = signal<GridItem[]>([
    {
      id: '1',
      title: 'Project Alpha',
      subtitle: 'Mobile app development with React Native',
      image: 'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=400',
      badge: 'Active',
      badgeColor: 'green',
    },
    {
      id: '2',
      title: 'Website Redesign',
      subtitle: 'Complete UI/UX overhaul for corporate site',
      image: 'https://images.unsplash.com/photo-1547658719-da2b51169166?w=400',
      badge: 'In Progress',
      badgeColor: 'blue',
    },
    {
      id: '3',
      title: 'API Integration',
      subtitle: 'Connect third-party services and APIs',
      image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=400',
      badge: 'Pending',
      badgeColor: 'yellow',
    },
    {
      id: '4',
      title: 'Database Migration',
      subtitle: 'Move from MySQL to PostgreSQL',
      image: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=400',
      badge: 'Completed',
      badgeColor: 'green',
    },
  ]);

  @HostListener('window:resize')
  onResize() {
    this.service.updateDeviceInfo();
  }

  async ngOnInit() {
    await this.loadData();
  }

  async loadData() {
    this.loading.set(true);
    this.error.set(null);
    try {
      const data = await this.service.getAll();
      console.log('Loaded mobile responsive data:', data);
    } catch (err) {
      this.error.set('Failed to load data. Please try again.');
      console.error('Error loading data:', err);
    } finally {
      this.loading.set(false);
    }
  }

  toggleMenu() {
    this.service.toggleMobileMenu();
  }

  closeMenu() {
    this.service.closeMobileMenu();
  }

  handleLogout() {
    console.log('Logout clicked');
    this.closeMenu();
  }

  handleNavigation(path: string) {
    this.router.navigate([path]);
  }

  handleControlAction(event: { id: string; value: any }) {
    console.log('Control action:', event);
    const controls = this.touchControls();
    const index = controls.findIndex(c => c.id === event.id);
    if (index !== -1) {
      controls[index].value = event.value;
      this.touchControls.set([...controls]);
    }
  }

  handleQuickAction(action: string) {
    if (action === 'refresh') {
      this.loadData();
    } else if (action === 'add') {
      console.log('Add new item');
    }
  }
}