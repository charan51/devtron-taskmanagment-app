import mongoose, { Schema, Document, Types } from 'mongoose';

// ApiKey Interface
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

// ApiCallLog Interface
export interface IApiCallLog extends Document {
  apiKeyId: Types.ObjectId;
  endpoint: string;
  httpMethod: string;
  responseStatus: number;
  responseTimeMs: number;
  ipAddress: string;
  createdAt: Date;
}

// WebhookEvent Interface
export interface IWebhookEvent extends Document {
  userId: Types.ObjectId;
  eventType: string;
  webhookUrl: string;
  payload: string;
  retryCount: number;
  status: string;
  createdAt: Date;
  deliveredAt?: Date;
}

// ApiKey Schema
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

// Indexes for ApiKey
ApiKeySchema.index({ userId: 1, isActive: 1 });
ApiKeySchema.index({ expiresAt: 1 }, { sparse: true });

// ApiCallLog Schema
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
    enum: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'],
    index: true 
  },
  responseStatus: { 
    type: Number, 
    required: true,
    min: 100,
    max: 599,
    index: true 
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
    maxlength: 45 
  },
  createdAt: { 
    type: Date, 
    required: true,
    default: Date.now,
    index: true 
  }
}, { 
  timestamps: false,
  collection: 'api_call_logs'
});

// Indexes for ApiCallLog
ApiCallLogSchema.index({ apiKeyId: 1, createdAt: -1 });
ApiCallLogSchema.index({ createdAt: -1 });
ApiCallLogSchema.index({ responseStatus: 1, createdAt: -1 });

// WebhookEvent Schema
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
    enum: ['pending', 'delivered', 'failed', 'retrying'],
    default: 'pending',
    index: true 
  },
  createdAt: { 
    type: Date, 
    required: true,
    default: Date.now,
    index: true 
  },
  deliveredAt: { 
    type: Date 
  }
}, { 
  timestamps: false,
  collection: 'webhook_events'
});

// Indexes for WebhookEvent
WebhookEventSchema.index({ userId: 1, eventType: 1 });
WebhookEventSchema.index({ status: 1, createdAt: -1 });
WebhookEventSchema.index({ createdAt: -1 });

// Export Models
export const ApiKey = mongoose.model<IApiKey>('ApiKey', ApiKeySchema);
export const ApiCallLog = mongoose.model<IApiCallLog>('ApiCallLog', ApiCallLogSchema);
export const WebhookEvent = mongoose.model<IWebhookEvent>('WebhookEvent', WebhookEventSchema);