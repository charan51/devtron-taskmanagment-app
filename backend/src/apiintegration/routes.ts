import { Router } from 'express';
import * as controller from './controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { apiKeyAuthMiddleware } from '../middleware/apikey.middleware';
import { rateLimitMiddleware } from '../middleware/ratelimit.middleware';

const router = Router();

// ============================================================================
// API Key Management Routes
// ============================================================================

/**
 * @route   POST /api/api-keys/generate
 * @desc    Generate a new API key
 * @access  Private (requires authentication)
 */
router.post(
  '/api-keys/generate',
  authMiddleware,
  rateLimitMiddleware({ maxRequests: 10, windowMs: 60000 }),
  controller.generateApiKey
);

/**
 * @route   GET /api/api-keys
 * @desc    Get all API keys for authenticated user
 * @access  Private
 */
router.get(
  '/api-keys',
  authMiddleware,
  controller.getAllApiKeys
);

/**
 * @route   GET /api/api-keys/:id
 * @desc    Get specific API key by ID
 * @access  Private
 */
router.get(
  '/api-keys/:id',
  authMiddleware,
  controller.getApiKeyById
);

/**
 * @route   PUT /api/api-keys/:id
 * @desc    Update API key metadata
 * @access  Private
 */
router.put(
  '/api-keys/:id',
  authMiddleware,
  controller.updateApiKey
);

/**
 * @route   DELETE /api/api-keys/:id
 * @desc    Delete an API key
 * @access  Private
 */
router.delete(
  '/api-keys/:id',
  authMiddleware,
  controller.deleteApiKey
);

/**
 * @route   POST /api/api-keys/:id/rotate
 * @desc    Rotate an API key (generate new key)
 * @access  Private
 */
router.post(
  '/api-keys/:id/rotate',
  authMiddleware,
  rateLimitMiddleware({ maxRequests: 5, windowMs: 60000 }),
  controller.rotateApiKey
);

/**
 * @route   POST /api/api-keys/:id/deactivate
 * @desc    Deactivate an API key
 * @access  Private
 */
router.post(
  '/api-keys/:id/deactivate',
  authMiddleware,
  controller.deactivateApiKey
);

// ============================================================================
// API Call Logging Routes
// ============================================================================

/**
 * @route   GET /api/api-keys/:id/logs
 * @desc    Get API call logs for a specific key
 * @access  Private
 */
router.get(
  '/api-keys/:id/logs',
  authMiddleware,
  controller.getApiKeyLogs
);

/**
 * @route   GET /api/api-logs
 * @desc    Query API call logs with filters
 * @access  Private
 */
router.get(
  '/api-logs',
  authMiddleware,
  controller.queryApiLogs
);

/**
 * @route   GET /api/api-logs/stats
 * @desc    Get API call statistics
 * @access  Private
 */
router.get(
  '/api-logs/stats',
  authMiddleware,
  controller.getApiStats
);

// ============================================================================
// Webhook Management Routes
// ============================================================================

/**
 * @route   POST /api/webhooks/register
 * @desc    Register a webhook for event notifications
 * @access  Private
 */
router.post(
  '/webhooks/register',
  authMiddleware,
  rateLimitMiddleware({ maxRequests: 20, windowMs: 60000 }),
  controller.registerWebhook
);

/**
 * @route   GET /api/webhooks/logs
 * @desc    Get webhook event logs for authenticated user
 * @access  Private
 */
router.get(
  '/webhooks/logs',
  authMiddleware,
  controller.getWebhookLogs
);

/**
 * @route   GET /api/webhooks/events
 * @desc    Query webhook events with filters
 * @access  Private
 */
router.get(
  '/webhooks/events',
  authMiddleware,
  controller.queryWebhookEvents
);

/**
 * @route   DELETE /api/webhooks/:id
 * @desc    Delete a webhook event
 * @access  Private
 */
router.delete(
  '/webhooks/:id',
  authMiddleware,
  controller.deleteWebhookEvent
);

/**
 * @route   POST /api/webhooks/:id/retry
 * @desc    Manually retry a failed webhook
 * @access  Private
 */
router.post(
  '/webhooks/:id/retry',
  authMiddleware,
  controller.retryWebhook
);

// ============================================================================
// Public API Routes (using API key authentication)
// ============================================================================

/**
 * Example protected route using API key authentication
 * This would be used by external developers calling your API
 */
router.get(
  '/public/example',
  apiKeyAuthMiddleware,
  rateLimitMiddleware({ maxRequests: 100, windowMs: 60000 }),
  (req, res) => {
    res.json({
      success: true,
      message: 'API key authentication successful',
      data: { example: 'data' }
    });
  }
);

export default router;