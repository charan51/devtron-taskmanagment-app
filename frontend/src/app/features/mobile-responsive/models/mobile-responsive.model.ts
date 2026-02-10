export interface MobileResponsive {
  id: string;
  name: string;
  deviceType: 'mobile' | 'tablet' | 'desktop';
  screenSize: string;
  orientation: 'portrait' | 'landscape';
  touchEnabled: boolean;
  viewportWidth: number;
  viewportHeight: number;
  userAgent: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateMobileResponsive {
  name: string;
  deviceType: 'mobile' | 'tablet' | 'desktop';
  screenSize: string;
  orientation: 'portrait' | 'landscape';
  touchEnabled: boolean;
  viewportWidth: number;
  viewportHeight: number;
  userAgent: string;
}

export interface UpdateMobileResponsive {
  name?: string;
  deviceType?: 'mobile' | 'tablet' | 'desktop';
  screenSize?: string;
  orientation?: 'portrait' | 'landscape';
  touchEnabled?: boolean;
  viewportWidth?: number;
  viewportHeight?: number;
  userAgent?: string;
}

export interface DeviceInfo {
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  screenWidth: number;
  screenHeight: number;
  orientation: 'portrait' | 'landscape';
  touchSupported: boolean;
}

export interface ResponsiveBreakpoint {
  name: string;
  minWidth: number;
  maxWidth?: number;
  columns: number;
}

export interface ChartDataPoint {
  label: string;
  value: number;
  color?: string;
}

export interface MobileChartConfig {
  type: 'line' | 'bar' | 'pie' | 'donut';
  data: ChartDataPoint[];
  title: string;
  showLegend: boolean;
  responsive: boolean;
}