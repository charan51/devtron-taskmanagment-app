import { Injectable, inject, signal } from '@angular/core';
import { ApiService } from '@core/services/api.service';
import {
  MobileResponsive,
  CreateMobileResponsive,
  UpdateMobileResponsive,
  DeviceInfo,
  BREAKPOINTS
} from './models/mobile-responsive.model';

@Injectable({ providedIn: 'root' })
export class MobileResponsiveService {
  private api = inject(ApiService);
  private basePath = '/api/mobileresponsive';

  // Device detection signals
  deviceInfo = signal<DeviceInfo>(this.detectDevice());
  currentBreakpoint = signal<string>(this.getCurrentBreakpoint());

  constructor() {
    // Listen for window resize events
    if (typeof window !== 'undefined') {
      window.addEventListener('resize', () => {
        this.deviceInfo.set(this.detectDevice());
        this.currentBreakpoint.set(this.getCurrentBreakpoint());
      });

      window.addEventListener('orientationchange', () => {
        setTimeout(() => {
          this.deviceInfo.set(this.detectDevice());
        }, 100);
      });
    }
  }

  // API Methods
  getAll() {
    return this.api.get<MobileResponsive[]>(this.basePath);
  }

  getById(id: string) {
    return this.api.get<MobileResponsive>(`${this.basePath}/${id}`);
  }

  create(data: CreateMobileResponsive) {
    return this.api.post<MobileResponsive>(this.basePath, data);
  }

  update(id: string, data: UpdateMobileResponsive) {
    return this.api.put<MobileResponsive>(`${this.basePath}/${id}`, data);
  }

  delete(id: string) {
    return this.api.delete<void>(`${this.basePath}/${id}`);
  }

  // Device Detection Methods
  private detectDevice(): DeviceInfo {
    if (typeof window === 'undefined') {
      return {
        isMobile: false,
        isTablet: false,
        isDesktop: true,
        screenWidth: 1024,
        screenHeight: 768,
        orientation: 'landscape',
        touchEnabled: false
      };
    }

    const width = window.innerWidth;
    const height = window.innerHeight;
    const isTouchEnabled = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

    return {
      isMobile: width < 640,
      isTablet: width >= 640 && width < 1024,
      isDesktop: width >= 1024,
      screenWidth: width,
      screenHeight: height,
      orientation: height > width ? 'portrait' : 'landscape',
      touchEnabled: isTouchEnabled
    };
  }

  private getCurrentBreakpoint(): string {
    if (typeof window === 'undefined') return 'desktop';
    
    const width = window.innerWidth;
    const breakpoint = BREAKPOINTS.find(bp => {
      if (bp.maxWidth) {
        return width >= bp.minWidth && width <= bp.maxWidth;
      }
      return width >= bp.minWidth;
    });

    return breakpoint?.name || 'desktop';
  }

  // Utility Methods
  isMobileDevice(): boolean {
    return this.deviceInfo().isMobile;
  }

  isTabletDevice(): boolean {
    return this.deviceInfo().isTablet;
  }

  isDesktopDevice(): boolean {
    return this.deviceInfo().isDesktop;
  }

  isTouchEnabled(): boolean {
    return this.deviceInfo().touchEnabled;
  }

  getOrientation(): 'portrait' | 'landscape' {
    return this.deviceInfo().orientation;
  }

  getScreenWidth(): number {
    return this.deviceInfo().screenWidth;
  }
}