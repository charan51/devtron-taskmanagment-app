import { Router } from 'express';
import * as controller from './controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { validateRequest } from '../middleware/validation.middleware';
import { body, query, param } from 'express-validator';

const router = Router();

/**
 * Event Tracking Routes
 */

// Track analytics event (can be public for client-side tracking)
router.post(
  '/events',
  [
    body('eventType').notEmpty().trim().isLength({ max: 100 }),
    body('eventCategory').isIn(['user_action', 'system_event', 'api_call', 'page_view', 'error', 'performance', 'security']),
    body('eventData').isObject(),
    validateRequest
  ],
  controller.trackEvent
);

/**
 * Metrics Routes
 */

// Get analytics metrics (requires authentication)
router.get(
  '/metrics',
  authMiddleware,
  [
    query('startDate').optional().isISO8601(),
    query('endDate').optional().isISO8601(),
    query('groupBy').optional().isIn(['hour', 'day', 'week', 'month']),
    validateRequest
  ],
  controller.getMetrics
);

/**
 * Chart Routes
 */

// Get chart data (requires authentication)
router.get(
  '/charts',
  authMiddleware,
  [
    query('chartType').notEmpty().isIn(['line', 'bar', 'pie', 'area', 'scatter']),
    query('metric').notEmpty().trim(),
    query('startDate').optional().isISO8601(),
    query('endDate').optional().isISO8601(),
    query('groupBy').optional().isIn(['hour', 'day', 'week', 'month']),
    validateRequest
  ],
  controller.getCharts
);

/**
 * Report Export Routes
 */

// Export report (requires authentication)
router.post(
  '/reports/export',
  authMiddleware,
  [
    body('format').notEmpty().isIn(['pdf', 'csv', 'excel', 'json']),
    body('reportId').optional().isMongoId(),
    body('startDate').optional().isISO8601(),
    body('endDate').optional().isISO8601(),
    body('metrics').optional().isArray(),
    body('includeCharts').optional().isBoolean(),
    validateRequest
  ],
  controller.exportReport
);

/**
 * Dashboard Routes
 */

// Get user's dashboard reports (requires authentication)
router.get(
  '/dashboard',
  authMiddleware,
  [
    query('skip').optional().isInt({ min: 0 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    validateRequest
  ],
  controller.getDashboard
);

// Get specific dashboard report by ID (requires authentication)
router.get(
  '/dashboard/:id',
  authMiddleware,
  [
    param('id').isMongoId(),
    validateRequest
  ],
  controller.getReportById
);

// Create new dashboard report (requires authentication)
router.post(
  '/dashboard',
  authMiddleware,
  [
    body('reportName').notEmpty().trim().isLength({ min: 3, max: 100 }),
    body('reportType').notEmpty().isIn(['summary', 'detailed', 'comparison', 'trend', 'custom', 'realtime']),
    body('dateRange').notEmpty().isIn(['today', 'yesterday', 'last_7_days', 'last_30_days', 'last_90_days', 'this_month', 'last_month', 'this_year', 'custom']),
    body('startDate').notEmpty().isISO8601(),
    body('endDate').notEmpty().isISO8601(),
    body('metrics').isArray({ min: 1, max: 20 }),
    body('filters').optional().isObject(),
    validateRequest
  ],
  controller.createDashboard
);

// Update dashboard report (requires authentication)
router.put(
  '/dashboard/:id',
  authMiddleware,
  [
    param('id').isMongoId(),
    body('reportName').optional().trim().isLength({ min: 3, max: 100 }),
    body('reportType').optional().isIn(['summary', 'detailed', 'comparison', 'trend', 'custom', 'realtime']),
    body('dateRange').optional().isIn(['today', 'yesterday', 'last_7_days', 'last_30_days', 'last_90_days', 'this_month', 'last_month', 'this_year', 'custom']),
    body('startDate').optional().isISO8601(),
    body('endDate').optional().isISO8601(),
    body('metrics').optional().isArray({ min: 1, max: 20 }),
    body('filters').optional().isObject(),
    validateRequest
  ],
  controller.updateDashboard
);

// Delete dashboard report (requires authentication)
router.delete(
  '/dashboard/:id',
  authMiddleware,
  [
    param('id').isMongoId(),
    validateRequest
  ],
  controller.deleteDashboard
);

/**
 * Real-time Analytics Routes
 */

// Get real-time metrics (requires authentication)
router.get(
  '/realtime',
  authMiddleware,
  controller.getRealtimeMetrics
);

export default router;