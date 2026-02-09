import { Router } from 'express';
import * as controller from './controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

/**
 * Cache Configuration Routes
 */
router.post('/cache-configs', authMiddleware, controller.createCacheConfig);
router.get('/cache-configs', controller.getAllCacheConfigs);
router.get('/cache-configs/:id', controller.getCacheConfigById);
router.put('/cache-configs/:id', authMiddleware, controller.updateCacheConfig);
router.delete('/cache-configs/:id', authMiddleware, controller.deleteCacheConfig);

/**
 * CDN Configuration Routes
 */
router.post('/cdn-configs', authMiddleware, controller.createCDNConfig);
router.get('/cdn-configs', controller.getAllCDNConfigs);
router.get('/cdn-configs/:id', controller.getCDNConfigById);
router.put('/cdn-configs/:id', authMiddleware, controller.updateCDNConfig);
router.delete('/cdn-configs/:id', authMiddleware, controller.deleteCDNConfig);
router.post('/cdn-configs/purge', authMiddleware, controller.purgeCDNCache);

/**
 * Asset Optimization Routes
 */
router.post('/assets', authMiddleware, controller.createAssetOptimization);
router.get('/assets', controller.getAllAssetOptimizations);
router.get('/assets/:id', controller.getAssetOptimizationById);
router.put('/assets/:id', authMiddleware, controller.updateAssetOptimization);
router.delete('/assets/:id', authMiddleware, controller.deleteAssetOptimization);
router.post('/assets/optimize', authMiddleware, controller.optimizeAsset);
router.post('/assets/bulk-optimize', authMiddleware, controller.bulkOptimizeAssets);

/**
 * Performance Metric Routes
 */
router.post('/metrics', controller.createPerformanceMetric);
router.get('/metrics', controller.getAllPerformanceMetrics);
router.get('/metrics/:id', controller.getPerformanceMetricById);
router.delete('/metrics/:id', authMiddleware, controller.deletePerformanceMetric);
router.get('/metrics/analytics', controller.getPerformanceAnalytics);

/**
 * Cache Entry Routes
 */
router.get('/cache-entries', controller.getAllCacheEntries);
router.delete('/cache-entries/:id', authMiddleware, controller.deleteCacheEntry);
router.post('/cache-entries/purge', authMiddleware, controller.purgeCache);
router.post('/cache-entries/cleanup', authMiddleware, controller.cleanupExpiredCache);

/**
 * Analytics Routes
 */
router.get('/analytics/cache', controller.getCacheAnalytics);
router.get('/analytics/assets', controller.getAssetAnalytics);

export default router;