import { Types } from 'mongoose';

// ============================================
// ApiKey DTOs
// ============================================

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

export interface GenerateApiKeyDto {
  name: string;
  description?: string;
  expiresInDays?: number;
}

export interface GenerateApiKeyResponseDto {
  id: string;
  userId: string;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt: Date;
  expiresAt?: Date;
  apiKey: string; // Plain text API key (only shown once)
}

// ============================================
// ApiCallLog DTOs
// ============================================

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
  responseStatus?: number;
  skip?: number;
  limit?: number;
}

export interface ApiCallLogStatsDto {
  totalCalls: number;
  successfulCalls: number;
  failedCalls: number;
  averageResponseTime: number;
  callsByMethod: Record<string, number>;
  callsByStatus: Record<string, number>;
}

// ============================================
// WebhookEvent DTOs
// ============================================

export interface CreateWebhookEventDto {
  userId: string | Types.ObjectId;
  eventType: string;
  webhookUrl: string;
  payload: string | object;
}

export interface UpdateWebhookEventDto {
  status?: 'pending' | 'delivered' | 'failed' | 'retrying';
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

export interface RegisterWebhookDto {
  eventType: string;
  webhookUrl: string;
}

export interface WebhookRegistrationResponseDto {
  id: string;
  userId: string;
  eventType: string;
  webhookUrl: string;
  status: string;
  createdAt: Date;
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

export interface WebhookDeliveryResultDto {
  success: boolean;
  statusCode?: number;
  error?: string;
  deliveredAt?: Date;
}

// ============================================
// Rate Limiting DTOs
// ============================================

export interface RateLimitInfoDto {
  limit: number;
  remaining: number;
  resetAt: Date;
}

export interface RateLimitExceededDto {
  message: string;
  retryAfter: number;
  limit: number;
}

// ============================================
// Pagination DTOs
// ============================================

export interface PaginatedResponseDto<T> {
  data: T[];
  total: number;
  skip: number;
  limit: number;
  hasMore: boolean;
}

// ============================================
// Error DTOs
// ============================================

export interface ApiErrorDto {
  message: string;
  code?: string;
  details?: any;
}