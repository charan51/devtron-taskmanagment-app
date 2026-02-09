import {
  CacheConfig,
  CDNConfig,
  AssetOptimization,
  PerformanceMetric,
  CacheEntry,
  ICacheConfig,
  ICDNConfig,
  IAssetOptimization,
  IPerformanceMetric,
  ICacheEntry,
  CacheStrategy,
  AssetType,
  MetricType
} from './model';
import {
  CreateCacheConfigDto,
  UpdateCacheConfigDto,
  CreateCDNConfigDto,
  UpdateCDNConfigDto,
  CreateAssetOptimizationDto,
  UpdateAssetOptimizationDto,
  CreatePerformanceMetricDto,
  PerformanceMetricQueryDto,
  CacheEntryQueryDto,
  AssetOptimizationQueryDto,
  PerformanceAnalyticsDto,
  CacheAnalyticsDto,
  AssetAnalyticsDto,
  PurgeCDNCacheDto,
  OptimizeAssetDto,
  CachePurgeDto,
  BulkOptimizeAssetsDto,
  BulkOptimizeResultDto
} from './dto';
import mongoose from 'mongoose';

/**
 * Performance Optimization Service
 * Handles caching strategies, CDN integration, asset optimization, and performance monitoring
 */
export class PerformanceOptimizationService {
  /**
   * Cache Configuration Methods
   */
  static async createCacheConfig(data: CreateCacheConfigDto, userId: string): Promise<ICacheConfig> {
    const cacheConfig = new CacheConfig({
      ...data,
      createdBy: userId,
      enabled: data.enabled ?? true
    });
    return await cacheConfig.save();
  }

  static async findAllCacheConfigs(skip = 0, limit = 100): Promise<ICacheConfig[]> {
    return await CacheConfig.find()
      .populate('createdBy', 'email name')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 })
      .exec();
  }

  static async findCacheConfigById(id: string): Promise<ICacheConfig | null> {
    return await CacheConfig.findById(id)
      .populate('createdBy', 'email name')
      .exec();
  }

  static async updateCacheConfig(id: string, data: UpdateCacheConfigDto): Promise<ICacheConfig | null> {
    return await CacheConfig.findByIdAndUpdate(id, data, { new: true })
      .populate('createdBy', 'email name')
      .exec();
  }

  static async deleteCacheConfig(id: string): Promise<boolean> {
    const result = await CacheConfig.findByIdAndDelete(id).exec();
    return result !== null;
  }

  static async findCacheConfigByStrategy(strategy: CacheStrategy): Promise<ICacheConfig[]> {
    return await CacheConfig.find({ strategy, enabled: true })
      .populate('createdBy', 'email name')
      .exec();
  }

  /**
   * CDN Configuration Methods
   */
  static async createCDNConfig(data: CreateCDNConfigDto, userId: string): Promise<ICDNConfig> {
    const cdnConfig = new CDNConfig({
      ...data,
      createdBy: userId,
      enabled: data.enabled ?? true,
      purgeOnUpdate: data.purgeOnUpdate ?? true,
      compressionEnabled: data.compressionEnabled ?? true
    });
    return await cdnConfig.save();
  }

  static async findAllCDNConfigs(skip = 0, limit = 100): Promise<ICDNConfig[]> {
    return await CDNConfig.find()
      .populate('createdBy', 'email name')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 })
      .exec();
  }

  static async findCDNConfigById(id: string): Promise<ICDNConfig | null> {
    return await CDNConfig.findById(id)
      .populate('createdBy', 'email name')
      .exec();
  }

  static async updateCDNConfig(id: string, data: UpdateCDNConfigDto): Promise<ICDNConfig | null> {
    return await CDNConfig.findByIdAndUpdate(id, data, { new: true })
      .populate('createdBy', 'email name')
      .exec();
  }

  static async deleteCDNConfig(id: string): Promise<boolean> {
    const result = await CDNConfig.findByIdAndDelete(id).exec();
    return result !== null;
  }

  static async purgeCDNCache(data: PurgeCDNCacheDto): Promise<{ success: boolean; message: string }> {
    const cdnConfig = await this.findCDNConfigById(data.cdnConfigId);
    if (!cdnConfig) {
      throw new Error('CDN configuration not found');
    }

    if (!cdnConfig.enabled) {
      throw new Error('CDN configuration is disabled');
    }

    // In a real implementation, this would call the CDN provider's API
    // For now, we'll simulate the purge operation
    const purgeCount = data.purgeAll ? 'all' : (data.paths?.length || 0);
    
    return {
      success: true,
      message: `Successfully purged ${purgeCount} cache entries from ${cdnConfig.provider}`
    };
  }

  /**
   * Asset Optimization Methods
   */
  static async createAssetOptimization(data: CreateAssetOptimizationDto): Promise<IAssetOptimization> {
    const compressionRatio = ((data.originalSize - data.optimizedSize) / data.originalSize) * 100;
    
    const assetOptimization = new AssetOptimization({
      ...data,
      compressionRatio,
      minified: data.minified ?? false,
      gzipped: data.gzipped ?? false,
      lazyLoadEnabled: data.lazyLoadEnabled ?? false,
      lastOptimized: new Date()
    });
    
    return await assetOptimization.save();
  }

  static async findAllAssetOptimizations(query: AssetOptimizationQueryDto): Promise<IAssetOptimization[]> {
    const filter: any = {};
    
    if (query.assetType) {
      filter.assetType = query.assetType;
    }
    
    if (query.minCompressionRatio !== undefined) {
      filter.compressionRatio = { $gte: query.minCompressionRatio };
    }
    
    if (query.cdnEnabled !== undefined) {
      filter.cdnUrl = query.cdnEnabled ? { $exists: true, $ne: null } : { $exists: false };
    }
    
    if (query.lazyLoadEnabled !== undefined) {
      filter.lazyLoadEnabled = query.lazyLoadEnabled;
    }

    return await AssetOptimization.find(filter)
      .skip(query.skip || 0)
      .limit(query.limit || 100)
      .sort({ lastOptimized: -1 })
      .exec();
  }

  static async findAssetOptimizationById(id: string): Promise<IAssetOptimization | null> {
    return await AssetOptimization.findById(id).exec();
  }

  static async findAssetOptimizationByPath(assetPath: string): Promise<IAssetOptimization | null> {
    return await AssetOptimization.findOne({ assetPath }).exec();
  }

  static async updateAssetOptimization(id: string, data: UpdateAssetOptimizationDto): Promise<IAssetOptimization | null> {
    const updateData: any = { ...data };
    
    if (data.originalSize !== undefined && data.optimizedSize !== undefined) {
      updateData.compressionRatio = ((data.originalSize - data.optimizedSize) / data.originalSize) * 100;
    }
    
    updateData.lastOptimized = new Date();
    
    return await AssetOptimization.findByIdAndUpdate(id, updateData, { new: true }).exec();
  }

  static async deleteAssetOptimization(id: string): Promise<boolean> {
    const result = await AssetOptimization.findByIdAndDelete(id).exec();
    return result !== null;
  }

  static async optimizeAsset(data: OptimizeAssetDto): Promise<IAssetOptimization> {
    // In a real implementation, this would perform actual asset optimization
    // For now, we'll simulate the optimization
    const originalSize = 1000000; // 1MB simulated
    const optimizedSize = Math.floor(originalSize * 0.6); // 40% reduction simulated

    const existingOptimization = await this.findAssetOptimizationByPath(data.assetPath);
    
    if (existingOptimization) {
      return await this.updateAssetOptimization(existingOptimization.id, {
        originalSize,
        optimizedSize,
        minified: data.minify ?? existingOptimization.minified,
        gzipped: data.gzip ?? existingOptimization.gzipped,
        cdnUrl: data.uploadToCDN ? `https://cdn.example.com/${data.assetPath}` : existingOptimization.cdnUrl
      }) as IAssetOptimization;
    }

    return await this.createAssetOptimization({
      assetPath: data.assetPath,
      assetType: data.assetType,
      originalSize,
      optimizedSize,
      minified: data.minify ?? false,
      gzipped: data.gzip ?? false,
      cdnUrl: data.uploadToCDN ? `https://cdn.example.com/${data.assetPath}` : undefined
    });
  }

  static async bulkOptimizeAssets(data: BulkOptimizeAssetsDto): Promise<BulkOptimizeResultDto> {
    const results: BulkOptimizeResultDto = {
      total: data.assetPaths.length,
      successful: 0,
      failed: 0,
      results: []
    };

    for (const assetPath of data.assetPaths) {
      try {
        // Determine asset type from path extension
        const extension = assetPath.split('.').pop()?.toLowerCase();
        let assetType: AssetType;
        
        switch (extension) {
          case 'js':
            assetType = AssetType.JAVASCRIPT;
            break;
          case 'css':
            assetType = AssetType.CSS;
            break;
          case 'jpg':
          case 'jpeg':
          case 'png':
          case 'gif':
          case 'webp':
            assetType = AssetType.IMAGE;
            break;
          case 'woff':
          case 'woff2':
          case 'ttf':
          case 'otf':
            assetType = AssetType.FONT;
            break;
          case 'mp4':
          case 'webm':
            assetType = AssetType.VIDEO;
            break;
          default:
            assetType = AssetType.JAVASCRIPT;
        }

        const optimization = await this.optimizeAsset({
          assetPath,
          assetType,
          minify: data.minify,
          gzip: data.gzip,
          uploadToCDN: data.uploadToCDN
        });

        results.successful++;
        results.results.push({
          assetPath,
          success: true,
          optimizationId: optimization.id
        });
      } catch (error: any) {
        results.failed++;
        results.results.push({
          assetPath,
          success: false,
          error: error.message
        });
      }
    }

    return results;
  }

  /**
   * Performance Metric Methods
   */
  static async createPerformanceMetric(data: CreatePerformanceMetricDto): Promise<IPerformanceMetric> {
    const metric = new PerformanceMetric({
      ...data,
      timestamp: new Date()
    });
    return await metric.save();
  }

  static async findAllPerformanceMetrics(query: PerformanceMetricQueryDto): Promise<IPerformanceMetric[]> {
    const filter: any = {};
    
    if (query.metricType) {
      filter.metricType = query.metricType;
    }
    
    if (query.endpoint) {
      filter.endpoint = query.endpoint;
    }
    
    if (query.userId) {
      filter.userId = query.userId;
    }
    
    if (query.startDate || query.endDate) {
      filter.timestamp = {};
      if (query.startDate) {
        filter.timestamp.$gte = query.startDate;
      }
      if (query.endDate) {
        filter.timestamp.$lte = query.endDate;
      }
    }

    return await PerformanceMetric.find(filter)
      .populate('userId', 'email name')
      .skip(query.skip || 0)
      .limit(query.limit || 100)
      .sort({ timestamp: -1 })
      .exec();
  }

  static async findPerformanceMetricById(id: string): Promise<IPerformanceMetric | null> {
    return await PerformanceMetric.findById(id)
      .populate('userId', 'email name')
      .exec();
  }

  static async deletePerformanceMetric(id: string): Promise<boolean> {
    const result = await PerformanceMetric.findByIdAndDelete(id).exec();
    return result !== null;
  }

  static async getPerformanceAnalytics(query: PerformanceMetricQueryDto): Promise<PerformanceAnalyticsDto[]> {
    const filter: any = {};
    
    if (query.metricType) {
      filter.metricType = query.metricType;
    }
    
    if (query.endpoint) {
      filter.endpoint = query.endpoint;
    }
    
    if (query.startDate || query.endDate) {
      filter.timestamp = {};
      if (query.startDate) {
        filter.timestamp.$gte = query.startDate;
      }
      if (query.endDate) {
        filter.timestamp.$lte = query.endDate;
      }
    }

    const metrics = await PerformanceMetric.find(filter).exec();
    
    // Group by metric type
    const groupedMetrics = metrics.reduce((acc, metric) => {
      if (!acc[metric.metricType]) {
        acc[metric.metricType] = [];
      }
      acc[metric.metricType].push(metric.value);
      return acc;
    }, {} as Record<string, number[]>);

    // Calculate analytics for each metric type
    const analytics: PerformanceAnalyticsDto[] = [];
    
    for (const [metricType, values] of Object.entries(groupedMetrics)) {
      const sortedValues = values.sort((a, b) => a - b);
      const sum = sortedValues.reduce((a, b) => a + b, 0);
      
      analytics.push({
        metricType: metricType as MetricType,
        averageValue: sum / sortedValues.length,
        minValue: sortedValues[0],
        maxValue: sortedValues[sortedValues.length - 1],
        p50: sortedValues[Math.floor(sortedValues.length * 0.5)],
        p95: sortedValues[Math.floor(sortedValues.length * 0.95)],
        p99: sortedValues[Math.floor(sortedValues.length * 0.99)],
        totalSamples: sortedValues.length,
        timeRange: {
          start: query.startDate || new Date(0),
          end: query.endDate || new Date()
        }
      });
    }

    return analytics;
  }

  /**
   * Cache Entry Methods
   */
  static async recordCacheHit(key: string, strategy: CacheStrategy): Promise<void> {
    await CacheEntry.findOneAndUpdate(
      { key, strategy },
      {
        $inc: { hitCount: 1 },
        $set: { lastAccessed: new Date() }
      },
      { upsert: false }
    ).exec();
  }

  static async recordCacheMiss(key: string, strategy: CacheStrategy): Promise<void> {
    await CacheEntry.findOneAndUpdate(
      { key, strategy },
      {
        $inc: { missCount: 1 },
        $set: { lastAccessed: new Date() }
      },
      { upsert: false }
    ).exec();
  }

  static async createCacheEntry(
    key: string,
    strategy: CacheStrategy,
    size: number,
    ttl: number
  ): Promise<ICacheEntry> {
    const expiresAt = new Date(Date.now() + ttl * 1000);
    
    const cacheEntry = new CacheEntry({
      key,
      strategy,
      size,
      ttl,
      expiresAt,
      lastAccessed: new Date()
    });
    
    return await cacheEntry.save();
  }

  static async findAllCacheEntries(query: CacheEntryQueryDto): Promise<ICacheEntry[]> {
    const filter: any = {};
    
    if (query.strategy) {
      filter.strategy = query.strategy;
    }
    
    if (query.expired !== undefined) {
      filter.expiresAt = query.expired 
        ? { $lt: new Date() }
        : { $gte: new Date() };
    }

    let entries = await CacheEntry.find(filter)
      .skip(query.skip || 0)
      .limit(query.limit || 100)
      .sort({ lastAccessed: -1 })
      .exec();

    if (query.minHitRate !== undefined) {
      entries = entries.filter(entry => {
        const total = entry.hitCount + entry.missCount;
        const hitRate = total > 0 ? (entry.hitCount / total) * 100 : 0;
        return hitRate >= query.minHitRate!;
      });
    }

    return entries;
  }

  static async deleteCacheEntry(id: string): Promise<boolean> {
    const result = await CacheEntry.findByIdAndDelete(id).exec();
    return result !== null;
  }

  static async purgeCache(data: CachePurgeDto): Promise<{ success: boolean; deletedCount: number }> {
    const filter: any = {};
    
    if (data.strategy) {
      filter.strategy = data.strategy;
    }
    
    if (data.pattern && !data.purgeAll) {
      filter.key = { $regex: data.pattern, $options: 'i' };
    }

    const result = await CacheEntry.deleteMany(filter).exec();
    
    return {
      success: true,
      deletedCount: result.deletedCount || 0
    };
  }

  static async cleanupExpiredCache(): Promise<number> {
    const result = await CacheEntry.deleteMany({
      expiresAt: { $lt: new Date() }
    }).exec();
    
    return result.deletedCount || 0;
  }

  static async getCacheAnalytics(): Promise<CacheAnalyticsDto[]> {
    const entries = await CacheEntry.find().exec();
    
    // Group by strategy
    const groupedEntries = entries.reduce((acc, entry) => {
      if (!acc[entry.strategy]) {
        acc[entry.strategy] = [];
      }
      acc[entry.strategy].push(entry);
      return acc;
    }, {} as Record<string, ICacheEntry[]>);

    const analytics: CacheAnalyticsDto[] = [];
    
    for (const [strategy, strategyEntries] of Object.entries(groupedEntries)) {
      const totalHits = strategyEntries.reduce((sum, e) => sum + e.hitCount, 0);
      const totalMisses = strategyEntries.reduce((sum, e) => sum + e.missCount, 0);
      const totalSize = strategyEntries.reduce((sum, e) => sum + e.size, 0);
      const totalTTL = strategyEntries.reduce((sum, e) => sum + e.ttl, 0);
      
      analytics.push({
        strategy: strategy as CacheStrategy,
        totalHits,
        totalMisses,
        hitRate: totalHits + totalMisses > 0 ? (totalHits / (totalHits + totalMisses)) * 100 : 0,
        totalSize,
        entryCount: strategyEntries.length,
        averageTTL: strategyEntries.length > 0 ? totalTTL / strategyEntries.length : 0
      });
    }

    return analytics;
  }

  static async getAssetAnalytics(): Promise<AssetAnalyticsDto[]> {
    const assets = await AssetOptimization.find().exec();
    
    // Group by asset type
    const groupedAssets = assets.reduce((acc, asset) => {
      if (!acc[asset.assetType]) {
        acc[asset.assetType] = [];
      }
      acc[asset.assetType].push(asset);
      return acc;
    }, {} as Record<string, IAssetOptimization[]>);

    const analytics: AssetAnalyticsDto[] = [];
    
    for (const [assetType, typeAssets] of Object.entries(groupedAssets)) {
      const totalOriginalSize = typeAssets.reduce((sum, a) => sum + a.originalSize, 0);
      const totalOptimizedSize = typeAssets.reduce((sum, a) => sum + a.optimizedSize, 0);
      const totalCompressionRatio = typeAssets.reduce((sum, a) => sum + a.compressionRatio, 0);
      const cdnEnabled = typeAssets.filter(a => a.cdnUrl).length;
      const lazyLoadEnabled = typeAssets.filter(a => a.lazyLoadEnabled).length;
      
      analytics.push({
        assetType: assetType as AssetType,
        totalAssets: typeAssets.length,
        totalOriginalSize,
        totalOptimizedSize,
        averageCompressionRatio: typeAssets.length > 0 ? totalCompressionRatio / typeAssets.length : 0,
        totalSavings: totalOriginalSize - totalOptimizedSize,
        cdnEnabled,
        lazyLoadEnabled
      });
    }

    return analytics;
  }
}