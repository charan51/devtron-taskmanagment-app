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
router.patch('/cache-configs/:id/toggle', authMiddleware, controller.toggleCacheConfig);
router.post('/cache/purge', authMiddleware, controller.purgeCache);

/**
 * CDN Configuration Routes
 */
router.post('/cdn-configs', authMiddleware, controller.createCDNConfig);
router.get('/cdn-configs', controller.getAllCDNConfigs);
router.get('/cdn-configs/:id', controller.getCDNConfigById);
router.put('/cdn-configs/:id', authMiddleware, controller.updateCDNConfig);
router.delete('/cdn-configs/:id', authMiddleware, controller.deleteCDNConfig);
router.patch('/cdn-configs/:id/toggle', authMiddleware, controller.toggleCDNConfig);
router.post('/cdn/:id/purge', authMiddleware, controller.purgeCDN);

/**
 * Asset Optimization Routes
 */
router.post('/assets', authMiddleware, controller.createAssetOptimization);
router.get('/assets', controller.getAllAssetOptimizations);
router.get('/assets/stats', controller.getOptimizationStats);
router.get('/assets/:id', controller.getAssetOptimizationById);
router.put('/assets/:id', authMiddleware, controller.updateAssetOptimization);
router.delete('/assets/:id', authMiddleware, controller.deleteAssetOptimization);
router.post('/assets/batch-optimize', authMiddleware, controller.batchOptimizeAssets);

/**
 * Performance Metric Routes
 */
router.post('/metrics', controller.createPerformanceMetric);
router.get('/metrics', controller.getAllPerformanceMetrics);
router.get('/metrics/analytics', controller.getPerformanceAnalytics);
router.get('/metrics/report', controller.generatePerformanceReport);
router.get('/metrics/:id', controller.getPerformanceMetricById);
router.delete('/metrics/:id', authMiddleware, controller.deletePerformanceMetric);
router.delete('/metrics/cleanup', authMiddleware, controller.cleanupOldMetrics);

/**
 * Lazy Load Configuration Routes
 */
router.post('/lazy-load-configs', authMiddleware, controller.createLazyLoadConfig);
router.get('/lazy-load-configs', controller.getAllLazyLoadConfigs);
router.get('/lazy-load-configs/active', controller.getActiveLazyLoadConfigs);
router.get('/lazy-load-configs/:id', controller.getLazyLoadConfigById);
router.put('/lazy-load-configs/:id', authMiddleware, controller.updateLazyLoadConfig);
router.delete('/lazy-load-configs/:id', authMiddleware, controller.deleteLazyLoadConfig);
router.patch('/lazy-load-configs/:id/toggle', authMiddleware, controller.toggleLazyLoadConfig);

export default router;