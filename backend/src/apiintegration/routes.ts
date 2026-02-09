import { Router } from 'express';
import * as controller from './controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { rateLimitMiddleware } from '../middleware/ratelimit.middleware';

const router = Router();

// ============================================
// API Key Routes
// ============================================

/**
 * @route   POST /api/v1/api-keys/generate
 * @desc    Generate a new API key
 * @access  Private
 */
router.post(
  '/generate',
  authMiddleware,
  rateLimitMiddleware({ maxRequests: 10, windowMs: 60000 }),
  controller.generateApiKey
);

/**
 * @route   GET /api/v1/api-keys
 * @desc    Get all API keys for authenticated user
 * @access  Private
 */
router.get(
  '/',
  authMiddleware,
  controller.getAllApiKeys
);

/**
 * @route   GET /api/v1/api-keys/:id
 * @desc    Get API key by ID
 * @access  Private
 */
router.get(
  '/:id',
  authMiddleware,
  controller.getApiKeyById
);

/**
 * @route   DELETE /api/v1/api-keys/:id
 * @desc    Delete an API key
 * @access  Private
 */
router.delete(
  '/:id',
  authMiddleware,
  controller.deleteApiKey
);

/**
 * @route   POST /api/v1/api-keys/:id/rotate
 * @desc    Rotate an API key (deactivate old, create new)
 * @access  Private
 */
router.post(
  '/:id/rotate',
  authMiddleware,
  rateLimitMiddleware({ maxRequests: 5, windowMs: 60000 }),
  controller.rotateApiKey
);

/**
 * @route   GET /api/v1/api-keys/:id/logs
 * @desc    Get API call logs for a specific API key
 * @access  Private
 */
router.get(
  '/:id/logs',
  authMiddleware,
  controller.getApiKeyLogs
);

/**
 * @route   GET /api/v1/api-keys/:id/stats
 * @desc    Get API call statistics for a specific API key
 * @access  Private
 */
router.get(
  '/:id/stats',
  authMiddleware,
  controller.getApiKeyStats
);

// ============================================
// Webhook Routes
// ============================================

/**
 * @route   POST /api/v1/webhooks/register
 * @desc    Register a new webhook
 * @access  Private
 */
router.post(
  '/register',
  authMiddleware,
  rateLimitMiddleware({ maxRequests: 20, windowMs: 60000 }),
  controller.registerWebhook
);

/**
 * @route   GET /api/v1/webhooks
 * @desc    Get all webhooks for authenticated user
 * @access  Private
 */
router.get(
  '/',
  authMiddleware,
  controller.getAllWebhooks
);

/**
 * @route   GET /api/v1/webhooks/logs
 * @desc    Get webhook delivery logs
 * @access  Private
 */
router.get(
  '/logs',
  authMiddleware,
  controller.getWebhookLogs
);

/**
 * @route   DELETE /api/v1/webhooks/:id
 * @desc    Delete a webhook
 * @access  Private
 */
router.delete(
  '/:id',
  authMiddleware,
  controller.deleteWebhook
);

/**
 * @route   POST /api/v1/webhooks/:id/deliver
 * @desc    Manually trigger webhook delivery
 * @access  Private
 */
router.post(
  '/:id/deliver',
  authMiddleware,
  rateLimitMiddleware({ maxRequests: 10, windowMs: 60000 }),
  controller.deliverWebhook
);

export default router;

/**
 * Mount this router in your main app.ts:
 * 
 * import apiIntegrationRoutes from './apiintegration/routes';
 * app.use('/api/v1/api-keys', apiIntegrationRoutes);
 * app.use('/api/v1/webhooks', apiIntegrationRoutes);
 * 
 * Note: The routes are designed to work with both base paths.
 * API key routes use the /api-keys prefix.
 * Webhook routes use the /webhooks prefix.
 */