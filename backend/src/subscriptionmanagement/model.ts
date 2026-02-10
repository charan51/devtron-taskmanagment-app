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
const SubscriptionTierSchema = new Schema<ISubscriptionTier>(
  {
    name: { 
      type: String, 
      required: [true, 'Subscription tier name is required'],
      unique: true,
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters']
    },
    description: { 
      type: String, 
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters']
    },
    monthly_price: { 
      type: Number, 
      required: [true, 'Monthly price is required'],
      min: [0, 'Monthly price cannot be negative']
    },
    yearly_price: { 
      type: Number, 
      required: [true, 'Yearly price is required'],
      min: [0, 'Yearly price cannot be negative']
    },
    max_api_calls: { 
      type: Number, 
      required: [true, 'Max API calls is required'],
      min: [0, 'Max API calls cannot be negative']
    },
    max_users: { 
      type: Number, 
      required: [true, 'Max users is required'],
      min: [1, 'Max users must be at least 1']
    },
    max_reports: { 
      type: Number, 
      required: [true, 'Max reports is required'],
      min: [0, 'Max reports cannot be negative']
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
      default: true
    }
  },
  { 
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Indexes
SubscriptionTierSchema.index({ name: 1 });
SubscriptionTierSchema.index({ is_active: 1 });
SubscriptionTierSchema.index({ monthly_price: 1 });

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
const UserSubscriptionSchema = new Schema<IUserSubscription>(
  {
    user_id: { 
      type: Schema.Types.ObjectId, 
      ref: 'User',
      required: [true, 'User ID is required'],
      index: true
    },
    subscription_tier_id: { 
      type: Schema.Types.ObjectId, 
      ref: 'SubscriptionTier',
      required: [true, 'Subscription tier ID is required'],
      index: true
    },
    billing_cycle: { 
      type: String, 
      required: [true, 'Billing cycle is required'],
      enum: {
        values: ['monthly', 'yearly'],
        message: 'Billing cycle must be either monthly or yearly'
      }
    },
    subscription_start_date: { 
      type: Date, 
      required: [true, 'Subscription start date is required']
    },
    subscription_end_date: { 
      type: Date, 
      required: [true, 'Subscription end date is required']
    },
    next_billing_date: { 
      type: Date, 
      required: [true, 'Next billing date is required']
    },
    current_price: { 
      type: Number, 
      required: [true, 'Current price is required'],
      min: [0, 'Current price cannot be negative']
    },
    status: { 
      type: String, 
      required: [true, 'Status is required'],
      enum: {
        values: ['active', 'cancelled', 'expired', 'pending', 'suspended'],
        message: 'Invalid subscription status'
      },
      default: 'pending',
      index: true
    }
  },
  { 
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Indexes
UserSubscriptionSchema.index({ user_id: 1, status: 1 });
UserSubscriptionSchema.index({ subscription_tier_id: 1 });
UserSubscriptionSchema.index({ next_billing_date: 1 });
UserSubscriptionSchema.index({ subscription_end_date: 1 });

// Validation: end date must be after start date
UserSubscriptionSchema.pre('save', function(next) {
  if (this.subscription_end_date <= this.subscription_start_date) {
    next(new Error('Subscription end date must be after start date'));
  } else {
    next();
  }
});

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
  updatedAt: Date;
}

// BillingInvoice Schema
const BillingInvoiceSchema = new Schema<IBillingInvoice>(
  {
    user_subscription_id: { 
      type: Schema.Types.ObjectId, 
      ref: 'UserSubscription',
      required: [true, 'User subscription ID is required'],
      index: true
    },
    amount: { 
      type: Number, 
      required: [true, 'Amount is required'],
      min: [0, 'Amount cannot be negative']
    },
    currency: { 
      type: String, 
      required: [true, 'Currency is required'],
      default: 'USD',
      uppercase: true,
      trim: true,
      minlength: [3, 'Currency code must be 3 characters'],
      maxlength: [3, 'Currency code must be 3 characters']
    },
    status: { 
      type: String, 
      required: [true, 'Status is required'],
      enum: {
        values: ['pending', 'paid', 'failed', 'refunded', 'cancelled'],
        message: 'Invalid invoice status'
      },
      default: 'pending',
      index: true
    },
    invoice_date: { 
      type: Date, 
      required: [true, 'Invoice date is required'],
      default: Date.now
    },
    due_date: { 
      type: Date, 
      required: [true, 'Due date is required']
    },
    paid_date: { 
      type: Date,
      default: null
    },
    payment_method: { 
      type: String,
      trim: true,
      maxlength: [50, 'Payment method cannot exceed 50 characters']
    }
  },
  { 
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Indexes
BillingInvoiceSchema.index({ user_subscription_id: 1, status: 1 });
BillingInvoiceSchema.index({ invoice_date: -1 });
BillingInvoiceSchema.index({ due_date: 1 });
BillingInvoiceSchema.index({ status: 1, due_date: 1 });

// Validation: due date must be after invoice date
BillingInvoiceSchema.pre('save', function(next) {
  if (this.due_date < this.invoice_date) {
    next(new Error('Due date must be after invoice date'));
  } else {
    next();
  }
});

// Validation: paid_date should only be set when status is 'paid'
BillingInvoiceSchema.pre('save', function(next) {
  if (this.status === 'paid' && !this.paid_date) {
    this.paid_date = new Date();
  }
  next();
});

// Export Models
export const SubscriptionTier = mongoose.model<ISubscriptionTier>('SubscriptionTier', SubscriptionTierSchema);
export const UserSubscription = mongoose.model<IUserSubscription>('UserSubscription', UserSubscriptionSchema);
export const BillingInvoice = mongoose.model<IBillingInvoice>('BillingInvoice', BillingInvoiceSchema);