import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MobileResponsiveService } from '../mobile-responsive.service';
import { MobileResponsive, CreateMobileResponsive } from '../models/mobile-responsive.model';
import { MobileNavigationComponent } from '../components/mobile-navigation.component';
import { TouchOptimizedControlsComponent } from '../components/touch-optimized-controls.component';
import { ResponsiveLayoutComponent } from '../components/responsive-layout.component';

@Component({
  selector: 'app-mobile-responsive-page',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MobileNavigationComponent,
    TouchOptimizedControlsComponent,
    ResponsiveLayoutComponent
  ],
  template: `
    <div class="mobile-responsive-page min-h-screen bg-gray-50 pb-20 md:pb-8">
      <!-- Header -->
      <header class="bg-white shadow-sm sticky top-0 z-30">
        <div class="container mx-auto px-4 py-4">
          <div class="flex items-center justify-between">
            <h1 class="text-2xl font-bold text-gray-800">Mobile Responsive</h1>
            <button
              (click)="toggleDemoMode()"
              class="px-4 py-2 bg-blue-500 text-white rounded-lg text-sm font-medium hover:bg-blue-600 transition-colors touch-manipulation"
            >
              {{ demoMode() ? 'Exit Demo' : 'Demo Mode' }}
            </button>
          </div>
        </div>
      </header>

      <div class="container mx-auto px-4 py-6">
        <!-- Loading State -->
        @if (loading()) {
          <div class="flex items-center justify-center py-12">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          </div>
        }

        <!-- Error State -->
        @if (error()) {
          <div class="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div class="flex items-start">
              <span class="text-2xl mr-3">⚠️</span>
              <div>
                <h3 class="font-semibold text-red-800 mb-1">Error</h3>
                <p class="text-red-600 text-sm">{{ error() }}</p>
              </div>
            </div>
          </div>
        }

        <!-- Main Content -->
        @if (!loading()) {
          <!-- Device Info Section -->
          <div class="mb-6">
            <div class="bg-white rounded-lg shadow-md p-6 border border-gray-200">
              <h2 class="text-xl font-semibold text-gray-800 mb-4">Device Information</h2>
              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div class="p-4 bg-blue-50 rounded-lg">
                  <p class="text-sm text-gray-600 mb-1">Device Type</p>
                  <p class="text-lg font-semibold text-gray-800">{{ deviceType() }}</p>
                </div>
                <div class="p-4 bg-purple-50 rounded-lg">
                  <p class="text-sm text-gray-600 mb-1">Screen Size</p>
                  <p class="text-lg font-semibold text-gray-800">{{ screenWidth() }}px</p>
                </div>
                <div class="p-4 bg-green-50 rounded-lg">
                  <p class="text-sm text-gray-600 mb-1">Orientation</p>
                  <p class="text-lg font-semibold text-gray-800">{{ orientation() }}</p>
                </div>
                <div class="p-4 bg-orange-50 rounded-lg">
                  <p class="text-sm text-gray-600 mb-1">Touch Support</p>
                  <p class="text-lg font-semibold text-gray-800">{{ touchEnabled() ? 'Yes' : 'No' }}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Tabs -->
          <div class="mb-6">
            <div class="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
              <div class="flex overflow-x-auto">
                @for (tab of tabs(); track tab.id) {
                  <button
                    (click)="selectTab(tab.id)"
                    class="flex-1 min-w-[120px] px-6 py-4 font-medium transition-colors touch-manipulation"
                    [class.bg-blue-500]="activeTab() === tab.id"
                    [class.text-white]="activeTab() === tab.id"
                    [class.text-gray-600]="activeTab() !== tab.id"
                    [class.hover:bg-gray-50]="activeTab() !== tab.id"
                  >
                    {{ tab.label }}
                  </button>
                }
              </div>
            </div>
          </div>

          <!-- Tab Content -->
          <div class="tab-content">
            @switch (activeTab()) {
              @case ('controls') {
                <div class="bg-white rounded-lg shadow-md border border-gray-200">
                  <div class="p-4 border-b border-gray-200">
                    <h2 class="text-xl font-semibold text-gray-800">Touch-Optimized Controls</h2>
                    <p class="text-sm text-gray-600 mt-1">Interactive controls designed for touch interfaces</p>
                  </div>
                  <app-touch-optimized-controls
                    (buttonClicked)="onButtonClick($event)"
                    (toggleChanged)="onToggleChange($event)"
                    (sliderChanged)="onSliderChange($event)"
                    (optionChanged)="onOptionChange($event)"
                    (checkboxChanged)="onCheckboxChange($event)"
                    (stepperChanged)="onStepperChange($event)"
                  />
                </div>
              }
              @case ('layout') {
                <app-responsive-layout />
              }
              @case ('data') {
                <div class="bg-white rounded-lg shadow-md border border-gray-200 p-6">
                  <div class="flex items-center justify-between mb-6">
                    <h2 class="text-xl font-semibold text-gray-800">Responsive Data</h2>
                    <button
                      (click)="loadData()"
                      class="px-4 py-2 bg-blue-500 text-white rounded-lg text-sm font-medium hover:bg-blue-600 transition-colors touch-manipulation"
                    >
                      Refresh
                    </button>
                  </div>

                  @if (items().length === 0) {
                    <div class="text-center py-12">
                      <span class="text-6xl mb-4 block">📱</span>
                      <p class="text-gray-600">No responsive configurations found</p>
                      <button
                        (click)="createSampleData()"
                        class="mt-4 px-6 py-3 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 transition-colors touch-manipulation"
                      >
                        Create Sample Data
                      </button>
                    </div>
                  } @else {
                    <div class="space-y-4">
                      @for (item of items(); track item.id) {
                        <div class="p-4 border border-gray-200 rounded-lg hover:border-blue-300 transition-colors">
                          <div class="flex items-start justify-between mb-2">
                            <h3 class="font-semibold text-gray-800">{{ item.name }}</h3>
                            <span class="px-2 py-1 rounded text-xs font-medium" [ngClass]="item.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'">
                              {{ item.isActive ? 'Active' : 'Inactive' }}
                            </span>
                          </div>
                          <div class="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                            <div>
                              <span class="text-gray-600">Type:</span>
                              <span class="ml-1 text-gray-800 font-medium">{{ item.deviceType }}</span>
                            </div>
                            <div>
                              <span class="text-gray-600">Size:</span>
                              <span class="ml-1 text-gray-800 font-medium">{{ item.screenSize }}</span>
                            </div>
                            <div>
                              <span class="text-gray-600">Orientation:</span>
                              <span class="ml-1 text-gray-800 font-medium">{{ item.orientation }}</span>
                            </div>
                            <div>
                              <span class="text-gray-600">Breakpoint:</span>
                              <span class="ml-1 text-gray-800 font-medium">{{ item.breakpoint }}px</span>
                            </div>
                          </div>
                        </div>
                      }
                    </div>
                  }
                </div>
              }
            }
          </div>

          <!-- Action Feedback -->
          @if (actionMessage()) {
            <div class="fixed bottom-24 md:bottom-8 left-4 right-4 md:left-auto md:right-8 md:w-96 bg-gray-800 text-white px-6 py-4 rounded-lg shadow-lg z-40 animate-slide-up">
              <p class="font-medium">{{ actionMessage() }}</p>
            </div>
          }
        }
      </div>

      <!-- Mobile Navigation -->
      <app-mobile-navigation
        (itemClicked)="onNavItemClick($event)"
        (menuItemClicked)="onMenuItemClick($event)"
      />
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }

    @keyframes slide-up {
      from {
        transform: translateY(100%);
        opacity: 0;
      }
      to {
        transform: translateY(0);
        opacity: 1;
      }
    }

    .animate-slide-up {
      animation: slide-up 0.3s ease-out;
    }

    .tab-content {
      min-height: 400px;
    }
  `]
})
export class MobileResponsivePageComponent implements OnInit {
  private service = inject(MobileResponsiveService);

  // State
  loading = signal(false);
  error = signal<string | null>(null);
  items = signal<MobileResponsive[]>([]);
  activeTab = signal('controls');
  demoMode = signal(false);
  actionMessage = signal<string | null>(null);

  // Device info
  deviceInfo = this.service.deviceInfo;
  deviceType = signal('Unknown');
  screenWidth = signal(0);
  orientation = signal('Unknown');
  touchEnabled = signal(false);

  tabs = signal([
    { id: 'controls', label: 'Controls' },
    { id: 'layout', label: 'Layout' },
    { id: 'data', label: 'Data' }
  ]);

  async ngOnInit() {
    this.updateDeviceInfo();
    await this.loadData();
  }

  updateDeviceInfo() {
    const info = this.deviceInfo();
    this.deviceType.set(info.isMobile ? 'Mobile' : info.isTablet ? 'Tablet' : 'Desktop');
    this.screenWidth.set(info.screenWidth);
    this.orientation.set(info.orientation === 'portrait' ? 'Portrait' : 'Landscape');
    this.touchEnabled.set(info.touchEnabled);
  }

  async loadData() {
    this.loading.set(true);
    this.error.set(null);
    try {
      const data = await this.service.getAll();
      this.items.set(data);
    } catch (err: any) {
      this.error.set(err.message || 'Failed to load data');
    } finally {
      this.loading.set(false);
    }
  }

  async createSampleData() {
    this.loading.set(true);
    try {
      const sampleData: CreateMobileResponsive = {
        name: 'Sample Mobile Config',
        deviceType: 'mobile',
        screenSize: '375x667',
        orientation: 'portrait',
        breakpoint: 640,
        isActive: true
      };
      await this.service.create(sampleData);
      await this.loadData();
      this.showMessage('Sample data created successfully');
    } catch (err: any) {
      this.error.set(err.message || 'Failed to create sample data');
    } finally {
      this.loading.set(false);
    }
  }

  selectTab(tabId: string) {
    this.activeTab.set(tabId);
  }

  toggleDemoMode() {
    this.demoMode.update(v => !v);
    this.showMessage(this.demoMode() ? 'Demo mode enabled' : 'Demo mode disabled');
  }

  onButtonClick(type: string) {
    this.showMessage(`${type} button clicked`);
  }

  onToggleChange(value: boolean) {
    this.showMessage(`Toggle changed to: ${value}`);
  }

  onSliderChange(value: number) {
    this.showMessage(`Slider value: ${value}%`);
  }

  onOptionChange(value: string) {
    this.showMessage(`Option selected: ${value}`);
  }

  onCheckboxChange(items: any[]) {
    this.showMessage(`${items.length} items selected`);
  }

  onStepperChange(value: number) {
    this.showMessage(`Quantity: ${value}`);
  }

  onNavItemClick(item: any) {
    this.showMessage(`Navigating to: ${item.label}`);
  }

  onMenuItemClick(label: string) {
    this.showMessage(`Menu item clicked: ${label}`);
  }

  showMessage(message: string) {
    this.actionMessage.set(message);
    setTimeout(() => {
      this.actionMessage.set(null);
    }, 3000);
  }
}