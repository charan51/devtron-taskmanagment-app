import { Component, inject, signal, computed, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MobileResponsiveService } from '../mobile-responsive.service';
import { BREAKPOINTS } from '../models/mobile-responsive.model';

@Component({
  selector: 'app-responsive-layout',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="responsive-layout">
      <!-- Device Info Banner -->
      <div class="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-4 mb-6 rounded-lg shadow-lg">
        <div class="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h3 class="font-semibold text-lg">Device: {{ deviceType() }}</h3>
            <p class="text-sm opacity-90">{{ screenSize() }} • {{ orientation() }}</p>
          </div>
          <div class="flex items-center space-x-2">
            @if (isTouchEnabled()) {
              <span class="px-3 py-1 bg-white bg-opacity-20 rounded-full text-xs">Touch Enabled</span>
            }
            <span class="px-3 py-1 bg-white bg-opacity-20 rounded-full text-xs">{{ breakpoint() }}</span>
          </div>
        </div>
      </div>

      <!-- Responsive Grid Layout -->
      <div class="mb-6">
        <h3 class="text-lg font-semibold text-gray-800 mb-4">Responsive Grid</h3>
        <div class="grid gap-4" [ngClass]="gridClasses()">
          @for (item of gridItems(); track item.id) {
            <div class="bg-white p-6 rounded-lg shadow-md border border-gray-200 hover:shadow-lg transition-shadow">
              <div class="flex items-center justify-center h-32 bg-gradient-to-br from-blue-100 to-purple-100 rounded-lg mb-4">
                <span class="text-4xl">{{ item.icon }}</span>
              </div>
              <h4 class="font-semibold text-gray-800 mb-2">{{ item.title }}</h4>
              <p class="text-sm text-gray-600">{{ item.description }}</p>
            </div>
          }
        </div>
      </div>

      <!-- Responsive Card Layout -->
      <div class="mb-6">
        <h3 class="text-lg font-semibold text-gray-800 mb-4">Adaptive Cards</h3>
        <div class="space-y-4">
          @for (card of cards(); track card.id) {
            <div class="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow">
              <div [ngClass]="cardLayoutClasses()">
                <div class="card-image bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center" [ngClass]="imageClasses()">
                  <span class="text-6xl">{{ card.icon }}</span>
                </div>
                <div class="card-content p-6 flex-1">
                  <h4 class="font-semibold text-xl text-gray-800 mb-2">{{ card.title }}</h4>
                  <p class="text-gray-600 mb-4">{{ card.description }}</p>
                  <div class="flex flex-wrap gap-2">
                    @for (tag of card.tags; track tag) {
                      <span class="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">{{ tag }}</span>
                    }
                  </div>
                </div>
              </div>
            </div>
          }
        </div>
      </div>

      <!-- Responsive Table/List -->
      <div class="mb-6">
        <h3 class="text-lg font-semibold text-gray-800 mb-4">Adaptive Data Display</h3>
        
        @if (isMobile()) {
          <!-- Mobile: Card List -->
          <div class="space-y-3">
            @for (row of tableData(); track row.id) {
              <div class="bg-white p-4 rounded-lg shadow-md border border-gray-200">
                <div class="flex justify-between items-start mb-3">
                  <h4 class="font-semibold text-gray-800">{{ row.name }}</h4>
                  <span class="px-2 py-1 rounded text-xs font-medium" [ngClass]="getStatusClass(row.status)">{{ row.status }}</span>
                </div>
                <div class="space-y-2 text-sm">
                  <div class="flex justify-between">
                    <span class="text-gray-600">Email:</span>
                    <span class="text-gray-800">{{ row.email }}</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-gray-600">Role:</span>
                    <span class="text-gray-800">{{ row.role }}</span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-gray-600">Date:</span>
                    <span class="text-gray-800">{{ row.date }}</span>
                  </div>
                </div>
              </div>
            }
          </div>
        } @else {
          <!-- Desktop: Table -->
          <div class="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
            <table class="w-full">
              <thead class="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Name</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Email</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Role</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Status</th>
                  <th class="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Date</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-200">
                @for (row of tableData(); track row.id) {
                  <tr class="hover:bg-gray-50">
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-800">{{ row.name }}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{{ row.email }}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{{ row.role }}</td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <span class="px-2 py-1 rounded text-xs font-medium" [ngClass]="getStatusClass(row.status)">{{ row.status }}</span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{{ row.date }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>

      <!-- Breakpoint Indicators -->
      <div class="bg-white p-6 rounded-lg shadow-md border border-gray-200">
        <h3 class="text-lg font-semibold text-gray-800 mb-4">Breakpoint Information</h3>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          @for (bp of breakpoints(); track bp.name) {
            <div class="p-4 rounded-lg border-2 transition-all" [ngClass]="bp.name === breakpoint() ? 'border-blue-500 bg-blue-50' : 'border-gray-200'">
              <h4 class="font-semibold text-gray-800 mb-2 capitalize">{{ bp.name }}</h4>
              <p class="text-sm text-gray-600 mb-1">{{ bp.minWidth }}px - {{ bp.maxWidth ? bp.maxWidth + 'px' : '∞' }}</p>
              <p class="text-sm text-gray-600">{{ bp.columns }} column{{ bp.columns > 1 ? 's' : '' }}</p>
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }

    .card-image {
      min-height: 200px;
    }

    @media (max-width: 639px) {
      .card-image {
        min-height: 150px;
      }
    }
  `]
})
export class ResponsiveLayoutComponent implements OnInit, OnDestroy {
  private service = inject(MobileResponsiveService);

  deviceInfo = this.service.deviceInfo;
  currentBreakpoint = this.service.currentBreakpoint;

  deviceType = computed(() => {
    const info = this.deviceInfo();
    if (info.isMobile) return 'Mobile';
    if (info.isTablet) return 'Tablet';
    return 'Desktop';
  });

  screenSize = computed(() => {
    const info = this.deviceInfo();
    return `${info.screenWidth}×${info.screenHeight}`;
  });

  orientation = computed(() => {
    return this.deviceInfo().orientation === 'portrait' ? 'Portrait' : 'Landscape';
  });

  isTouchEnabled = computed(() => this.deviceInfo().touchEnabled);
  breakpoint = computed(() => this.currentBreakpoint());
  isMobile = computed(() => this.deviceInfo().isMobile);

  gridClasses = computed(() => {
    const bp = this.currentBreakpoint();
    return {
      'grid-cols-1': bp === 'mobile',
      'grid-cols-2': bp === 'tablet',
      'grid-cols-3': bp === 'desktop'
    };
  });

  cardLayoutClasses = computed(() => {
    const bp = this.currentBreakpoint();
    return bp === 'mobile' ? 'flex flex-col' : 'flex flex-row';
  });

  imageClasses = computed(() => {
    const bp = this.currentBreakpoint();
    return bp === 'mobile' ? 'w-full' : 'w-64';
  });

  breakpoints = signal(BREAKPOINTS);

  gridItems = signal([
    { id: 1, icon: '📱', title: 'Mobile First', description: 'Optimized for mobile devices' },
    { id: 2, icon: '💻', title: 'Desktop Ready', description: 'Scales beautifully to desktop' },
    { id: 3, icon: '📊', title: 'Responsive', description: 'Adapts to any screen size' },
    { id: 4, icon: '🎨', title: 'Modern UI', description: 'Clean and intuitive design' },
    { id: 5, icon: '⚡', title: 'Fast', description: 'Optimized performance' },
    { id: 6, icon: '🔒', title: 'Secure', description: 'Built with security in mind' }
  ]);

  cards = signal([
    {
      id: 1,
      icon: '🚀',
      title: 'Launch Your Project',
      description: 'Get started with our responsive framework and build amazing applications.',
      tags: ['New', 'Featured']
    },
    {
      id: 2,
      icon: '🎯',
      title: 'Achieve Your Goals',
      description: 'Track progress and reach milestones with our comprehensive tools.',
      tags: ['Popular', 'Trending']
    }
  ]);

  tableData = signal([
    { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Admin', status: 'Active', date: '2024-01-15' },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'User', status: 'Active', date: '2024-01-16' },
    { id: 3, name: 'Bob Johnson', email: 'bob@example.com', role: 'User', status: 'Inactive', date: '2024-01-14' },
    { id: 4, name: 'Alice Brown', email: 'alice@example.com', role: 'Manager', status: 'Active', date: '2024-01-17' }
  ]);

  ngOnInit() {
    // Component initialized
  }

  ngOnDestroy() {
    // Cleanup if needed
  }

  getStatusClass(status: string): string {
    return status === 'Active'
      ? 'bg-green-100 text-green-800'
      : 'bg-gray-100 text-gray-800';
  }
}