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
  purgeOnUpdate?: boolean;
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
  purgeOnUpdate?: boolean;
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
  purgeOnUpdate: boolean;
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
  cdnUrl?: string;
  lazyLoadEnabled?: boolean;
}

export interface UpdateAssetOptimizationDto {
  assetPath?: string;
  assetType?: AssetType;
  originalSize?: number;
  optimizedSize?: number;
  minified?: boolean;
  gzipped?: boolean;
  cdnUrl?: string;
  lazyLoadEnabled?: boolean;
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
  cdnUrl?: string;
  lazyLoadEnabled: boolean;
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
 * Cache Entry DTOs
 */
export interface CacheEntryResponseDto {
  id: string;
  key: string;
  strategy: CacheStrategy;
  hitCount: number;
  missCount: number;
  hitRate: number;
  lastAccessed: Date;
  size: number;
  ttl: number;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Performance Analytics DTOs
 */
export interface PerformanceAnalyticsDto {
  metricType: MetricType;
  averageValue: number;
  minValue: number;
  maxValue: number;
  p50: number;
  p95: number;
  p99: number;
  totalSamples: number;
  timeRange: {
    start: Date;
    end: Date;
  };
}

export interface CacheAnalyticsDto {
  strategy: CacheStrategy;
  totalHits: number;
  totalMisses: number;
  hitRate: number;
  totalSize: number;
  entryCount: number;
  averageTTL: number;
}

export interface AssetAnalyticsDto {
  assetType: AssetType;
  totalAssets: number;
  totalOriginalSize: number;
  totalOptimizedSize: number;
  averageCompressionRatio: number;
  totalSavings: number;
  cdnEnabled: number;
  lazyLoadEnabled: number;
}

/**
 * Query DTOs
 */
export interface PerformanceMetricQueryDto {
  metricType?: MetricType;
  endpoint?: string;
  userId?: string;
  startDate?: Date;
  endDate?: Date;
  skip?: number;
  limit?: number;
}

export interface CacheEntryQueryDto {
  strategy?: CacheStrategy;
  minHitRate?: number;
  expired?: boolean;
  skip?: number;
  limit?: number;
}

export interface AssetOptimizationQueryDto {
  assetType?: AssetType;
  minCompressionRatio?: number;
  cdnEnabled?: boolean;
  lazyLoadEnabled?: boolean;
  skip?: number;
  limit?: number;
}

/**
 * Action DTOs
 */
export interface PurgeCDNCacheDto {
  cdnConfigId: string;
  paths?: string[];
  purgeAll?: boolean;
}

export interface OptimizeAssetDto {
  assetPath: string;
  assetType: AssetType;
  minify?: boolean;
  gzip?: boolean;
  uploadToCDN?: boolean;
}

export interface CachePurgeDto {
  strategy?: CacheStrategy;
  pattern?: string;
  purgeAll?: boolean;
}

/**
 * Bulk Operation DTOs
 */
export interface BulkOptimizeAssetsDto {
  assetPaths: string[];
  minify?: boolean;
  gzip?: boolean;
  uploadToCDN?: boolean;
}

export interface BulkOptimizeResultDto {
  total: number;
  successful: number;
  failed: number;
  results: Array<{
    assetPath: string;
    success: boolean;
    error?: string;
    optimizationId?: string;
  }>;
}