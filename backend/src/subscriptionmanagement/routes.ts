import { Router } from 'express';
import * as controller from './controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { adminMiddleware } from '../middleware/admin.middleware';

const router = Router();

// ==================== Public Routes (Tier Information) ====================

/**
 * @route   GET /api/v1/subscriptions/tiers
 * @desc    Get all subscription tiers
 * @access  Public
 * @query   skip, limit, is_active, sort_by, sort_order
 */
router.get('/tiers', controller.getAllTiers);

/**
 * @route   GET /api/v1/subscriptions/tiers/:id
 * @desc    Get subscription tier by ID
 * @access  Public
 */
router.get('/tiers/:id', controller.getTierById);

// ==================== Admin Routes (Tier Management) ====================

/**
 * @route   POST /api/v1/subscriptions/tiers
 * @desc    Create new subscription tier
 * @access  Admin only
 * @body    CreateSubscriptionTierDto
 */
router.post('/tiers', authMiddleware, adminMiddleware, controller.createTier);

/**
 * @route   PUT /api/v1/subscriptions/tiers/:id
 * @desc    Update subscription tier
 * @access  Admin only
 * @body    UpdateSubscriptionTierDto
 */
router.put('/tiers/:id', authMiddleware, adminMiddleware, controller.updateTier);

/**
 * @route   DELETE /api/v1/subscriptions/tiers/:id
 * @desc    Delete subscription tier
 * @access  Admin only
 */
router.delete('/tiers/:id', authMiddleware, adminMiddleware, controller.deleteTier);

// ==================== User Subscription Routes ====================

/**
 * @route   GET /api/v1/subscriptions/current
 * @desc    Get current user's active subscription
 * @access  Private (authenticated users)
 */
router.get('/current', authMiddleware, controller.getCurrentSubscription);

/**
 * @route   POST /api/v1/subscriptions/subscribe
 * @desc    Subscribe to a tier
 * @access  Private (authenticated users)
 * @body    SubscribeDto
 */
router.post('/subscribe', authMiddleware, controller.subscribe);

/**
 * @route   POST /api/v1/subscriptions/upgrade
 * @desc    Upgrade subscription to higher tier
 * @access  Private (authenticated users)
 * @body    UpgradeSubscriptionDto
 */
router.post('/upgrade', authMiddleware, controller.upgradeSubscription);

/**
 * @route   POST /api/v1/subscriptions/downgrade
 * @desc    Downgrade subscription to lower tier
 * @access  Private (authenticated users)
 * @body    DowngradeSubscriptionDto
 */
router.post('/downgrade', authMiddleware, controller.downgradeSubscription);

/**
 * @route   POST /api/v1/subscriptions/cancel
 * @desc    Cancel subscription
 * @access  Private (authenticated users)
 * @body    CancelSubscriptionDto (optional)
 */
router.post('/cancel', authMiddleware, controller.cancelSubscription);

// ==================== Invoice Routes ====================

/**
 * @route   GET /api/v1/subscriptions/invoices
 * @desc    Get user's billing invoices
 * @access  Private (authenticated users)
 * @query   skip, limit, status, from_date, to_date, sort_by, sort_order
 */
router.get('/invoices', authMiddleware, controller.getUserInvoices);

/**
 * @route   GET /api/v1/subscriptions/invoices/:id
 * @desc    Get specific invoice by ID
 * @access  Private (authenticated users, own invoices only)
 */
router.get('/invoices/:id', authMiddleware, controller.getInvoiceById);

// ==================== Admin Analytics Routes ====================

/**
 * @route   GET /api/v1/subscriptions/stats
 * @desc    Get subscription statistics and analytics
 * @access  Admin only
 */
router.get('/stats', authMiddleware, adminMiddleware, controller.getSubscriptionStats);

/**
 * @route   POST /api/v1/subscriptions/admin/process-expired
 * @desc    Process expired subscriptions (scheduled job endpoint)
 * @access  Admin only
 */
router.post('/admin/process-expired', authMiddleware, adminMiddleware, controller.processExpiredSubscriptions);

/**
 * @route   GET /api/v1/subscriptions/admin/upcoming-renewals
 * @desc    Get upcoming subscription renewals
 * @access  Admin only
 * @query   days (default: 7)
 */
router.get('/admin/upcoming-renewals', authMiddleware, adminMiddleware, controller.getUpcomingRenewals);

export default router;