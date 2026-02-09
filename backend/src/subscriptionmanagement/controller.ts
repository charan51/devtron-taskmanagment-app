import { Request, Response, NextFunction } from 'express';
import { SubscriptionManagementService } from './service';
import {
  CreateSubscriptionTierDto,
  UpdateSubscriptionTierDto,
  SubscribeDto,
  UpgradeSubscriptionDto,
  DowngradeSubscriptionDto,
  CancelSubscriptionDto,
  SubscriptionQueryDto,
  InvoiceQueryDto
} from './dto';

// ==================== SubscriptionTier Controllers ====================

export async function getAllTiers(req: Request, res: Response, next: NextFunction) {
  try {
    const query: SubscriptionQueryDto = {
      skip: parseInt(req.query.skip as string) || 0,
      limit: parseInt(req.query.limit as string) || 100,
      is_active: req.query.is_active === 'true' ? true : req.query.is_active === 'false' ? false : undefined,
      sort_by: req.query.sort_by as string,
      sort_order: req.query.sort_order as 'asc' | 'desc'
    };

    const tiers = await SubscriptionManagementService.findAllTiers(query);
    res.json({
      success: true,
      data: tiers,
      count: tiers.length
    });
  } catch (error) {
    next(error);
  }
}

export async function getTierById(req: Request, res: Response, next: NextFunction) {
  try {
    const tier = await SubscriptionManagementService.findTierById(req.params.id);
    if (!tier) {
      return res.status(404).json({ 
        success: false,
        message: 'Subscription tier not found' 
      });
    }
    res.json({
      success: true,
      data: tier
    });
  } catch (error) {
    next(error);
  }
}

export async function createTier(req: Request, res: Response, next: NextFunction) {
  try {
    const data: CreateSubscriptionTierDto = req.body;
    
    // Validation
    if (!data.name || !data.description) {
      return res.status(400).json({ 
        success: false,
        message: 'Name and description are required' 
      });
    }

    if (data.monthly_price === undefined || data.yearly_price === undefined) {
      return res.status(400).json({ 
        success: false,
        message: 'Monthly and yearly prices are required' 
      });
    }

    const tier = await SubscriptionManagementService.createTier(data);
    res.status(201).json({
      success: true,
      data: tier,
      message: 'Subscription tier created successfully'
    });
  } catch (error) {
    next(error);
  }
}

export async function updateTier(req: Request, res: Response, next: NextFunction) {
  try {
    const data: UpdateSubscriptionTierDto = req.body;
    const tier = await SubscriptionManagementService.updateTier(req.params.id, data);
    
    if (!tier) {
      return res.status(404).json({ 
        success: false,
        message: 'Subscription tier not found' 
      });
    }

    res.json({
      success: true,
      data: tier,
      message: 'Subscription tier updated successfully'
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteTier(req: Request, res: Response, next: NextFunction) {
  try {
    const deleted = await SubscriptionManagementService.deleteTier(req.params.id);
    
    if (!deleted) {
      return res.status(404).json({ 
        success: false,
        message: 'Subscription tier not found' 
      });
    }

    res.json({
      success: true,
      message: 'Subscription tier deleted successfully'
    });
  } catch (error) {
    next(error);
  }
}

// ==================== UserSubscription Controllers ====================

export async function getCurrentSubscription(req: Request, res: Response, next: NextFunction) {
  try {
    // User ID from authenticated user (set by auth middleware)
    const userId = (req as any).user?.id || (req as any).user?._id;
    
    if (!userId) {
      return res.status(401).json({ 
        success: false,
        message: 'User not authenticated' 
      });
    }

    const subscription = await SubscriptionManagementService.getCurrentSubscription(userId);
    
    if (!subscription) {
      return res.status(404).json({ 
        success: false,
        message: 'No active subscription found' 
      });
    }

    res.json({
      success: true,
      data: subscription
    });
  } catch (error) {
    next(error);
  }
}

export async function subscribe(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user?.id || (req as any).user?._id;
    
    if (!userId) {
      return res.status(401).json({ 
        success: false,
        message: 'User not authenticated' 
      });
    }

    const data: SubscribeDto = req.body;
    
    // Validation
    if (!data.subscription_tier_id || !data.billing_cycle) {
      return res.status(400).json({ 
        success: false,
        message: 'Subscription tier ID and billing cycle are required' 
      });
    }

    if (!['monthly', 'yearly'].includes(data.billing_cycle)) {
      return res.status(400).json({ 
        success: false,
        message: 'Billing cycle must be either monthly or yearly' 
      });
    }

    const subscription = await SubscriptionManagementService.subscribe(userId, data);
    
    res.status(201).json({
      success: true,
      data: subscription,
      message: 'Subscription created successfully'
    });
  } catch (error) {
    next(error);
  }
}

export async function upgradeSubscription(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user?.id || (req as any).user?._id;
    
    if (!userId) {
      return res.status(401).json({ 
        success: false,
        message: 'User not authenticated' 
      });
    }

    const data: UpgradeSubscriptionDto = req.body;
    
    if (!data.new_tier_id) {
      return res.status(400).json({ 
        success: false,
        message: 'New tier ID is required' 
      });
    }

    const subscription = await SubscriptionManagementService.upgradeSubscription(userId, data);
    
    res.json({
      success: true,
      data: subscription,
      message: 'Subscription upgraded successfully'
    });
  } catch (error) {
    next(error);
  }
}

export async function downgradeSubscription(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user?.id || (req as any).user?._id;
    
    if (!userId) {
      return res.status(401).json({ 
        success: false,
        message: 'User not authenticated' 
      });
    }

    const data: DowngradeSubscriptionDto = req.body;
    
    if (!data.new_tier_id) {
      return res.status(400).json({ 
        success: false,
        message: 'New tier ID is required' 
      });
    }

    const subscription = await SubscriptionManagementService.downgradeSubscription(userId, data);
    
    res.json({
      success: true,
      data: subscription,
      message: 'Subscription downgrade scheduled successfully'
    });
  } catch (error) {
    next(error);
  }
}

export async function cancelSubscription(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user?.id || (req as any).user?._id;
    
    if (!userId) {
      return res.status(401).json({ 
        success: false,
        message: 'User not authenticated' 
      });
    }

    const data: CancelSubscriptionDto = req.body;
    const subscription = await SubscriptionManagementService.cancelSubscription(userId, data);
    
    res.json({
      success: true,
      data: subscription,
      message: data.immediate 
        ? 'Subscription cancelled immediately' 
        : 'Subscription will be cancelled at end of billing period'
    });
  } catch (error) {
    next(error);
  }
}

// ==================== BillingInvoice Controllers ====================

export async function getUserInvoices(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user?.id || (req as any).user?._id;
    
    if (!userId) {
      return res.status(401).json({ 
        success: false,
        message: 'User not authenticated' 
      });
    }

    const query: InvoiceQueryDto = {
      skip: parseInt(req.query.skip as string) || 0,
      limit: parseInt(req.query.limit as string) || 100,
      status: req.query.status as any,
      from_date: req.query.from_date ? new Date(req.query.from_date as string) : undefined,
      to_date: req.query.to_date ? new Date(req.query.to_date as string) : undefined,
      sort_by: req.query.sort_by as string,
      sort_order: req.query.sort_order as 'asc' | 'desc'
    };

    const invoices = await SubscriptionManagementService.findUserInvoices(userId, query);
    
    res.json({
      success: true,
      data: invoices,
      count: invoices.length
    });
  } catch (error) {
    next(error);
  }
}

export async function getInvoiceById(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user?.id || (req as any).user?._id;
    
    if (!userId) {
      return res.status(401).json({ 
        success: false,
        message: 'User not authenticated' 
      });
    }

    const invoice = await SubscriptionManagementService.findInvoiceById(req.params.id);
    
    if (!invoice) {
      return res.status(404).json({ 
        success: false,
        message: 'Invoice not found' 
      });
    }

    // Verify invoice belongs to user
    const subscription = await SubscriptionManagementService.getCurrentSubscription(userId);
    if (!subscription || invoice.user_subscription_id.toString() !== subscription._id.toString()) {
      return res.status(403).json({ 
        success: false,
        message: 'Access denied' 
      });
    }

    res.json({
      success: true,
      data: invoice
    });
  } catch (error) {
    next(error);
  }
}

// ==================== Admin/Analytics Controllers ====================

export async function getSubscriptionStats(req: Request, res: Response, next: NextFunction) {
  try {
    // This should be admin-only in production
    const stats = await SubscriptionManagementService.getSubscriptionStats();
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    next(error);
  }
}

export async function processExpiredSubscriptions(req: Request, res: Response, next: NextFunction) {
  try {
    // This should be admin-only or scheduled job
    const count = await SubscriptionManagementService.processExpiredSubscriptions();
    
    res.json({
      success: true,
      message: `Processed ${count} expired subscriptions`
    });
  } catch (error) {
    next(error);
  }
}

export async function getUpcomingRenewals(req: Request, res: Response, next: NextFunction) {
  try {
    // This should be admin-only
    const daysAhead = parseInt(req.query.days as string) || 7;
    const renewals = await SubscriptionManagementService.processUpcomingRenewals(daysAhead);
    
    res.json({
      success: true,
      data: renewals,
      count: renewals.length
    });
  } catch (error) {
    next(error);
  }
}