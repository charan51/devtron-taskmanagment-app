import mongoose, { Schema, Document, Types } from 'mongoose';

/**
 * Cache Strategy Types
 */
export enum CacheStrategy {
  MEMORY = 'memory',
  REDIS = 'redis',
  CDN = 'cdn',
  BROWSER = 'browser'
}

/**
 * Asset Types
 */
export enum AssetType {
  JAVASCRIPT = 'javascript',
  CSS = 'css',
  IMAGE = 'image',
  FONT = 'font',
  VIDEO = 'video'
}

/**
 * Performance Metric Types
 */
export enum MetricType {
  PAGE_LOAD = 'page_load',
  API_RESPONSE = 'api_response',
  CACHE_HIT_RATE = 'cache_hit_rate',
  CDN_PERFORMANCE = 'cdn_performance',
  ASSET_SIZE = 'asset_size'
}

/**
 * Cache Configuration Interface
 */
export interface ICacheConfig extends Document {
  name: string;
  strategy: CacheStrategy;
  ttl: number; // Time to live in seconds
  maxSize?: number; // Max cache size in MB
  enabled: boolean;
  patterns: string[]; // URL patterns to cache
  excludePatterns?: string[]; // URL patterns to exclude
  headers?: Map<string, string>;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * CDN Configuration Interface
 */
export interface ICDNConfig extends Document {
  name: string;
  provider: string; // cloudflare, cloudfront, akamai, etc.
  endpoint: string;
  apiKey?: string;
  enabled: boolean;
  regions: string[];
  assetTypes: AssetType[];
  purgeOnUpdate: boolean;
  compressionEnabled: boolean;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Asset Optimization Interface
 */
export interface IAssetOptimization extends Document {
  assetPath: string;
  assetType: AssetType;
  originalSize: number; // in bytes
  optimizedSize: number; // in bytes
  compressionRatio: number; // percentage
  minified: boolean;
  gzipped: boolean;
  cdnUrl?: string;
  lazyLoadEnabled: boolean;
  lastOptimized: Date;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Performance Metric Interface
 */
export interface IPerformanceMetric extends Document {
  metricType: MetricType;
  value: number;
  unit: string; // ms, MB, percentage, etc.
  endpoint?: string;
  userId?: Types.ObjectId;
  sessionId?: string;
  userAgent?: string;
  location?: string;
  timestamp: Date;
  metadata?: Map<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Cache Entry Interface (for tracking cache usage)
 */
export interface ICacheEntry extends Document {
  key: string;
  strategy: CacheStrategy;
  hitCount: number;
  missCount: number;
  lastAccessed: Date;
  size: number; // in bytes
  ttl: number;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Cache Configuration Schema
 */
const CacheConfigSchema = new Schema<ICacheConfig>({
  name: { type: String, required: true, unique: true },
  strategy: { type: String, enum: Object.values(CacheStrategy), required: true },
  ttl: { type: Number, required: true, min: 0 },
  maxSize: { type: Number, min: 0 },
  enabled: { type: Boolean, default: true },
  patterns: [{ type: String, required: true }],
  excludePatterns: [{ type: String }],
  headers: { type: Map, of: String },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

/**
 * CDN Configuration Schema
 */
const CDNConfigSchema = new Schema<ICDNConfig>({
  name: { type: String, required: true, unique: true },
  provider: { type: String, required: true },
  endpoint: { type: String, required: true },
  apiKey: { type: String, select: false },
  enabled: { type: Boolean, default: true },
  regions: [{ type: String, required: true }],
  assetTypes: [{ type: String, enum: Object.values(AssetType), required: true }],
  purgeOnUpdate: { type: Boolean, default: true },
  compressionEnabled: { type: Boolean, default: true },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

/**
 * Asset Optimization Schema
 */
const AssetOptimizationSchema = new Schema<IAssetOptimization>({
  assetPath: { type: String, required: true, unique: true },
  assetType: { type: String, enum: Object.values(AssetType), required: true },
  originalSize: { type: Number, required: true, min: 0 },
  optimizedSize: { type: Number, required: true, min: 0 },
  compressionRatio: { type: Number, required: true, min: 0, max: 100 },
  minified: { type: Boolean, default: false },
  gzipped: { type: Boolean, default: false },
  cdnUrl: { type: String },
  lazyLoadEnabled: { type: Boolean, default: false },
  lastOptimized: { type: Date, required: true, default: Date.now }
}, { timestamps: true });

/**
 * Performance Metric Schema
 */
const PerformanceMetricSchema = new Schema<IPerformanceMetric>({
  metricType: { type: String, enum: Object.values(MetricType), required: true },
  value: { type: Number, required: true },
  unit: { type: String, required: true },
  endpoint: { type: String },
  userId: { type: Schema.Types.ObjectId, ref: 'User' },
  sessionId: { type: String },
  userAgent: { type: String },
  location: { type: String },
  timestamp: { type: Date, required: true, default: Date.now },
  metadata: { type: Map, of: Schema.Types.Mixed }
}, { timestamps: true });

// Index for efficient querying
PerformanceMetricSchema.index({ metricType: 1, timestamp: -1 });
PerformanceMetricSchema.index({ endpoint: 1, timestamp: -1 });
PerformanceMetricSchema.index({ userId: 1, timestamp: -1 });

/**
 * Cache Entry Schema
 */
const CacheEntrySchema = new Schema<ICacheEntry>({
  key: { type: String, required: true, unique: true },
  strategy: { type: String, enum: Object.values(CacheStrategy), required: true },
  hitCount: { type: Number, default: 0, min: 0 },
  missCount: { type: Number, default: 0, min: 0 },
  lastAccessed: { type: Date, required: true, default: Date.now },
  size: { type: Number, required: true, min: 0 },
  ttl: { type: Number, required: true, min: 0 },
  expiresAt: { type: Date, required: true }
}, { timestamps: true });

// Index for cache cleanup
CacheEntrySchema.index({ expiresAt: 1 });
CacheEntrySchema.index({ strategy: 1, lastAccessed: -1 });

/**
 * Models Export
 */
export const CacheConfig = mongoose.model<ICacheConfig>('CacheConfig', CacheConfigSchema);
export const CDNConfig = mongoose.model<ICDNConfig>('CDNConfig', CDNConfigSchema);
export const AssetOptimization = mongoose.model<IAssetOptimization>('AssetOptimization', AssetOptimizationSchema);
export const PerformanceMetric = mongoose.model<IPerformanceMetric>('PerformanceMetric', PerformanceMetricSchema);
export const CacheEntry = mongoose.model<ICacheEntry>('CacheEntry', CacheEntrySchema);