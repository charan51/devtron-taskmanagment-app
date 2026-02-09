import { Types } from 'mongoose';
import { SubscriptionTier, ISubscriptionTier } from './model';
import { UserSubscription, IUserSubscription } from './model';
import { BillingInvoice, IBillingInvoice } from './model';
import {
  CreateSubscriptionTierDto,
  UpdateSubscriptionTierDto,
  CreateUserSubscriptionDto,
  UpdateUserSubscriptionDto,
  CreateBillingInvoiceDto,
  UpdateBillingInvoiceDto,
  SubscribeDto,
  UpgradeSubscriptionDto,
  DowngradeSubscriptionDto,
  CancelSubscriptionDto,
  SubscriptionQueryDto,
  InvoiceQueryDto,
  SubscriptionStatsDto
} from './dto';

// Import User model for validation
import { User } from '../auth/model';

export class SubscriptionManagementService {
  // ==================== SubscriptionTier Methods ====================

  static async createTier(data: CreateSubscriptionTierDto): Promise<ISubscriptionTier> {
    // Validate pricing
    if (data.monthly_price < 0 || data.yearly_price < 0) {
      throw new Error('Prices must be non-negative');
    }

    // Validate yearly price is typically less than 12x monthly
    if (data.yearly_price > data.monthly_price * 12) {
      throw new Error('Yearly price should not exceed 12 times monthly price');
    }

    // Check for duplicate tier name
    const existing = await SubscriptionTier.findOne({ name: data.name });
    if (existing) {
      throw new Error(`Subscription tier with name '${data.name}' already exists`);
    }

    const tier = new SubscriptionTier({
      ...data,
      is_active: data.is_active !== undefined ? data.is_active : true
    });

    return await tier.save();
  }

  static async findAllTiers(query: SubscriptionQueryDto = {}): Promise<ISubscriptionTier[]> {
    const { skip = 0, limit = 100, is_active, sort_by = 'monthly_price', sort_order = 'asc' } = query;
    
    const filter: any = {};
    if (is_active !== undefined) {
      filter.is_active = is_active;
    }

    const sortOrder = sort_order === 'desc' ? -1 : 1;
    const sortField = sort_by || 'monthly_price';

    return await SubscriptionTier.find(filter)
      .sort({ [sortField]: sortOrder })
      .skip(skip)
      .limit(limit)
      .exec();
  }

  static async findTierById(id: string): Promise<ISubscriptionTier | null> {
    if (!Types.ObjectId.isValid(id)) {
      throw new Error('Invalid tier ID format');
    }
    return await SubscriptionTier.findById(id).exec();
  }

  static async updateTier(id: string, data: UpdateSubscriptionTierDto): Promise<ISubscriptionTier | null> {
    if (!Types.ObjectId.isValid(id)) {
      throw new Error('Invalid tier ID format');
    }

    // Validate pricing if provided
    if (data.monthly_price !== undefined && data.monthly_price < 0) {
      throw new Error('Monthly price must be non-negative');
    }
    if (data.yearly_price !== undefined && data.yearly_price < 0) {
      throw new Error('Yearly price must be non-negative');
    }

    // Check for duplicate name if updating
    if (data.name) {
      const existing = await SubscriptionTier.findOne({ 
        name: data.name,
        _id: { $ne: id }
      });
      if (existing) {
        throw new Error(`Subscription tier with name '${data.name}' already exists`);
      }
    }

    return await SubscriptionTier.findByIdAndUpdate(id, data, { new: true }).exec();
  }

  static async deleteTier(id: string): Promise<boolean> {
    if (!Types.ObjectId.isValid(id)) {
      throw new Error('Invalid tier ID format');
    }

    // Check if tier has active subscriptions
    const activeSubscriptions = await UserSubscription.countDocuments({
      subscription_tier_id: id,
      status: 'active'
    });

    if (activeSubscriptions > 0) {
      throw new Error('Cannot delete tier with active subscriptions. Deactivate it instead.');
    }

    const result = await SubscriptionTier.findByIdAndDelete(id).exec();
    return result !== null;
  }

  // ==================== UserSubscription Methods ====================

  static async subscribe(userId: string, data: SubscribeDto): Promise<IUserSubscription> {
    // Validate user exists
    if (!Types.ObjectId.isValid(userId)) {
      throw new Error('Invalid user ID format');
    }

    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Check for existing active subscription
    const existingSubscription = await UserSubscription.findOne({
      user_id: userId,
      status: 'active'
    });

    if (existingSubscription) {
      throw new Error('User already has an active subscription');
    }

    // Validate tier exists and is active
    if (!Types.ObjectId.isValid(data.subscription_tier_id)) {
      throw new Error('Invalid subscription tier ID format');
    }

    const tier = await SubscriptionTier.findById(data.subscription_tier_id);
    if (!tier) {
      throw new Error('Subscription tier not found');
    }

    if (!tier.is_active) {
      throw new Error('Subscription tier is not active');
    }

    // Calculate dates and price
    const startDate = new Date();
    const endDate = new Date(startDate);
    const nextBillingDate = new Date(startDate);
    
    if (data.billing_cycle === 'yearly') {
      endDate.setFullYear(endDate.getFullYear() + 1);
      nextBillingDate.setFullYear(nextBillingDate.getFullYear() + 1);
    } else {
      endDate.setMonth(endDate.getMonth() + 1);
      nextBillingDate.setMonth(nextBillingDate.getMonth() + 1);
    }

    const currentPrice = data.billing_cycle === 'yearly' ? tier.yearly_price : tier.monthly_price;

    // Create subscription
    const subscription = new UserSubscription({
      user_id: userId,
      subscription_tier_id: data.subscription_tier_id,
      billing_cycle: data.billing_cycle,
      subscription_start_date: startDate,
      subscription_end_date: endDate,
      next_billing_date: nextBillingDate,
      current_price: currentPrice,
      status: 'active'
    });

    const savedSubscription = await subscription.save();

    // Create initial invoice
    await this.createInvoice({
      user_subscription_id: savedSubscription._id.toString(),
      amount: currentPrice,
      currency: 'USD',
      due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      payment_method: data.payment_method
    });

    return savedSubscription;
  }

  static async getCurrentSubscription(userId: string): Promise<IUserSubscription | null> {
    if (!Types.ObjectId.isValid(userId)) {
      throw new Error('Invalid user ID format');
    }

    return await UserSubscription.findOne({
      user_id: userId,
      status: 'active'
    })
    .populate('subscription_tier_id')
    .exec();
  }

  static async upgradeSubscription(userId: string, data: UpgradeSubscriptionDto): Promise<IUserSubscription> {
    // Get current subscription
    const currentSubscription = await this.getCurrentSubscription(userId);
    if (!currentSubscription) {
      throw new Error('No active subscription found');
    }

    // Validate new tier
    if (!Types.ObjectId.isValid(data.new_tier_id)) {
      throw new Error('Invalid tier ID format');
    }

    const newTier = await SubscriptionTier.findById(data.new_tier_id);
    if (!newTier) {
      throw new Error('New subscription tier not found');
    }

    if (!newTier.is_active) {
      throw new Error('New subscription tier is not active');
    }

    // Get current tier for comparison
    const currentTier = await SubscriptionTier.findById(currentSubscription.subscription_tier_id);
    if (!currentTier) {
      throw new Error('Current subscription tier not found');
    }

    // Validate it's actually an upgrade
    const billingCycle = data.billing_cycle || currentSubscription.billing_cycle;
    const currentPrice = billingCycle === 'yearly' ? currentTier.yearly_price : currentTier.monthly_price;
    const newPrice = billingCycle === 'yearly' ? newTier.yearly_price : newTier.monthly_price;

    if (newPrice <= currentPrice) {
      throw new Error('New tier must have a higher price for upgrade');
    }

    // Calculate prorated amount for immediate upgrade
    const now = new Date();
    const daysRemaining = Math.ceil(
      (currentSubscription.subscription_end_date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    );
    const totalDays = billingCycle === 'yearly' ? 365 : 30;
    const proratedCredit = (currentSubscription.current_price / totalDays) * daysRemaining;
    const upgradeCharge = newPrice - proratedCredit;

    // Update subscription
    currentSubscription.subscription_tier_id = new Types.ObjectId(data.new_tier_id);
    currentSubscription.billing_cycle = billingCycle;
    currentSubscription.current_price = newPrice;
    
    const saved = await currentSubscription.save();

    // Create invoice for upgrade charge
    if (upgradeCharge > 0) {
      await this.createInvoice({
        user_subscription_id: saved._id.toString(),
        amount: upgradeCharge,
        currency: 'USD',
        due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      });
    }

    return saved;
  }

  static async downgradeSubscription(userId: string, data: DowngradeSubscriptionDto): Promise<IUserSubscription> {
    // Get current subscription
    const currentSubscription = await this.getCurrentSubscription(userId);
    if (!currentSubscription) {
      throw new Error('No active subscription found');
    }

    // Validate new tier
    if (!Types.ObjectId.isValid(data.new_tier_id)) {
      throw new Error('Invalid tier ID format');
    }

    const newTier = await SubscriptionTier.findById(data.new_tier_id);
    if (!newTier) {
      throw new Error('New subscription tier not found');
    }

    if (!newTier.is_active) {
      throw new Error('New subscription tier is not active');
    }

    // Get current tier for comparison
    const currentTier = await SubscriptionTier.findById(currentSubscription.subscription_tier_id);
    if (!currentTier) {
      throw new Error('Current subscription tier not found');
    }

    // Validate it's actually a downgrade
    const currentPrice = currentSubscription.billing_cycle === 'yearly' 
      ? currentTier.yearly_price 
      : currentTier.monthly_price;
    const newPrice = currentSubscription.billing_cycle === 'yearly' 
      ? newTier.yearly_price 
      : newTier.monthly_price;

    if (newPrice >= currentPrice) {
      throw new Error('New tier must have a lower price for downgrade');
    }

    // Downgrade takes effect at end of current billing period
    const effectiveDate = data.effective_date || currentSubscription.subscription_end_date;
    
    // For immediate downgrade, update now
    if (effectiveDate <= new Date()) {
      currentSubscription.subscription_tier_id = new Types.ObjectId(data.new_tier_id);
      currentSubscription.current_price = newPrice;
      return await currentSubscription.save();
    }

    // For future downgrade, keep current subscription but mark for change
    // In production, you'd want a separate "pending_changes" field
    return currentSubscription;
  }

  static async cancelSubscription(userId: string, data: CancelSubscriptionDto = {}): Promise<IUserSubscription> {
    const subscription = await this.getCurrentSubscription(userId);
    if (!subscription) {
      throw new Error('No active subscription found');
    }

    if (data.immediate) {
      // Cancel immediately
      subscription.status = 'cancelled';
      subscription.subscription_end_date = new Date();
    } else {
      // Cancel at end of billing period
      subscription.status = 'cancelled';
      // Keep end date as is - subscription remains active until then
    }

    return await subscription.save();
  }

  static async findUserSubscriptions(userId: string): Promise<IUserSubscription[]> {
    if (!Types.ObjectId.isValid(userId)) {
      throw new Error('Invalid user ID format');
    }

    return await UserSubscription.find({ user_id: userId })
      .populate('subscription_tier_id')
      .sort({ createdAt: -1 })
      .exec();
  }

  // ==================== BillingInvoice Methods ====================

  static async createInvoice(data: CreateBillingInvoiceDto): Promise<IBillingInvoice> {
    // Validate subscription exists
    if (!Types.ObjectId.isValid(data.user_subscription_id)) {
      throw new Error('Invalid subscription ID format');
    }

    const subscription = await UserSubscription.findById(data.user_subscription_id);
    if (!subscription) {
      throw new Error('Subscription not found');
    }

    const invoice = new BillingInvoice({
      user_subscription_id: data.user_subscription_id,
      amount: data.amount,
      currency: data.currency || 'USD',
      status: 'pending',
      invoice_date: data.invoice_date || new Date(),
      due_date: data.due_date,
      payment_method: data.payment_method
    });

    return await invoice.save();
  }

  static async findUserInvoices(userId: string, query: InvoiceQueryDto = {}): Promise<IBillingInvoice[]> {
    if (!Types.ObjectId.isValid(userId)) {
      throw new Error('Invalid user ID format');
    }

    // Get user's subscriptions
    const subscriptions = await UserSubscription.find({ user_id: userId }).select('_id');
    const subscriptionIds = subscriptions.map(s => s._id);

    const { skip = 0, limit = 100, status, from_date, to_date, sort_by = 'invoice_date', sort_order = 'desc' } = query;
    
    const filter: any = {
      user_subscription_id: { $in: subscriptionIds }
    };

    if (status) {
      filter.status = status;
    }

    if (from_date || to_date) {
      filter.invoice_date = {};
      if (from_date) filter.invoice_date.$gte = from_date;
      if (to_date) filter.invoice_date.$lte = to_date;
    }

    const sortOrder = sort_order === 'desc' ? -1 : 1;
    const sortField = sort_by || 'invoice_date';

    return await BillingInvoice.find(filter)
      .sort({ [sortField]: sortOrder })
      .skip(skip)
      .limit(limit)
      .populate('user_subscription_id')
      .exec();
  }

  static async findInvoiceById(id: string): Promise<IBillingInvoice | null> {
    if (!Types.ObjectId.isValid(id)) {
      throw new Error('Invalid invoice ID format');
    }
    return await BillingInvoice.findById(id)
      .populate('user_subscription_id')
      .exec();
  }

  static async updateInvoice(id: string, data: UpdateBillingInvoiceDto): Promise<IBillingInvoice | null> {
    if (!Types.ObjectId.isValid(id)) {
      throw new Error('Invalid invoice ID format');
    }

    // If marking as paid, set paid_date
    if (data.status === 'paid' && !data.paid_date) {
      data.paid_date = new Date();
    }

    return await BillingInvoice.findByIdAndUpdate(id, data, { new: true }).exec();
  }

  // ==================== Statistics & Analytics ====================

  static async getSubscriptionStats(): Promise<SubscriptionStatsDto> {
    const [totalCount, statusCounts, tierStats] = await Promise.all([
      UserSubscription.countDocuments(),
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
          $lookup: {
            from: 'subscription_tiers',
            localField: 'subscription_tier_id',
            foreignField: '_id',
            as: 'tier'
          }
        },
        {
          $unwind: '$tier'
        },
        {
          $group: {
            _id: '$tier.name',
            count: { $sum: 1 },
            revenue: { $sum: '$current_price' }
          }
        }
      ])
    ]);

    const statusMap = statusCounts.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {} as Record<string, number>);

    // Calculate monthly and yearly revenue
    const activeSubscriptions = await UserSubscription.find({ status: 'active' });
    let monthlyRevenue = 0;
    let yearlyRevenue = 0;

    for (const sub of activeSubscriptions) {
      if (sub.billing_cycle === 'monthly') {
        monthlyRevenue += sub.current_price;
        yearlyRevenue += sub.current_price * 12;
      } else {
        yearlyRevenue += sub.current_price;
        monthlyRevenue += sub.current_price / 12;
      }
    }

    return {
      total_subscriptions: totalCount,
      active_subscriptions: statusMap['active'] || 0,
      cancelled_subscriptions: statusMap['cancelled'] || 0,
      expired_subscriptions: statusMap['expired'] || 0,
      monthly_revenue: Math.round(monthlyRevenue * 100) / 100,
      yearly_revenue: Math.round(yearlyRevenue * 100) / 100,
      tier_distribution: tierStats.map(t => ({
        tier_name: t._id,
        count: t.count,
        revenue: Math.round(t.revenue * 100) / 100
      }))
    };
  }

  // ==================== Helper Methods ====================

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

  static async processUpcomingRenewals(daysAhead: number = 7): Promise<IUserSubscription[]> {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + daysAhead);

    return await UserSubscription.find({
      status: 'active',
      next_billing_date: { $lte: futureDate, $gte: new Date() }
    })
    .populate('user_id')
    .populate('subscription_tier_id')
    .exec();
  }
}