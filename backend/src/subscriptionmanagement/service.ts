import { Types } from 'mongoose';
import { 
  SubscriptionTier, 
  UserSubscription, 
  BillingInvoice,
  ISubscriptionTier,
  IUserSubscription,
  IBillingInvoice
} from './model';
import {
  CreateSubscriptionTierDto,
  UpdateSubscriptionTierDto,
  CreateUserSubscriptionDto,
  UpdateUserSubscriptionDto,
  CreateBillingInvoiceDto,
  UpdateBillingInvoiceDto,
  UpgradeSubscriptionDto,
  DowngradeSubscriptionDto,
  CancelSubscriptionDto,
  SubscriptionQueryDto,
  InvoiceQueryDto,
  PaginatedResponseDto,
  SubscriptionStatsDto,
  InvoiceStatsDto
} from './dto';

// Cross-module imports for User validation
import { User } from '../auth/model';

export class SubscriptionTierService {
  /**
   * Create a new subscription tier
   */
  static async create(data: CreateSubscriptionTierDto): Promise<ISubscriptionTier> {
    // Validate pricing logic
    if (data.yearly_price > data.monthly_price * 12) {
      throw new Error('Yearly price should not exceed monthly price * 12');
    }

    const tier = new SubscriptionTier(data);
    return await tier.save();
  }

  /**
   * Get all subscription tiers with optional filtering
   */
  static async findAll(
    skip = 0, 
    limit = 100, 
    activeOnly = false
  ): Promise<PaginatedResponseDto<ISubscriptionTier>> {
    const query = activeOnly ? { is_active: true } : {};
    
    const [data, total] = await Promise.all([
      SubscriptionTier.find(query)
        .sort({ monthly_price: 1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      SubscriptionTier.countDocuments(query)
    ]);

    return {
      data,
      total,
      skip,
      limit,
      hasMore: skip + data.length < total
    };
  }

  /**
   * Get active subscription tiers only
   */
  static async findActive(): Promise<ISubscriptionTier[]> {
    return await SubscriptionTier.find({ is_active: true })
      .sort({ monthly_price: 1 })
      .exec();
  }

  /**
   * Get subscription tier by ID
   */
  static async findById(id: string): Promise<ISubscriptionTier | null> {
    if (!Types.ObjectId.isValid(id)) {
      throw new Error('Invalid subscription tier ID');
    }
    return await SubscriptionTier.findById(id).exec();
  }

  /**
   * Update subscription tier
   */
  static async update(
    id: string, 
    data: UpdateSubscriptionTierDto
  ): Promise<ISubscriptionTier | null> {
    if (!Types.ObjectId.isValid(id)) {
      throw new Error('Invalid subscription tier ID');
    }

    // Validate pricing if both are provided
    if (data.yearly_price && data.monthly_price) {
      if (data.yearly_price > data.monthly_price * 12) {
        throw new Error('Yearly price should not exceed monthly price * 12');
      }
    }

    return await SubscriptionTier.findByIdAndUpdate(
      id, 
      { $set: data }, 
      { new: true, runValidators: true }
    ).exec();
  }

  /**
   * Soft delete (deactivate) subscription tier
   */
  static async deactivate(id: string): Promise<ISubscriptionTier | null> {
    if (!Types.ObjectId.isValid(id)) {
      throw new Error('Invalid subscription tier ID');
    }

    // Check if any active subscriptions use this tier
    const activeSubscriptions = await UserSubscription.countDocuments({
      subscription_tier_id: id,
      status: 'active'
    });

    if (activeSubscriptions > 0) {
      throw new Error(
        `Cannot deactivate tier: ${activeSubscriptions} active subscriptions exist`
      );
    }

    return await SubscriptionTier.findByIdAndUpdate(
      id,
      { $set: { is_active: false } },
      { new: true }
    ).exec();
  }

  /**
   * Hard delete subscription tier
   */
  static async delete(id: string): Promise<boolean> {
    if (!Types.ObjectId.isValid(id)) {
      throw new Error('Invalid subscription tier ID');
    }

    // Check if any subscriptions use this tier
    const subscriptionCount = await UserSubscription.countDocuments({
      subscription_tier_id: id
    });

    if (subscriptionCount > 0) {
      throw new Error(
        `Cannot delete tier: ${subscriptionCount} subscriptions exist`
      );
    }

    const result = await SubscriptionTier.findByIdAndDelete(id).exec();
    return result !== null;
  }
}

export class UserSubscriptionService {
  /**
   * Create a new user subscription
   */
  static async create(data: CreateUserSubscriptionDto): Promise<IUserSubscription> {
    // Validate user exists
    const userExists = await User.findById(data.user_id);
    if (!userExists) {
      throw new Error('User not found');
    }

    // Validate subscription tier exists and is active
    const tier = await SubscriptionTier.findById(data.subscription_tier_id);
    if (!tier) {
      throw new Error('Subscription tier not found');
    }
    if (!tier.is_active) {
      throw new Error('Subscription tier is not active');
    }

    // Check for existing active subscription
    const existingSubscription = await UserSubscription.findOne({
      user_id: data.user_id,
      status: 'active'
    });

    if (existingSubscription) {
      throw new Error('User already has an active subscription');
    }

    // Calculate dates and price
    const startDate = data.subscription_start_date || new Date();
    const price = data.billing_cycle === 'monthly' 
      ? tier.monthly_price 
      : tier.yearly_price;
    
    const endDate = new Date(startDate);
    const nextBillingDate = new Date(startDate);
    
    if (data.billing_cycle === 'monthly') {
      endDate.setMonth(endDate.getMonth() + 1);
      nextBillingDate.setMonth(nextBillingDate.getMonth() + 1);
    } else {
      endDate.setFullYear(endDate.getFullYear() + 1);
      nextBillingDate.setFullYear(nextBillingDate.getFullYear() + 1);
    }

    const subscription = new UserSubscription({
      user_id: data.user_id,
      subscription_tier_id: data.subscription_tier_id,
      billing_cycle: data.billing_cycle,
      subscription_start_date: startDate,
      subscription_end_date: endDate,
      next_billing_date: nextBillingDate,
      current_price: price,
      status: 'active'
    });

    const savedSubscription = await subscription.save();

    // Create initial invoice
    await BillingInvoiceService.create({
      user_subscription_id: savedSubscription._id,
      amount: price,
      currency: 'USD',
      invoice_date: startDate,
      due_date: new Date(startDate.getTime() + 7 * 24 * 60 * 60 * 1000), // 7 days
      payment_method: data.payment_method
    });

    return savedSubscription;
  }

  /**
   * Get user subscriptions with filtering
   */
  static async findAll(
    query: SubscriptionQueryDto
  ): Promise<PaginatedResponseDto<IUserSubscription>> {
    const filter: any = {};
    
    if (query.user_id) filter.user_id = query.user_id;
    if (query.status) filter.status = query.status;
    if (query.tier_id) filter.subscription_tier_id = query.tier_id;

    const skip = query.skip || 0;
    const limit = query.limit || 100;
    const sortField = query.sort_by || 'createdAt';
    const sortOrder = query.sort_order === 'asc' ? 1 : -1;

    const [data, total] = await Promise.all([
      UserSubscription.find(filter)
        .populate('subscription_tier_id')
        .sort({ [sortField]: sortOrder })
        .skip(skip)
        .limit(limit)
        .exec(),
      UserSubscription.countDocuments(filter)
    ]);

    return {
      data,
      total,
      skip,
      limit,
      hasMore: skip + data.length < total
    };
  }

  /**
   * Get current subscription for a user
   */
  static async findCurrentByUserId(userId: string): Promise<IUserSubscription | null> {
    if (!Types.ObjectId.isValid(userId)) {
      throw new Error('Invalid user ID');
    }

    return await UserSubscription.findOne({
      user_id: userId,
      status: 'active'
    })
      .populate('subscription_tier_id')
      .exec();
  }

  /**
   * Get subscription by ID
   */
  static async findById(id: string): Promise<IUserSubscription | null> {
    if (!Types.ObjectId.isValid(id)) {
      throw new Error('Invalid subscription ID');
    }

    return await UserSubscription.findById(id)
      .populate('subscription_tier_id')
      .exec();
  }

  /**
   * Update subscription
   */
  static async update(
    id: string, 
    data: UpdateUserSubscriptionDto
  ): Promise<IUserSubscription | null> {
    if (!Types.ObjectId.isValid(id)) {
      throw new Error('Invalid subscription ID');
    }

    // If changing tier, validate it exists and is active
    if (data.subscription_tier_id) {
      const tier = await SubscriptionTier.findById(data.subscription_tier_id);
      if (!tier) {
        throw new Error('Subscription tier not found');
      }
      if (!tier.is_active) {
        throw new Error('Subscription tier is not active');
      }
    }

    return await UserSubscription.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true }
    )
      .populate('subscription_tier_id')
      .exec();
  }

  /**
   * Upgrade subscription to a higher tier
   */
  static async upgrade(
    userId: string,
    upgradeData: UpgradeSubscriptionDto
  ): Promise<IUserSubscription> {
    // Get current subscription
    const currentSubscription = await this.findCurrentByUserId(userId);
    if (!currentSubscription) {
      throw new Error('No active subscription found');
    }

    // Get new tier
    const newTier = await SubscriptionTier.findById(upgradeData.new_tier_id);
    if (!newTier) {
      throw new Error('New subscription tier not found');
    }
    if (!newTier.is_active) {
      throw new Error('New subscription tier is not active');
    }

    // Get current tier for comparison
    const currentTier = await SubscriptionTier.findById(
      currentSubscription.subscription_tier_id
    );
    if (!currentTier) {
      throw new Error('Current subscription tier not found');
    }

    // Validate it's an upgrade (higher price)
    const billingCycle = upgradeData.billing_cycle || currentSubscription.billing_cycle;
    const currentPrice = billingCycle === 'monthly' 
      ? currentTier.monthly_price 
      : currentTier.yearly_price;
    const newPrice = billingCycle === 'monthly' 
      ? newTier.monthly_price 
      : newTier.yearly_price;

    if (newPrice <= currentPrice) {
      throw new Error('New tier must have a higher price for upgrade');
    }

    // Calculate prorated amount for immediate upgrade
    const effectiveDate = upgradeData.effective_date || new Date();
    const daysRemaining = Math.ceil(
      (currentSubscription.subscription_end_date.getTime() - effectiveDate.getTime()) 
      / (1000 * 60 * 60 * 24)
    );
    const totalDays = billingCycle === 'monthly' ? 30 : 365;
    const proratedCredit = (currentPrice / totalDays) * daysRemaining;
    const upgradeCharge = newPrice - proratedCredit;

    // Update subscription
    currentSubscription.subscription_tier_id = new Types.ObjectId(upgradeData.new_tier_id as string);
    currentSubscription.billing_cycle = billingCycle;
    currentSubscription.current_price = newPrice;
    
    // Recalculate end date from effective date
    const newEndDate = new Date(effectiveDate);
    if (billingCycle === 'monthly') {
      newEndDate.setMonth(newEndDate.getMonth() + 1);
    } else {
      newEndDate.setFullYear(newEndDate.getFullYear() + 1);
    }
    currentSubscription.subscription_end_date = newEndDate;
    currentSubscription.next_billing_date = newEndDate;

    const updatedSubscription = await currentSubscription.save();

    // Create upgrade invoice
    if (upgradeCharge > 0) {
      await BillingInvoiceService.create({
        user_subscription_id: updatedSubscription._id,
        amount: upgradeCharge,
        currency: 'USD',
        invoice_date: effectiveDate,
        due_date: new Date(effectiveDate.getTime() + 7 * 24 * 60 * 60 * 1000)
      });
    }

    return updatedSubscription;
  }

  /**
   * Downgrade subscription to a lower tier
   */
  static async downgrade(
    userId: string,
    downgradeData: DowngradeSubscriptionDto
  ): Promise<IUserSubscription> {
    // Get current subscription
    const currentSubscription = await this.findCurrentByUserId(userId);
    if (!currentSubscription) {
      throw new Error('No active subscription found');
    }

    // Get new tier
    const newTier = await SubscriptionTier.findById(downgradeData.new_tier_id);
    if (!newTier) {
      throw new Error('New subscription tier not found');
    }
    if (!newTier.is_active) {
      throw new Error('New subscription tier is not active');
    }

    // Get current tier for comparison
    const currentTier = await SubscriptionTier.findById(
      currentSubscription.subscription_tier_id
    );
    if (!currentTier) {
      throw new Error('Current subscription tier not found');
    }

    // Validate it's a downgrade (lower price)
    const billingCycle = downgradeData.billing_cycle || currentSubscription.billing_cycle;
    const currentPrice = billingCycle === 'monthly' 
      ? currentTier.monthly_price 
      : currentTier.yearly_price;
    const newPrice = billingCycle === 'monthly' 
      ? newTier.monthly_price 
      : newTier.yearly_price;

    if (newPrice >= currentPrice) {
      throw new Error('New tier must have a lower price for downgrade');
    }

    // Downgrade takes effect at end of current billing period
    const effectiveDate = downgradeData.effective_date 
      || currentSubscription.subscription_end_date;

    // Schedule the downgrade
    currentSubscription.subscription_tier_id = new Types.ObjectId(downgradeData.new_tier_id as string);
    currentSubscription.billing_cycle = billingCycle;
    currentSubscription.current_price = newPrice;
    
    // Calculate new end date from effective date
    const newEndDate = new Date(effectiveDate);
    if (billingCycle === 'monthly') {
      newEndDate.setMonth(newEndDate.getMonth() + 1);
    } else {
      newEndDate.setFullYear(newEndDate.getFullYear() + 1);
    }
    currentSubscription.subscription_end_date = newEndDate;
    currentSubscription.next_billing_date = newEndDate;

    return await currentSubscription.save();
  }

  /**
   * Cancel subscription
   */
  static async cancel(
    userId: string,
    cancelData: CancelSubscriptionDto
  ): Promise<IUserSubscription> {
    const subscription = await this.findCurrentByUserId(userId);
    if (!subscription) {
      throw new Error('No active subscription found');
    }

    if (cancelData.cancel_immediately) {
      subscription.status = 'cancelled';
      subscription.subscription_end_date = new Date();
    } else {
      // Cancel at end of billing period
      subscription.status = 'cancelled';
    }

    return await subscription.save();
  }

  /**
   * Get subscription statistics
   */
  static async getStats(): Promise<SubscriptionStatsDto> {
    const [statusCounts, revenueData] = await Promise.all([
      UserSubscription.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 }
          }
        }
      ]),
      UserSubscription.aggregate([
        {
          $match: { status: 'active' }
        },
        {
          $group: {
            _id: '$billing_cycle',
            total: { $sum: '$current_price' }
          }
        }
      ])
    ]);

    const stats: any = {
      total_subscriptions: 0,
      active_subscriptions: 0,
      cancelled_subscriptions: 0,
      expired_subscriptions: 0,
      pending_subscriptions: 0,
      total_revenue: 0,
      monthly_revenue: 0,
      yearly_revenue: 0
    };

    statusCounts.forEach(item => {
      stats.total_subscriptions += item.count;
      stats[`${item._id}_subscriptions`] = item.count;
    });

    revenueData.forEach(item => {
      if (item._id === 'monthly') {
        stats.monthly_revenue = item.total;
      } else if (item._id === 'yearly') {
        stats.yearly_revenue = item.total;
      }
    });

    stats.total_revenue = stats.monthly_revenue + stats.yearly_revenue;

    return stats;
  }

  /**
   * Process expired subscriptions (background job)
   */
  static async processExpiredSubscriptions(): Promise<number> {
    const now = new Date();
    const result = await UserSubscription.updateMany(
      {
        status: 'active',
        subscription_end_date: { $lt: now }
      },
      {
        $set: { status: 'expired' }
      }
    );

    return result.modifiedCount;
  }
}

export class BillingInvoiceService {
  /**
   * Create a new billing invoice
   */
  static async create(data: CreateBillingInvoiceDto): Promise<IBillingInvoice> {
    // Validate subscription exists
    const subscription = await UserSubscription.findById(data.user_subscription_id);
    if (!subscription) {
      throw new Error('User subscription not found');
    }

    const invoice = new BillingInvoice({
      ...data,
      currency: data.currency || 'USD',
      invoice_date: data.invoice_date || new Date(),
      status: 'pending'
    });

    return await invoice.save();
  }

  /**
   * Get invoices with filtering
   */
  static async findAll(
    query: InvoiceQueryDto
  ): Promise<PaginatedResponseDto<IBillingInvoice>> {
    const filter: any = {};
    
    if (query.user_subscription_id) {
      filter.user_subscription_id = query.user_subscription_id;
    }
    if (query.status) {
      filter.status = query.status;
    }
    if (query.from_date || query.to_date) {
      filter.invoice_date = {};
      if (query.from_date) filter.invoice_date.$gte = query.from_date;
      if (query.to_date) filter.invoice_date.$lte = query.to_date;
    }

    const skip = query.skip || 0;
    const limit = query.limit || 100;
    const sortField = query.sort_by || 'invoice_date';
    const sortOrder = query.sort_order === 'asc' ? 1 : -1;

    const [data, total] = await Promise.all([
      BillingInvoice.find(filter)
        .populate({
          path: 'user_subscription_id',
          populate: { path: 'subscription_tier_id' }
        })
        .sort({ [sortField]: sortOrder })
        .skip(skip)
        .limit(limit)
        .exec(),
      BillingInvoice.countDocuments(filter)
    ]);

    return {
      data,
      total,
      skip,
      limit,
      hasMore: skip + data.length < total
    };
  }

  /**
   * Get invoices for a user
   */
  static async findByUserId(userId: string): Promise<IBillingInvoice[]> {
    if (!Types.ObjectId.isValid(userId)) {
      throw new Error('Invalid user ID');
    }

    // First get user's subscriptions
    const subscriptions = await UserSubscription.find({ user_id: userId });
    const subscriptionIds = subscriptions.map(s => s._id);

    return await BillingInvoice.find({
      user_subscription_id: { $in: subscriptionIds }
    })
      .sort({ invoice_date: -1 })
      .exec();
  }

  /**
   * Get invoice by ID
   */
  static async findById(id: string): Promise<IBillingInvoice | null> {
    if (!Types.ObjectId.isValid(id)) {
      throw new Error('Invalid invoice ID');
    }

    return await BillingInvoice.findById(id)
      .populate({
        path: 'user_subscription_id',
        populate: { path: 'subscription_tier_id' }
      })
      .exec();
  }

  /**
   * Update invoice
   */
  static async update(
    id: string, 
    data: UpdateBillingInvoiceDto
  ): Promise<IBillingInvoice | null> {
    if (!Types.ObjectId.isValid(id)) {
      throw new Error('Invalid invoice ID');
    }

    return await BillingInvoice.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true }
    ).exec();
  }

  /**
   * Mark invoice as paid
   */
  static async markAsPaid(
    id: string,
    paymentMethod?: string
  ): Promise<IBillingInvoice | null> {
    if (!Types.ObjectId.isValid(id)) {
      throw new Error('Invalid invoice ID');
    }

    return await BillingInvoice.findByIdAndUpdate(
      id,
      {
        $set: {
          status: 'paid',
          paid_date: new Date(),
          payment_method: paymentMethod
        }
      },
      { new: true }
    ).exec();
  }

  /**
   * Get invoice statistics
   */
  static async getStats(): Promise<InvoiceStatsDto> {
    const now = new Date();
    
    const [statusCounts, amounts, overdueCount] = await Promise.all([
      BillingInvoice.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 }
          }
        }
      ]),
      BillingInvoice.aggregate([
        {
          $group: {
            _id: '$status',
            total: { $sum: '$amount' }
          }
        }
      ]),
      BillingInvoice.countDocuments({
        status: 'pending',
        due_date: { $lt: now }
      })
    ]);

    const stats: any = {
      total_invoices: 0,
      paid_invoices: 0,
      pending_invoices: 0,
      failed_invoices: 0,
      overdue_invoices: overdueCount,
      total_amount: 0,
      paid_amount: 0,
      pending_amount: 0
    };

    statusCounts.forEach(item => {
      stats.total_invoices += item.count;
      stats[`${item._id}_invoices`] = item.count;
    });

    amounts.forEach(item => {
      stats.total_amount += item.total;
      stats[`${item._id}_amount`] = item.total;
    });

    return stats;
  }

  /**
   * Delete invoice
   */
  static async delete(id: string): Promise<boolean> {
    if (!Types.ObjectId.isValid(id)) {
      throw new Error('Invalid invoice ID');
    }

    // Only allow deletion of pending invoices
    const invoice = await BillingInvoice.findById(id);
    if (!invoice) {
      throw new Error('Invoice not found');
    }

    if (invoice.status !== 'pending') {
      throw new Error('Can only delete pending invoices');
    }

    const result = await BillingInvoice.findByIdAndDelete(id).exec();
    return result !== null;
  }
}