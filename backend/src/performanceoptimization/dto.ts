import { CacheStrategy, AssetType, MetricType } from './model';

/**
 * Cache Configuration DTOs
 */
export interface CreateCacheConfigDto {
  name: string;
  strategy: CacheStrategy;
  ttl: number;
  maxSize?: number;
  enabled?: boolean;
  patterns: string[];
  excludePatterns?: string[];
  headers?: Record<string, string>;
}

export interface UpdateCacheConfigDto {
  name?: string;
  strategy?: CacheStrategy;
  ttl?: number;
  maxSize?: number;
  enabled?: boolean;
  patterns?: string[];
  excludePatterns?: string[];
  headers?: Record<string, string>;
}

export interface CacheConfigResponseDto {
  id: string;
  name: string;
  strategy: CacheStrategy;
  ttl: number;
  maxSize?: number;
  enabled: boolean;
  patterns: string[];
  excludePatterns?: string[];
  headers?: Record<string, string>;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * CDN Configuration DTOs
 */
export interface CreateCDNConfigDto {
  name: string;
  provider: string;
  endpoint: string;
  apiKey?: string;
  enabled?: boolean;
  regions: string[];
  assetTypes: AssetType[];
  purgeOnDeploy?: boolean;
  compressionEnabled?: boolean;
}

export interface UpdateCDNConfigDto {
  name?: string;
  provider?: string;
  endpoint?: string;
  apiKey?: string;
  enabled?: boolean;
  regions?: string[];
  assetTypes?: AssetType[];
  purgeOnDeploy?: boolean;
  compressionEnabled?: boolean;
}

export interface CDNConfigResponseDto {
  id: string;
  name: string;
  provider: string;
  endpoint: string;
  enabled: boolean;
  regions: string[];
  assetTypes: AssetType[];
  purgeOnDeploy: boolean;
  compressionEnabled: boolean;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Asset Optimization DTOs
 */
export interface CreateAssetOptimizationDto {
  assetPath: string;
  assetType: AssetType;
  originalSize: number;
  optimizedSize: number;
  minified?: boolean;
  gzipped?: boolean;
  lazyLoadEnabled?: boolean;
  cdnUrl?: string;
}

export interface UpdateAssetOptimizationDto {
  assetPath?: string;
  assetType?: AssetType;
  originalSize?: number;
  optimizedSize?: number;
  minified?: boolean;
  gzipped?: boolean;
  lazyLoadEnabled?: boolean;
  cdnUrl?: string;
}

export interface AssetOptimizationResponseDto {
  id: string;
  assetPath: string;
  assetType: AssetType;
  originalSize: number;
  optimizedSize: number;
  compressionRatio: number;
  minified: boolean;
  gzipped: boolean;
  lazyLoadEnabled: boolean;
  cdnUrl?: string;
  lastOptimized: Date;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Performance Metric DTOs
 */
export interface CreatePerformanceMetricDto {
  metricType: MetricType;
  value: number;
  unit: string;
  endpoint?: string;
  userId?: string;
  sessionId?: string;
  userAgent?: string;
  location?: string;
  metadata?: Record<string, any>;
}

export interface PerformanceMetricResponseDto {
  id: string;
  metricType: MetricType;
  value: number;
  unit: string;
  endpoint?: string;
  userId?: string;
  sessionId?: string;
  userAgent?: string;
  location?: string;
  timestamp: Date;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Lazy Load Configuration DTOs
 */
export interface CreateLazyLoadConfigDto {
  name: string;
  enabled?: boolean;
  threshold?: number;
  assetTypes: AssetType[];
  selectors: string[];
  placeholder?: string;
  fadeIn?: boolean;
}

export interface UpdateLazyLoadConfigDto {
  name?: string;
  enabled?: boolean;
  threshold?: number;
  assetTypes?: AssetType[];
  selectors?: string[];
  placeholder?: string;
  fadeIn?: boolean;
}

export interface LazyLoadConfigResponseDto {
  id: string;
  name: string;
  enabled: boolean;
  threshold: number;
  assetTypes: AssetType[];
  selectors: string[];
  placeholder?: string;
  fadeIn: boolean;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Analytics and Reporting DTOs
 */
export interface PerformanceAnalyticsDto {
  startDate: Date;
  endDate: Date;
  metricType?: MetricType;
  endpoint?: string;
  aggregation: 'avg' | 'min' | 'max' | 'sum' | 'count';
}

export interface PerformanceReportDto {
  period: string;
  metrics: {
    metricType: MetricType;
    average: number;
    min: number;
    max: number;
    count: number;
    unit: string;
  }[];
  cacheHitRate?: number;
  totalAssetsSaved?: number;
  cdnPerformance?: {
    region: string;
    avgLatency: number;
  }[];
}

/**
 * Cache Purge DTOs
 */
export interface CachePurgeDto {
  patterns?: string[];
  purgeAll?: boolean;
}

export interface CachePurgeResponseDto {
  success: boolean;
  purgedCount: number;
  patterns?: string[];
  timestamp: Date;
}

/**
 * Asset Optimization Batch DTOs
 */
export interface BatchOptimizeAssetsDto {
  assetPaths: string[];
  minify?: boolean;
  gzip?: boolean;
  uploadToCDN?: boolean;
}

export interface BatchOptimizeResponseDto {
  totalAssets: number;
  optimized: number;
  failed: number;
  totalSizeSaved: number;
  results: {
    assetPath: string;
    success: boolean;
    error?: string;
    sizeSaved?: number;
  }[];
}