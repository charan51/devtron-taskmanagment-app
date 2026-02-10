import { Request, Response, NextFunction } from 'express';
import {
  CacheConfigService,
  CDNConfigService,
  AssetOptimizationService,
  PerformanceMetricService,
  LazyLoadConfigService
} from './service';
import { MetricType } from './model';

/**
 * Cache Configuration Controllers
 */
export async function createCacheConfig(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const config = await CacheConfigService.create(req.body, userId);
    res.status(201).json(config);
  } catch (error) {
    next(error);
  }
}

export async function getAllCacheConfigs(req: Request, res: Response, next: NextFunction) {
  try {
    const skip = parseInt(req.query.skip as string) || 0;
    const limit = parseInt(req.query.limit as string) || 100;
    
    const configs = await CacheConfigService.findAll(skip, limit);
    res.json(configs);
  } catch (error) {
    next(error);
  }
}

export async function getCacheConfigById(req: Request, res: Response, next: NextFunction) {
  try {
    const config = await CacheConfigService.findById(req.params.id);
    if (!config) {
      return res.status(404).json({ message: 'Cache configuration not found' });
    }
    res.json(config);
  } catch (error) {
    next(error);
  }
}

export async function updateCacheConfig(req: Request, res: Response, next: NextFunction) {
  try {
    const config = await CacheConfigService.update(req.params.id, req.body);
    if (!config) {
      return res.status(404).json({ message: 'Cache configuration not found' });
    }
    res.json(config);
  } catch (error) {
    next(error);
  }
}

export async function deleteCacheConfig(req: Request, res: Response, next: NextFunction) {
  try {
    const deleted = await CacheConfigService.delete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Cache configuration not found' });
    }
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function toggleCacheConfig(req: Request, res: Response, next: NextFunction) {
  try {
    const { enabled } = req.body;
    const config = await CacheConfigService.toggleEnabled(req.params.id, enabled);
    if (!config) {
      return res.status(404).json({ message: 'Cache configuration not found' });
    }
    res.json(config);
  } catch (error) {
    next(error);
  }
}

export async function purgeCache(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await CacheConfigService.purgeCache(req.body);
    res.json(result);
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

    const config = await CDNConfigService.create(req.body, userId);
    res.status(201).json(config);
  } catch (error) {
    next(error);
  }
}

export async function getAllCDNConfigs(req: Request, res: Response, next: NextFunction) {
  try {
    const skip = parseInt(req.query.skip as string) || 0;
    const limit = parseInt(req.query.limit as string) || 100;
    
    const configs = await CDNConfigService.findAll(skip, limit);
    res.json(configs);
  } catch (error) {
    next(error);
  }
}

export async function getCDNConfigById(req: Request, res: Response, next: NextFunction) {
  try {
    const config = await CDNConfigService.findById(req.params.id);
    if (!config) {
      return res.status(404).json({ message: 'CDN configuration not found' });
    }
    res.json(config);
  } catch (error) {
    next(error);
  }
}

export async function updateCDNConfig(req: Request, res: Response, next: NextFunction) {
  try {
    const config = await CDNConfigService.update(req.params.id, req.body);
    if (!config) {
      return res.status(404).json({ message: 'CDN configuration not found' });
    }
    res.json(config);
  } catch (error) {
    next(error);
  }
}

export async function deleteCDNConfig(req: Request, res: Response, next: NextFunction) {
  try {
    const deleted = await CDNConfigService.delete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'CDN configuration not found' });
    }
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function toggleCDNConfig(req: Request, res: Response, next: NextFunction) {
  try {
    const { enabled } = req.body;
    const config = await CDNConfigService.toggleEnabled(req.params.id, enabled);
    if (!config) {
      return res.status(404).json({ message: 'CDN configuration not found' });
    }
    res.json(config);
  } catch (error) {
    next(error);
  }
}

export async function purgeCDN(req: Request, res: Response, next: NextFunction) {
  try {
    const { paths } = req.body;
    const result = await CDNConfigService.purgeCDN(req.params.id, paths);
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
    const asset = await AssetOptimizationService.create(req.body);
    res.status(201).json(asset);
  } catch (error) {
    next(error);
  }
}

export async function getAllAssetOptimizations(req: Request, res: Response, next: NextFunction) {
  try {
    const skip = parseInt(req.query.skip as string) || 0;
    const limit = parseInt(req.query.limit as string) || 100;
    const assetType = req.query.assetType as string;
    
    const assets = await AssetOptimizationService.findAll(skip, limit, assetType);
    res.json(assets);
  } catch (error) {
    next(error);
  }
}

export async function getAssetOptimizationById(req: Request, res: Response, next: NextFunction) {
  try {
    const asset = await AssetOptimizationService.findById(req.params.id);
    if (!asset) {
      return res.status(404).json({ message: 'Asset optimization not found' });
    }
    res.json(asset);
  } catch (error) {
    next(error);
  }
}

export async function updateAssetOptimization(req: Request, res: Response, next: NextFunction) {
  try {
    const asset = await AssetOptimizationService.update(req.params.id, req.body);
    if (!asset) {
      return res.status(404).json({ message: 'Asset optimization not found' });
    }
    res.json(asset);
  } catch (error) {
    next(error);
  }
}

export async function deleteAssetOptimization(req: Request, res: Response, next: NextFunction) {
  try {
    const deleted = await AssetOptimizationService.delete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Asset optimization not found' });
    }
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function batchOptimizeAssets(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await AssetOptimizationService.batchOptimize(req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function getOptimizationStats(req: Request, res: Response, next: NextFunction) {
  try {
    const stats = await AssetOptimizationService.getOptimizationStats();
    res.json(stats);
  } catch (error) {
    next(error);
  }
}

/**
 * Performance Metric Controllers
 */
export async function createPerformanceMetric(req: Request, res: Response, next: NextFunction) {
  try {
    const metric = await PerformanceMetricService.create(req.body);
    res.status(201).json(metric);
  } catch (error) {
    next(error);
  }
}

export async function getAllPerformanceMetrics(req: Request, res: Response, next: NextFunction) {
  try {
    const skip = parseInt(req.query.skip as string) || 0;
    const limit = parseInt(req.query.limit as string) || 100;
    const metricType = req.query.metricType as MetricType;
    const startDate = req.query.startDate ? new Date(req.query.startDate as string) : undefined;
    const endDate = req.query.endDate ? new Date(req.query.endDate as string) : undefined;
    
    const metrics = await PerformanceMetricService.findAll(skip, limit, metricType, startDate, endDate);
    res.json(metrics);
  } catch (error) {
    next(error);
  }
}

export async function getPerformanceMetricById(req: Request, res: Response, next: NextFunction) {
  try {
    const metric = await PerformanceMetricService.findById(req.params.id);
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
    const deleted = await PerformanceMetricService.delete(req.params.id);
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
    const { startDate, endDate, metricType, endpoint, aggregation } = req.query;
    
    if (!startDate || !endDate || !aggregation) {
      return res.status(400).json({ message: 'startDate, endDate, and aggregation are required' });
    }

    const analytics = await PerformanceMetricService.getAnalytics({
      startDate: new Date(startDate as string),
      endDate: new Date(endDate as string),
      metricType: metricType as MetricType,
      endpoint: endpoint as string,
      aggregation: aggregation as any
    });
    
    res.json(analytics);
  } catch (error) {
    next(error);
  }
}

export async function generatePerformanceReport(req: Request, res: Response, next: NextFunction) {
  try {
    const { startDate, endDate } = req.query;
    
    if (!startDate || !endDate) {
      return res.status(400).json({ message: 'startDate and endDate are required' });
    }

    const report = await PerformanceMetricService.generateReport(
      new Date(startDate as string),
      new Date(endDate as string)
    );
    
    res.json(report);
  } catch (error) {
    next(error);
  }
}

export async function cleanupOldMetrics(req: Request, res: Response, next: NextFunction) {
  try {
    const daysToKeep = parseInt(req.query.daysToKeep as string) || 90;
    const deletedCount = await PerformanceMetricService.deleteOldMetrics(daysToKeep);
    
    res.json({ deletedCount, message: `Deleted metrics older than ${daysToKeep} days` });
  } catch (error) {
    next(error);
  }
}

/**
 * Lazy Load Configuration Controllers
 */
export async function createLazyLoadConfig(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user?.id;
    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const config = await LazyLoadConfigService.create(req.body, userId);
    res.status(201).json(config);
  } catch (error) {
    next(error);
  }
}

export async function getAllLazyLoadConfigs(req: Request, res: Response, next: NextFunction) {
  try {
    const skip = parseInt(req.query.skip as string) || 0;
    const limit = parseInt(req.query.limit as string) || 100;
    
    const configs = await LazyLoadConfigService.findAll(skip, limit);
    res.json(configs);
  } catch (error) {
    next(error);
  }
}

export async function getLazyLoadConfigById(req: Request, res: Response, next: NextFunction) {
  try {
    const config = await LazyLoadConfigService.findById(req.params.id);
    if (!config) {
      return res.status(404).json({ message: 'Lazy load configuration not found' });
    }
    res.json(config);
  } catch (error) {
    next(error);
  }
}

export async function updateLazyLoadConfig(req: Request, res: Response, next: NextFunction) {
  try {
    const config = await LazyLoadConfigService.update(req.params.id, req.body);
    if (!config) {
      return res.status(404).json({ message: 'Lazy load configuration not found' });
    }
    res.json(config);
  } catch (error) {
    next(error);
  }
}

export async function deleteLazyLoadConfig(req: Request, res: Response, next: NextFunction) {
  try {
    const deleted = await LazyLoadConfigService.delete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Lazy load configuration not found' });
    }
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function toggleLazyLoadConfig(req: Request, res: Response, next: NextFunction) {
  try {
    const { enabled } = req.body;
    const config = await LazyLoadConfigService.toggleEnabled(req.params.id, enabled);
    if (!config) {
      return res.status(404).json({ message: 'Lazy load configuration not found' });
    }
    res.json(config);
  } catch (error) {
    next(error);
  }
}

export async function getActiveLazyLoadConfigs(req: Request, res: Response, next: NextFunction) {
  try {
    const configs = await LazyLoadConfigService.getActiveConfigs();
    res.json(configs);
  } catch (error) {
    next(error);
  }
}