export interface MobileResponsive {
  id: string;
  name: string;
  deviceType: 'mobile' | 'tablet' | 'desktop';
  screenSize: string;
  orientation: 'portrait' | 'landscape';
  breakpoint: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateMobileResponsive {
  name: string;
  deviceType: 'mobile' | 'tablet' | 'desktop';
  screenSize: string;
  orientation: 'portrait' | 'landscape';
  breakpoint: number;
  isActive: boolean;
}

export interface UpdateMobileResponsive extends Partial<CreateMobileResponsive> {}

export interface DeviceInfo {
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  screenWidth: number;
  screenHeight: number;
  orientation: 'portrait' | 'landscape';
  touchEnabled: boolean;
}

export interface ResponsiveBreakpoint {
  name: string;
  minWidth: number;
  maxWidth?: number;
  columns: number;
}

export const BREAKPOINTS: ResponsiveBreakpoint[] = [
  { name: 'mobile', minWidth: 0, maxWidth: 639, columns: 1 },
  { name: 'tablet', minWidth: 640, maxWidth: 1023, columns: 2 },
  { name: 'desktop', minWidth: 1024, columns: 3 }
];