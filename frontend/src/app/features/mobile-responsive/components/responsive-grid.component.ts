import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface GridItem {
  id: string;
  title: string;
  subtitle?: string;
  image?: string;
  badge?: string;
  badgeColor?: string;
  data?: any;
}

@Component({
  selector: 'app-responsive-grid',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      class="grid gap-4"
      [class.grid-cols-1]="columns() === 1"
      [class.grid-cols-2]="columns() === 2"
      [class.sm:grid-cols-2]="columns() === 2"
      [class.md:grid-cols-3]="columns() === 3"
      [class.lg:grid-cols-4]="columns() === 4"
      [class.xl:grid-cols-6]="columns() === 6"
    >
      <div
        *ngFor="let item of items()"
        class="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow cursor-pointer active:scale-95 transform transition-transform"
      >
        <!-- Image -->
        <div
          *ngIf="item.image"
          class="relative h-40 bg-gray-200 overflow-hidden"
        >
          <img
            [src]="item.image"
            [alt]="item.title"
            class="w-full h-full object-cover"
          />
          <div
            *ngIf="item.badge"
            class="absolute top-2 right-2 px-2 py-1 rounded-full text-xs font-semibold text-white"
            [class.bg-blue-500]="item.badgeColor === 'blue'"
            [class.bg-green-500]="item.badgeColor === 'green'"
            [class.bg-red-500]="item.badgeColor === 'red'"
            [class.bg-yellow-500]="item.badgeColor === 'yellow'"
            [class.bg-gray-500]="!item.badgeColor"
          >
            {{ item.badge }}
          </div>
        </div>

        <!-- Content -->
        <div class="p-4">
          <h3 class="font-semibold text-gray-800 text-base mb-1 line-clamp-2">
            {{ item.title }}
          </h3>
          <p
            *ngIf="item.subtitle"
            class="text-sm text-gray-600 line-clamp-2"
          >
            {{ item.subtitle }}
          </p>
        </div>

        <!-- Footer -->
        <div *ngIf="showFooter()" class="px-4 pb-4 pt-2 border-t border-gray-100">
          <div class="flex items-center justify-between text-xs text-gray-500">
            <span>View Details</span>
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div
      *ngIf="items().length === 0"
      class="col-span-full flex flex-col items-center justify-center py-12 text-gray-500"
    >
      <svg class="w-16 h-16 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
      </svg>
      <p class="text-lg font-medium">No items to display</p>
      <p class="text-sm">Items will appear here when available</p>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }

    .line-clamp-2 {
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
  `]
})
export class ResponsiveGridComponent {
  items = input<GridItem[]>([]);
  columns = input<number>(2);
  showFooter = input<boolean>(true);
}