import { Injectable, inject, signal } from '@angular/core';
import { ApiService } from '@core/services/api.service';
import {
  MobileResponsive,
  CreateMobileResponsive,
  UpdateMobileResponsive,
  DeviceInfo,
} from './models/mobile-responsive.model';

@Injectable({ providedIn: 'root' })
export class MobileResponsiveService {
  private api = inject(ApiService);
  private basePath = '/api/mobileresponsive';

  // Device detection signals
  deviceInfo = signal<DeviceInfo>(this.detectDevice());
  isMobileMenuOpen = signal(false);

  /**
   * Get all mobile responsive configurations
   */
  getAll() {
    return this.api.get<MobileResponsive[]>(this.basePath);
  }

  /**
   * Get mobile responsive configuration by ID
   */
  getById(id: string) {
    return this.api.get<MobileResponsive>(`${this.basePath}/${id}`);
  }

  /**
   * Create new mobile responsive configuration
   */
  create(data: CreateMobileResponsive) {
    return this.api.post<MobileResponsive>(this.basePath, data);
  }

  /**
   * Update mobile responsive configuration
   */
  update(id: string, data: UpdateMobileResponsive) {
    return this.api.put<MobileResponsive>(`${this.basePath}/${id}`, data);
  }

  /**
   * Delete mobile responsive configuration
   */
  delete(id: string) {
    return this.api.delete<void>(`${this.basePath}/${id}`);
  }

  /**
   * Detect current device information
   */
  private detectDevice(): DeviceInfo {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const userAgent = navigator.userAgent.toLowerCase();
    const touchSupported = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

    const isMobile = width < 768 || /mobile|android|iphone|ipod|blackberry|iemobile|opera mini/i.test(userAgent);
    const isTablet = width >= 768 && width < 1024 || /tablet|ipad/i.test(userAgent);
    const isDesktop = width >= 1024 && !isMobile && !isTablet;

    return {
      isMobile,
      isTablet,
      isDesktop,
      screenWidth: width,
      screenHeight: height,
      orientation: width > height ? 'landscape' : 'portrait',
      touchSupported,
    };
  }

  /**
   * Update device info on window resize
   */
  updateDeviceInfo() {
    this.deviceInfo.set(this.detectDevice());
  }

  /**
   * Toggle mobile menu
   */
  toggleMobileMenu() {
    this.isMobileMenuOpen.update(open => !open);
  }

  /**
   * Close mobile menu
   */
  closeMobileMenu() {
    this.isMobileMenuOpen.set(false);
  }

  /**
   * Open mobile menu
   */
  openMobileMenu() {
    this.isMobileMenuOpen.set(true);
  }
}