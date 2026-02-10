import { Request, Response, NextFunction } from 'express';
import { 
  SubscriptionTierService, 
  UserSubscriptionService,
  BillingInvoiceService 
} from './service';
import {
  CreateSubscriptionTierDto,
  UpdateSubscriptionTierDto,
  CreateUserSubscriptionDto,
  UpgradeSubscriptionDto,
  DowngradeSubscriptionDto,
  CancelSubscriptionDto,
  SubscriptionQueryDto,
  InvoiceQueryDto
} from './dto';

// ==================== SUBSCRIPTION TIER CONTROLLERS ====================

/**
 * Get all subscription tiers
 * GET /api/subscriptions/tiers
 */
export async function getAllTiers(req: Request, res: Response, next: NextFunction) {
  try {
    const skip = parseInt(req.query.skip as string) || 0;
    const limit = parseInt(req.query.limit as string) || 100;
    const activeOnly = req.query.active === 'true';

    const result = await SubscriptionTierService.findAll(skip, limit, activeOnly);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

/**
 * Get active subscription tiers only
 * GET /api/subscriptions/tiers/active
 */
export async function getActiveTiers(req: Request, res: Response, next: NextFunction) {
  try {
    const tiers = await SubscriptionTierService.findActive();
    res.json(tiers);
  } catch (error) {
    next(error);
  }
}

/**
 * Get subscription tier by ID
 * GET /api/subscriptions/tiers/:id
 */
export async function getTierById(req: Request, res: Response, next: NextFunction) {
  try {
    const tier = await SubscriptionTierService.findById(req.params.id);
    if (!tier) {
      return res.status(404).json({ message: 'Subscription tier not found' });
    }
    res.json(tier);
  } catch (error) {
    next(error);
  }
}

/**
 * Create new subscription tier
 * POST /api/subscriptions/tiers
 */
export async function createTier(req: Request, res: Response, next: NextFunction) {
  try {
    const data: CreateSubscriptionTierDto = req.body;
    const tier = await SubscriptionTierService.create(data);
    res.status(201).json(tier);
  } catch (error) {
    next(error);
  }
}

/**
 * Update subscription tier
 * PUT /api/subscriptions/tiers/:id
 */
export async function updateTier(req: Request, res: Response, next: NextFunction) {
  try {
    const data: UpdateSubscriptionTierDto = req.body;
    const tier = await SubscriptionTierService.update(req.params.id, data);
    if (!tier) {
      return res.status(404).json({ message: 'Subscription tier not found' });
    }
    res.json(tier);
  } catch (error) {
    next(error);
  }
}

/**
 * Deactivate subscription tier
 * DELETE /api/subscriptions/tiers/:id
 */
export async function deleteTier(req: Request, res: Response, next: NextFunction) {
  try {
    const hardDelete = req.query.hard === 'true';
    
    if (hardDelete) {
      const success = await SubscriptionTierService.delete(req.params.id);
      if (!success) {
        return res.status(404).json({ message: 'Subscription tier not found' });
      }
      res.json({ message: 'Subscription tier deleted successfully' });
    } else {
      const tier = await SubscriptionTierService.deactivate(req.params.id);
      if (!tier) {
        return res.status(404).json({ message: 'Subscription tier not found' });
      }
      res.json(tier);
    }
  } catch (error) {
    next(error);
  }
}

// ==================== USER SUBSCRIPTION CONTROLLERS ====================

/**
 * Get all subscriptions with filtering
 * GET /api/subscriptions
 */
export async function getAllSubscriptions(req: Request, res: Response, next: NextFunction) {
  try {
    const query: SubscriptionQueryDto = {
      user_id: req.query.user_id as string,
      status: req.query.status as string,
      tier_id: req.query.tier_id as string,
      skip: parseInt(req.query.skip as string) || 0,
      limit: parseInt(req.query.limit as string) || 100,
      sort_by: req.query.sort_by as string,
      sort_order: req.query.sort_order as 'asc' | 'desc'
    };

    const result = await UserSubscriptionService.findAll(query);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

/**
 * Get current user's subscription
 * GET /api/subscriptions/current
 */
export async function getCurrentSubscription(req: Request, res: Response, next: NextFunction) {
  try {
    // Assuming user ID is attached to request by auth middleware
    const userId = (req as any).user?.id || (req as any).user?._id;
    
    if (!userId) {
      return res.status(401).json({ message: 'User not authenticated' });
    }

    const subscription = await UserSubscriptionService.findCurrentByUserId(userId);
    if (!subscription) {
      return res.status(404).json({ message: 'No active subscription found' });
    }

    res.json(subscription);
  } catch (error) {
    next(error);
  }
}

/**
 * Get subscription by ID
 * GET /api/subscriptions/:id
 */
export async function getSubscriptionById(req: Request, res: Response, next: NextFunction) {
  try {
    const subscription = await UserSubscriptionService.findById(req.params.id);
    if (!subscription) {
      return res.status(404).json({ message: 'Subscription not found' });
    }
    res.json(subscription);
  } catch (error) {
    next(error);
  }
}

/**
 * Create new subscription
 * POST /api/subscriptions
 */
export async function createSubscription(req: Request, res: Response, next: NextFunction) {
  try {
    const data: CreateUserSubscriptionDto = req.body;
    const subscription = await UserSubscriptionService.create(data);
    res.status(201).json(subscription);
  } catch (error) {
    next(error);
  }
}

/**
 * Upgrade subscription
 * POST /api/subscriptions/upgrade
 */
export async function upgradeSubscription(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user?.id || (req as any).user?._id;
    
    if (!userId) {
      return res.status(401).json({ message: 'User not authenticated' });
    }

    const data: UpgradeSubscriptionDto = req.body;
    const subscription = await UserSubscriptionService.upgrade(userId, data);
    res.json(subscription);
  } catch (error) {
    next(error);
  }
}

/**
 * Downgrade subscription
 * POST /api/subscriptions/downgrade
 */
export async function downgradeSubscription(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user?.id || (req as any).user?._id;
    
    if (!userId) {
      return res.status(401).json({ message: 'User not authenticated' });
    }

    const data: DowngradeSubscriptionDto = req.body;
    const subscription = await UserSubscriptionService.downgrade(userId, data);
    res.json(subscription);
  } catch (error) {
    next(error);
  }
}

/**
 * Cancel subscription
 * POST /api/subscriptions/cancel
 */
export async function cancelSubscription(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user?.id || (req as any).user?._id;
    
    if (!userId) {
      return res.status(401).json({ message: 'User not authenticated' });
    }

    const data: CancelSubscriptionDto = req.body;
    const subscription = await UserSubscriptionService.cancel(userId, data);
    res.json(subscription);
  } catch (error) {
    next(error);
  }
}

/**
 * Get subscription statistics
 * GET /api/subscriptions/stats
 */
export async function getSubscriptionStats(req: Request, res: Response, next: NextFunction) {
  try {
    const stats = await UserSubscriptionService.getStats();
    res.json(stats);
  } catch (error) {
    next(error);
  }
}

// ==================== BILLING INVOICE CONTROLLERS ====================

/**
 * Get all invoices with filtering
 * GET /api/subscriptions/invoices
 */
export async function getAllInvoices(req: Request, res: Response, next: NextFunction) {
  try {
    const query: InvoiceQueryDto = {
      user_subscription_id: req.query.subscription_id as string,
      status: req.query.status as string,
      from_date: req.query.from_date ? new Date(req.query.from_date as string) : undefined,
      to_date: req.query.to_date ? new Date(req.query.to_date as string) : undefined,
      skip: parseInt(req.query.skip as string) || 0,
      limit: parseInt(req.query.limit as string) || 100,
      sort_by: req.query.sort_by as string,
      sort_order: req.query.sort_order as 'asc' | 'desc'
    };

    const result = await BillingInvoiceService.findAll(query);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

/**
 * Get current user's invoices
 * GET /api/subscriptions/invoices/my
 */
export async function getMyInvoices(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user?.id || (req as any).user?._id;
    
    if (!userId) {
      return res.status(401).json({ message: 'User not authenticated' });
    }

    const invoices = await BillingInvoiceService.findByUserId(userId);
    res.json(invoices);
  } catch (error) {
    next(error);
  }
}

/**
 * Get invoice by ID
 * GET /api/subscriptions/invoices/:id
 */
export async function getInvoiceById(req: Request, res: Response, next: NextFunction) {
  try {
    const invoice = await BillingInvoiceService.findById(req.params.id);
    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }
    res.json(invoice);
  } catch (error) {
    next(error);
  }
}

/**
 * Mark invoice as paid
 * POST /api/subscriptions/invoices/:id/pay
 */
export async function payInvoice(req: Request, res: Response, next: NextFunction) {
  try {
    const { payment_method } = req.body;
    const invoice = await BillingInvoiceService.markAsPaid(req.params.id, payment_method);
    
    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    res.json(invoice);
  } catch (error) {
    next(error);
  }
}

/**
 * Get invoice statistics
 * GET /api/subscriptions/invoices/stats
 */
export async function getInvoiceStats(req: Request, res: Response, next: NextFunction) {
  try {
    const stats = await BillingInvoiceService.getStats();
    res.json(stats);
  } catch (error) {
    next(error);
  }
}