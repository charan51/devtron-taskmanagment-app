import { Router } from 'express';
import * as controller from './controller';

const router = Router();

/**
 * Analytics Metrics Routes
 */

// GET /api/v1/analytics/metrics - Get analytics metrics
router.get('/metrics', controller.getMetrics);

// GET /api/v1/analytics/charts - Get chart data
router.get('/charts', controller.getCharts);

/**
 * Report Management Routes
 */

// POST /api/v1/analytics/reports/export - Export report
router.post('/reports/export', controller.exportReport);

// POST /api/v1/analytics/reports - Create dashboard report
router.post('/reports', controller.createReport);

// GET /api/v1/analytics/reports/:id - Get report by ID
router.get('/reports/:id', controller.getReportById);

// DELETE /api/v1/analytics/reports/:id - Delete report
router.delete('/reports/:id', controller.deleteReport);

/**
 * Dashboard Configuration Routes
 */

// GET /api/v1/analytics/dashboard - Get user's dashboard configuration
router.get('/dashboard', controller.getDashboard);

// PUT /api/v1/analytics/dashboard - Update dashboard configuration
router.put('/dashboard', controller.updateDashboard);

/**
 * Real-time Analytics Routes
 */

// GET /api/v1/analytics/realtime - Get real-time analytics
router.get('/realtime', controller.getRealtime);

/**
 * Event Tracking Routes
 */

// POST /api/v1/analytics/events - Track analytics event
router.post('/events', controller.trackEvent);

// GET /api/v1/analytics/events - Get all events (admin)
router.get('/events', controller.getAllEvents);

// GET /api/v1/analytics/events/:id - Get event by ID
router.get('/events/:id', controller.getEventById);

export default router;