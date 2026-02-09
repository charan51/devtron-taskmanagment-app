import mongoose, { Schema, Document, Types } from 'mongoose';

// SubscriptionTier Interface
export interface ISubscriptionTier extends Document {
  name: string;
  description: string;
  monthly_price: number;
  yearly_price: number;
  max_api_calls: number;
  max_users: number;
  max_reports: number;
  includes_analytics: boolean;
  includes_webhooks: boolean;
  is_active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// SubscriptionTier Schema
const SubscriptionTierSchema = new Schema<ISubscriptionTier>({
  name: { 
    type: String, 
    required: true,
    unique: true,
    trim: true,
    index: true
  },
  description: { 
    type: String, 
    required: true 
  },
  monthly_price: { 
    type: Number, 
    required: true,
    min: 0
  },
  yearly_price: { 
    type: Number, 
    required: true,
    min: 0
  },
  max_api_calls: { 
    type: Number, 
    required: true,
    min: 0
  },
  max_users: { 
    type: Number, 
    required: true,
    min: 1
  },
  max_reports: { 
    type: Number, 
    required: true,
    min: 0
  },
  includes_analytics: { 
    type: Boolean, 
    required: true,
    default: false
  },
  includes_webhooks: { 
    type: Boolean, 
    required: true,
    default: false
  },
  is_active: { 
    type: Boolean, 
    required: true,
    default: true,
    index: true
  }
}, { 
  timestamps: true,
  collection: 'subscription_tiers'
});

// Indexes for performance
SubscriptionTierSchema.index({ is_active: 1, monthly_price: 1 });
SubscriptionTierSchema.index({ is_active: 1, yearly_price: 1 });

export const SubscriptionTier = mongoose.model<ISubscriptionTier>('SubscriptionTier', SubscriptionTierSchema);

// UserSubscription Interface
export interface IUserSubscription extends Document {
  user_id: Types.ObjectId;
  subscription_tier_id: Types.ObjectId;
  billing_cycle: 'monthly' | 'yearly';
  subscription_start_date: Date;
  subscription_end_date: Date;
  next_billing_date: Date;
  current_price: number;
  status: 'active' | 'cancelled' | 'expired' | 'pending' | 'suspended';
  createdAt: Date;
  updatedAt: Date;
}

// UserSubscription Schema
const UserSubscriptionSchema = new Schema<IUserSubscription>({
  user_id: { 
    type: Schema.Types.ObjectId, 
    ref: 'User',
    required: true,
    index: true
  },
  subscription_tier_id: { 
    type: Schema.Types.ObjectId, 
    ref: 'SubscriptionTier',
    required: true,
    index: true
  },
  billing_cycle: { 
    type: String, 
    required: true,
    enum: ['monthly', 'yearly'],
    default: 'monthly'
  },
  subscription_start_date: { 
    type: Date, 
    required: true,
    default: Date.now
  },
  subscription_end_date: { 
    type: Date, 
    required: true
  },
  next_billing_date: { 
    type: Date, 
    required: true
  },
  current_price: { 
    type: Number, 
    required: true,
    min: 0
  },
  status: { 
    type: String, 
    required: true,
    enum: ['active', 'cancelled', 'expired', 'pending', 'suspended'],
    default: 'active',
    index: true
  }
}, { 
  timestamps: true,
  collection: 'user_subscriptions'
});

// Compound indexes for common queries
UserSubscriptionSchema.index({ user_id: 1, status: 1 });
UserSubscriptionSchema.index({ subscription_tier_id: 1, status: 1 });
UserSubscriptionSchema.index({ next_billing_date: 1, status: 1 });
UserSubscriptionSchema.index({ subscription_end_date: 1, status: 1 });

// Ensure one active subscription per user
UserSubscriptionSchema.index(
  { user_id: 1, status: 1 },
  { 
    unique: true,
    partialFilterExpression: { status: 'active' }
  }
);

export const UserSubscription = mongoose.model<IUserSubscription>('UserSubscription', UserSubscriptionSchema);

// BillingInvoice Interface
export interface IBillingInvoice extends Document {
  user_subscription_id: Types.ObjectId;
  amount: number;
  currency: string;
  status: 'pending' | 'paid' | 'failed' | 'refunded' | 'cancelled';
  invoice_date: Date;
  due_date: Date;
  paid_date?: Date;
  payment_method?: string;
  createdAt: Date;
}

// BillingInvoice Schema
const BillingInvoiceSchema = new Schema<IBillingInvoice>({
  user_subscription_id: { 
    type: Schema.Types.ObjectId, 
    ref: 'UserSubscription',
    required: true,
    index: true
  },
  amount: { 
    type: Number, 
    required: true,
    min: 0
  },
  currency: { 
    type: String, 
    required: true,
    default: 'USD',
    uppercase: true,
    trim: true
  },
  status: { 
    type: String, 
    required: true,
    enum: ['pending', 'paid', 'failed', 'refunded', 'cancelled'],
    default: 'pending',
    index: true
  },
  invoice_date: { 
    type: Date, 
    required: true,
    default: Date.now
  },
  due_date: { 
    type: Date, 
    required: true
  },
  paid_date: { 
    type: Date
  },
  payment_method: { 
    type: String,
    trim: true
  }
}, { 
  timestamps: { createdAt: true, updatedAt: false },
  collection: 'billing_invoices'
});

// Indexes for invoice queries
BillingInvoiceSchema.index({ user_subscription_id: 1, invoice_date: -1 });
BillingInvoiceSchema.index({ status: 1, due_date: 1 });
BillingInvoiceSchema.index({ invoice_date: -1 });

export const BillingInvoice = mongoose.model<IBillingInvoice>('BillingInvoice', BillingInvoiceSchema);