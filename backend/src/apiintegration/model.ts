import mongoose, { Schema, Document, Types } from 'mongoose';

// ============================================================================
// ApiKey Model
// ============================================================================
export interface IApiKey extends Document {
  userId: Types.ObjectId;
  apiKeyHash: string;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt: Date;
  lastUsedAt?: Date;
  expiresAt?: Date;
}

const ApiKeySchema = new Schema<IApiKey>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  apiKeyHash: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    trim: true,
    maxlength: 500
  },
  isActive: {
    type: Boolean,
    required: true,
    default: true,
    index: true
  },
  lastUsedAt: {
    type: Date
  },
  expiresAt: {
    type: Date,
    index: true
  }
}, {
  timestamps: true,
  collection: 'api_keys'
});

// Compound index for user queries
ApiKeySchema.index({ userId: 1, isActive: 1 });

// TTL index for automatic expiration
ApiKeySchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const ApiKey = mongoose.model<IApiKey>('ApiKey', ApiKeySchema);

// ============================================================================
// ApiCallLog Model
// ============================================================================
export interface IApiCallLog extends Document {
  apiKeyId: Types.ObjectId;
  endpoint: string;
  httpMethod: string;
  responseStatus: number;
  responseTimeMs: number;
  ipAddress: string;
  createdAt: Date;
}

const ApiCallLogSchema = new Schema<IApiCallLog>({
  apiKeyId: {
    type: Schema.Types.ObjectId,
    ref: 'ApiKey',
    required: true,
    index: true
  },
  endpoint: {
    type: String,
    required: true,
    trim: true,
    maxlength: 500
  },
  httpMethod: {
    type: String,
    required: true,
    uppercase: true,
    enum: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS']
  },
  responseStatus: {
    type: Number,
    required: true,
    min: 100,
    max: 599
  },
  responseTimeMs: {
    type: Number,
    required: true,
    min: 0
  },
  ipAddress: {
    type: String,
    required: true,
    trim: true,
    maxlength: 45 // IPv6 max length
  }
}, {
  timestamps: { createdAt: true, updatedAt: false },
  collection: 'api_call_logs'
});

// Compound indexes for common queries
ApiCallLogSchema.index({ apiKeyId: 1, createdAt: -1 });
ApiCallLogSchema.index({ createdAt: -1 });
ApiCallLogSchema.index({ responseStatus: 1, createdAt: -1 });

// TTL index for automatic log cleanup (30 days)
ApiCallLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 2592000 });

export const ApiCallLog = mongoose.model<IApiCallLog>('ApiCallLog', ApiCallLogSchema);

// ============================================================================
// WebhookEvent Model
// ============================================================================
export interface IWebhookEvent extends Document {
  userId: Types.ObjectId;
  eventType: string;
  webhookUrl: string;
  payload: string;
  retryCount: number;
  status: 'pending' | 'delivered' | 'failed' | 'cancelled';
  createdAt: Date;
  deliveredAt?: Date;
}

const WebhookEventSchema = new Schema<IWebhookEvent>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  eventType: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100,
    index: true
  },
  webhookUrl: {
    type: String,
    required: true,
    trim: true,
    maxlength: 2048
  },
  payload: {
    type: String,
    required: true
  },
  retryCount: {
    type: Number,
    required: true,
    default: 0,
    min: 0,
    max: 10
  },
  status: {
    type: String,
    required: true,
    enum: ['pending', 'delivered', 'failed', 'cancelled'],
    default: 'pending',
    index: true
  },
  deliveredAt: {
    type: Date
  }
}, {
  timestamps: true,
  collection: 'webhook_events'
});

// Compound indexes for common queries
WebhookEventSchema.index({ userId: 1, status: 1, createdAt: -1 });
WebhookEventSchema.index({ status: 1, createdAt: 1 });
WebhookEventSchema.index({ eventType: 1, createdAt: -1 });

// TTL index for cleanup of old delivered events (90 days)
WebhookEventSchema.index(
  { deliveredAt: 1 },
  { expireAfterSeconds: 7776000, partialFilterExpression: { status: 'delivered' } }
);

export const WebhookEvent = mongoose.model<IWebhookEvent>('WebhookEvent', WebhookEventSchema);