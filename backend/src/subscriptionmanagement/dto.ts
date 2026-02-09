import { Types } from 'mongoose';

// SubscriptionTier DTOs
export interface CreateSubscriptionTierDto {
  name: string;
  description: string;
  monthly_price: number;
  yearly_price: number;
  max_api_calls: number;
  max_users: number;
  max_reports: number;
  includes_analytics: boolean;
  includes_webhooks: boolean;
  is_active?: boolean;
}

export interface UpdateSubscriptionTierDto {
  name?: string;
  description?: string;
  monthly_price?: number;
  yearly_price?: number;
  max_api_calls?: number;
  max_users?: number;
  max_reports?: number;
  includes_analytics?: boolean;
  includes_webhooks?: boolean;
  is_active?: boolean;
}

export interface SubscriptionTierResponseDto {
  id: string;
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

// UserSubscription DTOs
export interface CreateUserSubscriptionDto {
  user_id: string | Types.ObjectId;
  subscription_tier_id: string | Types.ObjectId;
  billing_cycle: 'monthly' | 'yearly';
  subscription_start_date?: Date;
  payment_method?: string;
}

export interface UpdateUserSubscriptionDto {
  subscription_tier_id?: string | Types.ObjectId;
  billing_cycle?: 'monthly' | 'yearly';
  status?: 'active' | 'cancelled' | 'expired' | 'pending' | 'suspended';
  subscription_end_date?: Date;
  next_billing_date?: Date;
  current_price?: number;
}

export interface UserSubscriptionResponseDto {
  id: string;
  user_id: string;
  subscription_tier_id: string;
  subscription_tier?: SubscriptionTierResponseDto;
  billing_cycle: 'monthly' | 'yearly';
  subscription_start_date: Date;
  subscription_end_date: Date;
  next_billing_date: Date;
  current_price: number;
  status: 'active' | 'cancelled' | 'expired' | 'pending' | 'suspended';
  createdAt: Date;
  updatedAt: Date;
}

// BillingInvoice DTOs
export interface CreateBillingInvoiceDto {
  user_subscription_id: string | Types.ObjectId;
  amount: number;
  currency?: string;
  invoice_date?: Date;
  due_date: Date;
  payment_method?: string;
}

export interface UpdateBillingInvoiceDto {
  status?: 'pending' | 'paid' | 'failed' | 'refunded' | 'cancelled';
  paid_date?: Date;
  payment_method?: string;
}

export interface BillingInvoiceResponseDto {
  id: string;
  user_subscription_id: string;
  amount: number;
  currency: string;
  status: 'pending' | 'paid' | 'failed' | 'refunded' | 'cancelled';
  invoice_date: Date;
  due_date: Date;
  paid_date?: Date;
  payment_method?: string;
  createdAt: Date;
}

// Subscription Operation DTOs
export interface SubscribeDto {
  subscription_tier_id: string;
  billing_cycle: 'monthly' | 'yearly';
  payment_method?: string;
}

export interface UpgradeSubscriptionDto {
  new_tier_id: string;
  billing_cycle?: 'monthly' | 'yearly';
}

export interface DowngradeSubscriptionDto {
  new_tier_id: string;
  effective_date?: Date;
}

export interface CancelSubscriptionDto {
  reason?: string;
  immediate?: boolean;
}

// Query DTOs
export interface SubscriptionQueryDto {
  skip?: number;
  limit?: number;
  is_active?: boolean;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

export interface InvoiceQueryDto {
  skip?: number;
  limit?: number;
  status?: 'pending' | 'paid' | 'failed' | 'refunded' | 'cancelled';
  from_date?: Date;
  to_date?: Date;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

// Response wrapper
export interface PaginatedResponseDto<T> {
  data: T[];
  total: number;
  skip: number;
  limit: number;
}

// Subscription statistics
export interface SubscriptionStatsDto {
  total_subscriptions: number;
  active_subscriptions: number;
  cancelled_subscriptions: number;
  expired_subscriptions: number;
  monthly_revenue: number;
  yearly_revenue: number;
  tier_distribution: {
    tier_name: string;
    count: number;
    revenue: number;
  }[];
}