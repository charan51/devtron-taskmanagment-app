import { Request, Response, NextFunction } from 'express';
import { PerformanceOptimizationService } from './service';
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
  PurgeCDNCacheDto,
  OptimizeAssetDto,
  CachePurgeDto,
  BulkOptimizeAssetsDto
} from './dto';

/**
 * Cache Configuration Controllers
 */
export async function createCacheConfig(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const data: CreateCacheConfigDto = req.body;
    const cacheConfig = await PerformanceOptimizationService.createCacheConfig(data, userId);
    res.status(201).json(cacheConfig);
  } catch (error) {
    next(error);
  }
}

export async function getAllCacheConfigs(req: Request, res: Response, next: NextFunction) {
  try {
    const skip = parseInt(req.query.skip as string) || 0;
    const limit = parseInt(req.query.limit as string) || 100;
    
    const cacheConfigs = await PerformanceOptimizationService.findAllCacheConfigs(skip, limit);
    res.json(cacheConfigs);
  } catch (error) {
    next(error);
  }
}

export async function getCacheConfigById(req: Request, res: Response, next: NextFunction) {
  try {
    const cacheConfig = await PerformanceOptimizationService.findCacheConfigById(req.params.id);
    if (!cacheConfig) {
      return res.status(404).json({ message: 'Cache configuration not found' });
    }
    res.json(cacheConfig);
  } catch (error) {
    next(error);
  }
}

export async function updateCacheConfig(req: Request, res: Response, next: NextFunction) {
  try {
    const data: UpdateCacheConfigDto = req.body;
    const cacheConfig = await PerformanceOptimizationService.updateCacheConfig(req.params.id, data);
    if (!cacheConfig) {
      return res.status(404).json({ message: 'Cache configuration not found' });
    }
    res.json(cacheConfig);
  } catch (error) {
    next(error);
  }
}

export async function deleteCacheConfig(req: Request, res: Response, next: NextFunction) {
  try {
    const deleted = await PerformanceOptimizationService.deleteCacheConfig(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Cache configuration not found' });
    }
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

/**
 * CDN Configuration Controllers
 */
export async function createCDNConfig(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const data: CreateCDNConfigDto = req.body;
    const cdnConfig = await PerformanceOptimizationService.createCDNConfig(data, userId);
    res.status(201).json(cdnConfig);
  } catch (error) {
    next(error);
  }
}

export async function getAllCDNConfigs(req: Request, res: Response, next: NextFunction) {
  try {
    const skip = parseInt(req.query.skip as string) || 0;
    const limit = parseInt(req.query.limit as string) || 100;
    
    const cdnConfigs = await PerformanceOptimizationService.findAllCDNConfigs(skip, limit);
    res.json(cdnConfigs);
  } catch (error) {
    next(error);
  }
}

export async function getCDNConfigById(req: Request, res: Response, next: NextFunction) {
  try {
    const cdnConfig = await PerformanceOptimizationService.findCDNConfigById(req.params.id);
    if (!cdnConfig) {
      return res.status(404).json({ message: 'CDN configuration not found' });
    }
    res.json(cdnConfig);
  } catch (error) {
    next(error);
  }
}

export async function updateCDNConfig(req: Request, res: Response, next: NextFunction) {
  try {
    const data: UpdateCDNConfigDto = req.body;
    const cdnConfig = await PerformanceOptimizationService.updateCDNConfig(req.params.id, data);
    if (!cdnConfig) {
      return res.status(404).json({ message: 'CDN configuration not found' });
    }
    res.json(cdnConfig);
  } catch (error) {
    next(error);
  }
}

export async function deleteCDNConfig(req: Request, res: Response, next: NextFunction) {
  try {
    const deleted = await PerformanceOptimizationService.deleteCDNConfig(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'CDN configuration not found' });
    }
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function purgeCDNCache(req: Request, res: Response, next: NextFunction) {
  try {
    const data: PurgeCDNCacheDto = req.body;
    const result = await PerformanceOptimizationService.purgeCDNCache(data);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

/**
 * Asset Optimization Controllers
 */
export async function createAssetOptimization(req: Request, res: Response, next: NextFunction) {
  try {
    const data: CreateAssetOptimizationDto = req.body;
    const assetOptimization = await PerformanceOptimizationService.createAssetOptimization(data);
    res.status(201).json(assetOptimization);
  } catch (error) {
    next(error);
  }
}

export async function getAllAssetOptimizations(req: Request, res: Response, next: NextFunction) {
  try {
    const query: AssetOptimizationQueryDto = {
      assetType: req.query.assetType as any,
      minCompressionRatio: req.query.minCompressionRatio ? parseFloat(req.query.minCompressionRatio as string) : undefined,
      cdnEnabled: req.query.cdnEnabled === 'true' ? true : req.query.cdnEnabled === 'false' ? false : undefined,
      lazyLoadEnabled: req.query.lazyLoadEnabled === 'true' ? true : req.query.lazyLoadEnabled === 'false' ? false : undefined,
      skip: parseInt(req.query.skip as string) || 0,
      limit: parseInt(req.query.limit as string) || 100
    };
    
    const assetOptimizations = await PerformanceOptimizationService.findAllAssetOptimizations(query);
    res.json(assetOptimizations);
  } catch (error) {
    next(error);
  }
}

export async function getAssetOptimizationById(req: Request, res: Response, next: NextFunction) {
  try {
    const assetOptimization = await PerformanceOptimizationService.findAssetOptimizationById(req.params.id);
    if (!assetOptimization) {
      return res.status(404).json({ message: 'Asset optimization not found' });
    }
    res.json(assetOptimization);
  } catch (error) {
    next(error);
  }
}

export async function updateAssetOptimization(req: Request, res: Response, next: NextFunction) {
  try {
    const data: UpdateAssetOptimizationDto = req.body;
    const assetOptimization = await PerformanceOptimizationService.updateAssetOptimization(req.params.id, data);
    if (!assetOptimization) {
      return res.status(404).json({ message: 'Asset optimization not found' });
    }
    res.json(assetOptimization);
  } catch (error) {
    next(error);
  }
}

export async function deleteAssetOptimization(req: Request, res: Response, next: NextFunction) {
  try {
    const deleted = await PerformanceOptimizationService.deleteAssetOptimization(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Asset optimization not found' });
    }
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function optimizeAsset(req: Request, res: Response, next: NextFunction) {
  try {
    const data: OptimizeAssetDto = req.body;
    const assetOptimization = await PerformanceOptimizationService.optimizeAsset(data);
    res.json(assetOptimization);
  } catch (error) {
    next(error);
  }
}

export async function bulkOptimizeAssets(req: Request, res: Response, next: NextFunction) {
  try {
    const data: BulkOptimizeAssetsDto = req.body;
    const result = await PerformanceOptimizationService.bulkOptimizeAssets(data);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

/**
 * Performance Metric Controllers
 */
export async function createPerformanceMetric(req: Request, res: Response, next: NextFunction) {
  try {
    const data: CreatePerformanceMetricDto = req.body;
    const metric = await PerformanceOptimizationService.createPerformanceMetric(data);
    res.status(201).json(metric);
  } catch (error) {
    next(error);
  }
}

export async function getAllPerformanceMetrics(req: Request, res: Response, next: NextFunction) {
  try {
    const query: PerformanceMetricQueryDto = {
      metricType: req.query.metricType as any,
      endpoint: req.query.endpoint as string,
      userId: req.query.userId as string,
      startDate: req.query.startDate ? new Date(req.query.startDate as string) : undefined,
      endDate: req.query.endDate ? new Date(req.query.endDate as string) : undefined,
      skip: parseInt(req.query.skip as string) || 0,
      limit: parseInt(req.query.limit as string) || 100
    };
    
    const metrics = await PerformanceOptimizationService.findAllPerformanceMetrics(query);
    res.json(metrics);
  } catch (error) {
    next(error);
  }
}

export async function getPerformanceMetricById(req: Request, res: Response, next: NextFunction) {
  try {
    const metric = await PerformanceOptimizationService.findPerformanceMetricById(req.params.id);
    if (!metric) {
      return res.status(404).json({ message: 'Performance metric not found' });
    }
    res.json(metric);
  } catch (error) {
    next(error);
  }
}

export async function deletePerformanceMetric(req: Request, res: Response, next: NextFunction) {
  try {
    const deleted = await PerformanceOptimizationService.deletePerformanceMetric(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Performance metric not found' });
    }
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function getPerformanceAnalytics(req: Request, res: Response, next: NextFunction) {
  try {
    const query: PerformanceMetricQueryDto = {
      metricType: req.query.metricType as any,
      endpoint: req.query.endpoint as string,
      startDate: req.query.startDate ? new Date(req.query.startDate as string) : undefined,
      endDate: req.query.endDate ? new Date(req.query.endDate as string) : undefined
    };
    
    const analytics = await PerformanceOptimizationService.getPerformanceAnalytics(query);
    res.json(analytics);
  } catch (error) {
    next(error);
  }
}

/**
 * Cache Entry Controllers
 */
export async function getAllCacheEntries(req: Request, res: Response, next: NextFunction) {
  try {
    const query: CacheEntryQueryDto = {
      strategy: req.query.strategy as any,
      minHitRate: req.query.minHitRate ? parseFloat(req.query.minHitRate as string) : undefined,
      expired: req.query.expired === 'true' ? true : req.query.expired === 'false' ? false : undefined,
      skip: parseInt(req.query.skip as string) || 0,
      limit: parseInt(req.query.limit as string) || 100
    };
    
    const entries = await PerformanceOptimizationService.findAllCacheEntries(query);
    res.json(entries);
  } catch (error) {
    next(error);
  }
}

export async function deleteCacheEntry(req: Request, res: Response, next: NextFunction) {
  try {
    const deleted = await PerformanceOptimizationService.deleteCacheEntry(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Cache entry not found' });
    }
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function purgeCache(req: Request, res: Response, next: NextFunction) {
  try {
    const data: CachePurgeDto = req.body;
    const result = await PerformanceOptimizationService.purgeCache(data);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function cleanupExpiredCache(req: Request, res: Response, next: NextFunction) {
  try {
    const deletedCount = await PerformanceOptimizationService.cleanupExpiredCache();
    res.json({ success: true, deletedCount });
  } catch (error) {
    next(error);
  }
}

/**
 * Analytics Controllers
 */
export async function getCacheAnalytics(req: Request, res: Response, next: NextFunction) {
  try {
    const analytics = await PerformanceOptimizationService.getCacheAnalytics();
    res.json(analytics);
  } catch (error) {
    next(error);
  }
}

export async function getAssetAnalytics(req: Request, res: Response, next: NextFunction) {
  try {
    const analytics = await PerformanceOptimizationService.getAssetAnalytics();
    res.json(analytics);
  } catch (error) {
    next(error);
  }
}