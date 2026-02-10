import { Types } from 'mongoose';

// ============================================================================
// ApiKey DTOs
// ============================================================================

export interface CreateApiKeyDto {
  userId: string | Types.ObjectId;
  name: string;
  description?: string;
  expiresAt?: Date;
}

export interface UpdateApiKeyDto {
  name?: string;
  description?: string;
  isActive?: boolean;
  expiresAt?: Date;
}

export interface ApiKeyResponseDto {
  id: string;
  userId: string;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt: Date;
  lastUsedAt?: Date;
  expiresAt?: Date;
  apiKey?: string; // Only returned on creation
}

export interface RotateApiKeyResponseDto {
  id: string;
  apiKey: string;
  name: string;
  expiresAt?: Date;
}

// ============================================================================
// ApiCallLog DTOs
// ============================================================================

export interface CreateApiCallLogDto {
  apiKeyId: string | Types.ObjectId;
  endpoint: string;
  httpMethod: string;
  responseStatus: number;
  responseTimeMs: number;
  ipAddress: string;
}

export interface ApiCallLogResponseDto {
  id: string;
  apiKeyId: string;
  endpoint: string;
  httpMethod: string;
  responseStatus: number;
  responseTimeMs: number;
  ipAddress: string;
  createdAt: Date;
}

export interface ApiCallLogQueryDto {
  apiKeyId?: string;
  startDate?: Date;
  endDate?: Date;
  httpMethod?: string;
  minStatus?: number;
  maxStatus?: number;
  skip?: number;
  limit?: number;
}

export interface ApiCallLogStatsDto {
  totalCalls: number;
  successRate: number;
  averageResponseTime: number;
  callsByStatus: Record<string, number>;
  callsByEndpoint: Record<string, number>;
}

// ============================================================================
// WebhookEvent DTOs
// ============================================================================

export interface RegisterWebhookDto {
  userId: string | Types.ObjectId;
  eventType: string;
  webhookUrl: string;
}

export interface CreateWebhookEventDto {
  userId: string | Types.ObjectId;
  eventType: string;
  webhookUrl: string;
  payload: string | object;
}

export interface UpdateWebhookEventDto {
  status?: 'pending' | 'delivered' | 'failed' | 'cancelled';
  retryCount?: number;
  deliveredAt?: Date;
}

export interface WebhookEventResponseDto {
  id: string;
  userId: string;
  eventType: string;
  webhookUrl: string;
  payload: string;
  retryCount: number;
  status: string;
  createdAt: Date;
  deliveredAt?: Date;
}

export interface WebhookEventQueryDto {
  userId?: string;
  eventType?: string;
  status?: string;
  startDate?: Date;
  endDate?: Date;
  skip?: number;
  limit?: number;
}

export interface WebhookRegistrationResponseDto {
  id: string;
  eventType: string;
  webhookUrl: string;
  isActive: boolean;
  createdAt: Date;
}

// ============================================================================
// Rate Limiting DTOs
// ============================================================================

export interface RateLimitInfoDto {
  limit: number;
  remaining: number;
  reset: Date;
  retryAfter?: number;
}

export interface RateLimitExceededDto {
  error: string;
  message: string;
  retryAfter: number;
  limit: number;
}

// ============================================================================
// Pagination DTOs
// ============================================================================

export interface PaginatedResponseDto<T> {
  data: T[];
  pagination: {
    total: number;
    skip: number;
    limit: number;
    hasMore: boolean;
  };
}

// ============================================================================
// Error DTOs
// ============================================================================

export interface ApiErrorDto {
  error: string;
  message: string;
  statusCode: number;
  details?: any;
}