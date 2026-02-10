import { Types } from 'mongoose';
import {
  CacheConfig,
  CDNConfig,
  AssetOptimization,
  PerformanceMetric,
  LazyLoadConfig,
  ICacheConfig,
  ICDNConfig,
  IAssetOptimization,
  IPerformanceMetric,
  ILazyLoadConfig,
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
  CreateLazyLoadConfigDto,
  UpdateLazyLoadConfigDto,
  PerformanceAnalyticsDto,
  PerformanceReportDto,
  CachePurgeDto,
  CachePurgeResponseDto,
  BatchOptimizeAssetsDto,
  BatchOptimizeResponseDto
} from './dto';

/**
 * Cache Configuration Service
 */
export class CacheConfigService {
  static async create(data: CreateCacheConfigDto, userId: string): Promise<ICacheConfig> {
    const cacheConfig = new CacheConfig({
      ...data,
      createdBy: new Types.ObjectId(userId)
    });
    return await cacheConfig.save();
  }

  static async findAll(skip = 0, limit = 100): Promise<ICacheConfig[]> {
    return await CacheConfig.find()
      .populate('createdBy', 'email name')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 })
      .exec();
  }

  static async findById(id: string): Promise<ICacheConfig | null> {
    return await CacheConfig.findById(id)
      .populate('createdBy', 'email name')
      .exec();
  }

  static async findByName(name: string): Promise<ICacheConfig | null> {
    return await CacheConfig.findOne({ name }).exec();
  }

  static async update(id: string, data: UpdateCacheConfigDto): Promise<ICacheConfig | null> {
    return await CacheConfig.findByIdAndUpdate(id, data, { new: true })
      .populate('createdBy', 'email name')
      .exec();
  }

  static async delete(id: string): Promise<boolean> {
    const result = await CacheConfig.findByIdAndDelete(id).exec();
    return result !== null;
  }

  static async toggleEnabled(id: string, enabled: boolean): Promise<ICacheConfig | null> {
    return await CacheConfig.findByIdAndUpdate(id, { enabled }, { new: true }).exec();
  }

  static async purgeCache(data: CachePurgeDto): Promise<CachePurgeResponseDto> {
    // In a real implementation, this would interact with Redis/CDN APIs
    // For now, we'll simulate the purge operation
    const purgedCount = data.purgeAll ? 1000 : (data.patterns?.length || 0) * 10;
    
    return {
      success: true,
      purgedCount,
      patterns: data.patterns,
      timestamp: new Date()
    };
  }
}

/**
 * CDN Configuration Service
 */
export class CDNConfigService {
  static async create(data: CreateCDNConfigDto, userId: string): Promise<ICDNConfig> {
    const cdnConfig = new CDNConfig({
      ...data,
      createdBy: new Types.ObjectId(userId)
    });
    return await cdnConfig.save();
  }

  static async findAll(skip = 0, limit = 100): Promise<ICDNConfig[]> {
    return await CDNConfig.find()
      .populate('createdBy', 'email name')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 })
      .exec();
  }

  static async findById(id: string): Promise<ICDNConfig | null> {
    return await CDNConfig.findById(id)
      .populate('createdBy', 'email name')
      .exec();
  }

  static async findByProvider(provider: string): Promise<ICDNConfig[]> {
    return await CDNConfig.find({ provider }).exec();
  }

  static async update(id: string, data: UpdateCDNConfigDto): Promise<ICDNConfig | null> {
    return await CDNConfig.findByIdAndUpdate(id, data, { new: true })
      .populate('createdBy', 'email name')
      .exec();
  }

  static async delete(id: string): Promise<boolean> {
    const result = await CDNConfig.findByIdAndDelete(id).exec();
    return result !== null;
  }

  static async toggleEnabled(id: string, enabled: boolean): Promise<ICDNConfig | null> {
    return await CDNConfig.findByIdAndUpdate(id, { enabled }, { new: true }).exec();
  }

  static async purgeCDN(id: string, paths?: string[]): Promise<{ success: boolean; message: string }> {
    const config = await this.findById(id);
    if (!config) {
      throw new Error('CDN configuration not found');
    }

    // In a real implementation, this would call the CDN provider's API
    // For now, we'll simulate the purge
    return {
      success: true,
      message: `Purged ${paths?.length || 'all'} paths from ${config.provider} CDN`
    };
  }
}

/**
 * Asset Optimization Service
 */
export class AssetOptimizationService {
  static async create(data: CreateAssetOptimizationDto): Promise<IAssetOptimization> {
    const compressionRatio = ((data.originalSize - data.optimizedSize) / data.originalSize) * 100;
    
    const asset = new AssetOptimization({
      ...data,
      compressionRatio,
      lastOptimized: new Date()
    });
    return await asset.save();
  }

  static async findAll(skip = 0, limit = 100, assetType?: string): Promise<IAssetOptimization[]> {
    const query = assetType ? { assetType } : {};
    return await AssetOptimization.find(query)
      .skip(skip)
      .limit(limit)
      .sort({ lastOptimized: -1 })
      .exec();
  }

  static async findById(id: string): Promise<IAssetOptimization | null> {
    return await AssetOptimization.findById(id).exec();
  }

  static async findByPath(assetPath: string): Promise<IAssetOptimization | null> {
    return await AssetOptimization.findOne({ assetPath }).exec();
  }

  static async update(id: string, data: UpdateAssetOptimizationDto): Promise<IAssetOptimization | null> {
    const updateData: any = { ...data };
    
    if (data.originalSize && data.optimizedSize) {
      updateData.compressionRatio = ((data.originalSize - data.optimizedSize) / data.originalSize) * 100;
      updateData.lastOptimized = new Date();
    }
    
    return await AssetOptimization.findByIdAndUpdate(id, updateData, { new: true }).exec();
  }

  static async delete(id: string): Promise<boolean> {
    const result = await AssetOptimization.findByIdAndDelete(id).exec();
    return result !== null;
  }

  static async batchOptimize(data: BatchOptimizeAssetsDto): Promise<BatchOptimizeResponseDto> {
    const results: BatchOptimizeResponseDto['results'] = [];
    let optimized = 0;
    let failed = 0;
    let totalSizeSaved = 0;

    for (const assetPath of data.assetPaths) {
      try {
        // In a real implementation, this would perform actual optimization
        // For now, we'll simulate it
        const originalSize = Math.floor(Math.random() * 1000000) + 100000;
        const optimizedSize = Math.floor(originalSize * (Math.random() * 0.3 + 0.5));
        const sizeSaved = originalSize - optimizedSize;

        await this.create({
          assetPath,
          assetType: this.detectAssetType(assetPath),
          originalSize,
          optimizedSize,
          minified: data.minify,
          gzipped: data.gzip
        });

        results.push({
          assetPath,
          success: true,
          sizeSaved
        });

        optimized++;
        totalSizeSaved += sizeSaved;
      } catch (error) {
        results.push({
          assetPath,
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        });
        failed++;
      }
    }

    return {
      totalAssets: data.assetPaths.length,
      optimized,
      failed,
      totalSizeSaved,
      results
    };
  }

  private static detectAssetType(path: string): any {
    const ext = path.split('.').pop()?.toLowerCase();
    const typeMap: Record<string, string> = {
      'js': 'javascript',
      'css': 'css',
      'jpg': 'image',
      'jpeg': 'image',
      'png': 'image',
      'gif': 'image',
      'svg': 'image',
      'woff': 'font',
      'woff2': 'font',
      'ttf': 'font',
      'mp4': 'video',
      'webm': 'video'
    };
    return typeMap[ext || ''] || 'javascript';
  }

  static async getOptimizationStats(): Promise<{
    totalAssets: number;
    totalSizeSaved: number;
    averageCompression: number;
  }> {
    const assets = await AssetOptimization.find().exec();
    const totalAssets = assets.length;
    const totalSizeSaved = assets.reduce((sum, asset) => sum + (asset.originalSize - asset.optimizedSize), 0);
    const averageCompression = assets.reduce((sum, asset) => sum + asset.compressionRatio, 0) / totalAssets;

    return {
      totalAssets,
      totalSizeSaved,
      averageCompression: Math.round(averageCompression * 100) / 100
    };
  }
}

/**
 * Performance Metric Service
 */
export class PerformanceMetricService {
  static async create(data: CreatePerformanceMetricDto): Promise<IPerformanceMetric> {
    const metric = new PerformanceMetric({
      ...data,
      userId: data.userId ? new Types.ObjectId(data.userId) : undefined,
      timestamp: new Date()
    });
    return await metric.save();
  }

  static async findAll(
    skip = 0,
    limit = 100,
    metricType?: MetricType,
    startDate?: Date,
    endDate?: Date
  ): Promise<IPerformanceMetric[]> {
    const query: any = {};
    
    if (metricType) {
      query.metricType = metricType;
    }
    
    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) query.timestamp.$gte = startDate;
      if (endDate) query.timestamp.$lte = endDate;
    }

    return await PerformanceMetric.find(query)
      .populate('userId', 'email name')
      .skip(skip)
      .limit(limit)
      .sort({ timestamp: -1 })
      .exec();
  }

  static async findById(id: string): Promise<IPerformanceMetric | null> {
    return await PerformanceMetric.findById(id)
      .populate('userId', 'email name')
      .exec();
  }

  static async delete(id: string): Promise<boolean> {
    const result = await PerformanceMetric.findByIdAndDelete(id).exec();
    return result !== null;
  }

  static async getAnalytics(params: PerformanceAnalyticsDto): Promise<any> {
    const matchStage: any = {
      timestamp: {
        $gte: params.startDate,
        $lte: params.endDate
      }
    };

    if (params.metricType) {
      matchStage.metricType = params.metricType;
    }

    if (params.endpoint) {
      matchStage.endpoint = params.endpoint;
    }

    const aggregationMap: Record<string, any> = {
      avg: { $avg: '$value' },
      min: { $min: '$value' },
      max: { $max: '$value' },
      sum: { $sum: '$value' },
      count: { $sum: 1 }
    };

    const result = await PerformanceMetric.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$metricType',
          value: aggregationMap[params.aggregation],
          unit: { $first: '$unit' }
        }
      }
    ]);

    return result;
  }

  static async generateReport(
    startDate: Date,
    endDate: Date
  ): Promise<PerformanceReportDto> {
    const metrics = await PerformanceMetric.aggregate([
      {
        $match: {
          timestamp: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: '$metricType',
          average: { $avg: '$value' },
          min: { $min: '$value' },
          max: { $max: '$value' },
          count: { $sum: 1 },
          unit: { $first: '$unit' }
        }
      }
    ]);

    const formattedMetrics = metrics.map(m => ({
      metricType: m._id,
      average: Math.round(m.average * 100) / 100,
      min: m.min,
      max: m.max,
      count: m.count,
      unit: m.unit
    }));

    // Calculate cache hit rate
    const cacheMetrics = await PerformanceMetric.find({
      metricType: MetricType.CACHE_HIT_RATE,
      timestamp: { $gte: startDate, $lte: endDate }
    });
    const cacheHitRate = cacheMetrics.length > 0
      ? cacheMetrics.reduce((sum, m) => sum + m.value, 0) / cacheMetrics.length
      : undefined;

    return {
      period: `${startDate.toISOString()} to ${endDate.toISOString()}`,
      metrics: formattedMetrics,
      cacheHitRate: cacheHitRate ? Math.round(cacheHitRate * 100) / 100 : undefined
    };
  }

  static async deleteOldMetrics(daysToKeep: number): Promise<number> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

    const result = await PerformanceMetric.deleteMany({
      timestamp: { $lt: cutoffDate }
    });

    return result.deletedCount || 0;
  }
}

/**
 * Lazy Load Configuration Service
 */
export class LazyLoadConfigService {
  static async create(data: CreateLazyLoadConfigDto, userId: string): Promise<ILazyLoadConfig> {
    const config = new LazyLoadConfig({
      ...data,
      createdBy: new Types.ObjectId(userId)
    });
    return await config.save();
  }

  static async findAll(skip = 0, limit = 100): Promise<ILazyLoadConfig[]> {
    return await LazyLoadConfig.find()
      .populate('createdBy', 'email name')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 })
      .exec();
  }

  static async findById(id: string): Promise<ILazyLoadConfig | null> {
    return await LazyLoadConfig.findById(id)
      .populate('createdBy', 'email name')
      .exec();
  }

  static async findByName(name: string): Promise<ILazyLoadConfig | null> {
    return await LazyLoadConfig.findOne({ name }).exec();
  }

  static async update(id: string, data: UpdateLazyLoadConfigDto): Promise<ILazyLoadConfig | null> {
    return await LazyLoadConfig.findByIdAndUpdate(id, data, { new: true })
      .populate('createdBy', 'email name')
      .exec();
  }

  static async delete(id: string): Promise<boolean> {
    const result = await LazyLoadConfig.findByIdAndDelete(id).exec();
    return result !== null;
  }

  static async toggleEnabled(id: string, enabled: boolean): Promise<ILazyLoadConfig | null> {
    return await LazyLoadConfig.findByIdAndUpdate(id, { enabled }, { new: true }).exec();
  }

  static async getActiveConfigs(): Promise<ILazyLoadConfig[]> {
    return await LazyLoadConfig.find({ enabled: true }).exec();
  }
}