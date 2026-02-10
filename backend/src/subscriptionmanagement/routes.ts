import { Router } from 'express';
import * as controller from './controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { adminMiddleware } from '../middleware/admin.middleware';

const router = Router();

// ==================== SUBSCRIPTION TIER ROUTES ====================
// Public routes - anyone can view tiers
router.get('/tiers', controller.getAllTiers);
router.get('/tiers/active', controller.getActiveTiers);
router.get('/tiers/:id', controller.getTierById);

// Admin only routes - manage tiers
router.post('/tiers', authMiddleware, adminMiddleware, controller.createTier);
router.put('/tiers/:id', authMiddleware, adminMiddleware, controller.updateTier);
router.delete('/tiers/:id', authMiddleware, adminMiddleware, controller.deleteTier);

// ==================== USER SUBSCRIPTION ROUTES ====================
// User routes - manage own subscription
router.get('/current', authMiddleware, controller.getCurrentSubscription);
router.post('/upgrade', authMiddleware, controller.upgradeSubscription);
router.post('/downgrade', authMiddleware, controller.downgradeSubscription);
router.post('/cancel', authMiddleware, controller.cancelSubscription);

// Admin routes - view all subscriptions
router.get('/', authMiddleware, adminMiddleware, controller.getAllSubscriptions);
router.get('/stats', authMiddleware, adminMiddleware, controller.getSubscriptionStats);
router.get('/:id', authMiddleware, controller.getSubscriptionById);
router.post('/', authMiddleware, adminMiddleware, controller.createSubscription);

// ==================== BILLING INVOICE ROUTES ====================
// User routes - view own invoices
router.get('/invoices/my', authMiddleware, controller.getMyInvoices);
router.get('/invoices/:id', authMiddleware, controller.getInvoiceById);
router.post('/invoices/:id/pay', authMiddleware, controller.payInvoice);

// Admin routes - view all invoices
router.get('/invoices', authMiddleware, adminMiddleware, controller.getAllInvoices);
router.get('/invoices/stats', authMiddleware, adminMiddleware, controller.getInvoiceStats);

export default router;