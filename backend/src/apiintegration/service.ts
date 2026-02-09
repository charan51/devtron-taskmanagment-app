import crypto from 'crypto';
import axios from 'axios';
import { Types } from 'mongoose';
import { ApiKey, ApiCallLog, WebhookEvent, IApiKey, IApiCallLog, IWebhookEvent } from './model';
import {
  CreateApiKeyDto,
  UpdateApiKeyDto,
  GenerateApiKeyDto,
  CreateApiCallLogDto,
  ApiCallLogQueryDto,
  ApiCallLogStatsDto,
  CreateWebhookEventDto,
  UpdateWebhookEventDto,
  WebhookEventQueryDto,
  WebhookDeliveryResultDto,
  RegisterWebhookDto,
  PaginatedResponseDto
} from './dto';

// Rate limiting cache (in production, use Redis)
const rateLimitCache = new Map<string, { count: number; resetAt: Date }>();

export class ApiIntegrationService {
  // ============================================
  // API Key Management
  // ============================================

  /**
   * Generate a new API key for a user
   */
  static async generateApiKey(userId: string | Types.ObjectId, data: GenerateApiKeyDto): Promise<{ apiKey: IApiKey; plainKey: string }> {
    // Generate a secure random API key
    const plainKey = `sk_${crypto.randomBytes(32).toString('hex')}`;
    const apiKeyHash = crypto.createHash('sha256').update(plainKey).digest('hex');

    // Calculate expiration date if specified
    let expiresAt: Date | undefined;
    if (data.expiresInDays && data.expiresInDays > 0) {
      expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + data.expiresInDays);
    }

    const apiKey = new ApiKey({
      userId: new Types.ObjectId(userId),
      apiKeyHash,
      name: data.name,
      description: data.description,
      isActive: true,
      expiresAt
    });

    await apiKey.save();

    return { apiKey, plainKey };
  }

  /**
   * Create an API key with pre-hashed key (internal use)
   */
  static async createApiKey(data: CreateApiKeyDto): Promise<IApiKey> {
    const apiKey = new ApiKey({
      ...data,
      userId: new Types.ObjectId(data.userId),
      isActive: true
    });
    return await apiKey.save();
  }

  /**
   * Find all API keys for a user
   */
  static async findByUserId(userId: string, includeInactive = false): Promise<IApiKey[]> {
    const query: any = { userId: new Types.ObjectId(userId) };
    if (!includeInactive) {
      query.isActive = true;
    }
    return await ApiKey.find(query).sort({ createdAt: -1 }).exec();
  }

  /**
   * Find API key by ID
   */
  static async findApiKeyById(id: string): Promise<IApiKey | null> {
    return await ApiKey.findById(id).exec();
  }

  /**
   * Validate API key and return the key document
   */
  static async validateApiKey(plainKey: string): Promise<IApiKey | null> {
    const apiKeyHash = crypto.createHash('sha256').update(plainKey).digest('hex');
    const apiKey = await ApiKey.findOne({ apiKeyHash, isActive: true }).exec();

    if (!apiKey) {
      return null;
    }

    // Check if expired
    if (apiKey.expiresAt && apiKey.expiresAt < new Date()) {
      return null;
    }

    // Update last used timestamp
    apiKey.lastUsedAt = new Date();
    await apiKey.save();

    return apiKey;
  }

  /**
   * Update API key
   */
  static async updateApiKey(id: string, data: UpdateApiKeyDto): Promise<IApiKey | null> {
    return await ApiKey.findByIdAndUpdate(id, data, { new: true }).exec();
  }

  /**
   * Deactivate API key
   */
  static async deactivateApiKey(id: string): Promise<boolean> {
    const result = await ApiKey.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    ).exec();
    return result !== null;
  }

  /**
   * Delete API key permanently
   */
  static async deleteApiKey(id: string): Promise<boolean> {
    const result = await ApiKey.findByIdAndDelete(id).exec();
    return result !== null;
  }

  /**
   * Rotate API key (deactivate old, create new)
   */
  static async rotateApiKey(oldKeyId: string, userId: string): Promise<{ apiKey: IApiKey; plainKey: string } | null> {
    const oldKey = await ApiKey.findById(oldKeyId).exec();
    if (!oldKey || oldKey.userId.toString() !== userId) {
      return null;
    }

    // Deactivate old key
    oldKey.isActive = false;
    await oldKey.save();

    // Generate new key with same settings
    return await this.generateApiKey(userId, {
      name: oldKey.name,
      description: oldKey.description,
      expiresInDays: oldKey.expiresAt ? Math.ceil((oldKey.expiresAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24)) : undefined
    });
  }

  // ============================================
  // API Call Logging
  // ============================================

  /**
   * Log an API call
   */
  static async logApiCall(data: CreateApiCallLogDto): Promise<IApiCallLog> {
    const log = new ApiCallLog({
      ...data,
      apiKeyId: new Types.ObjectId(data.apiKeyId),
      createdAt: new Date()
    });
    return await log.save();
  }

  /**
   * Get API call logs with filtering
   */
  static async getApiCallLogs(query: ApiCallLogQueryDto): Promise<PaginatedResponseDto<IApiCallLog>> {
    const filter: any = {};

    if (query.apiKeyId) {
      filter.apiKeyId = new Types.ObjectId(query.apiKeyId);
    }

    if (query.httpMethod) {
      filter.httpMethod = query.httpMethod.toUpperCase();
    }

    if (query.responseStatus) {
      filter.responseStatus = query.responseStatus;
    }

    if (query.startDate || query.endDate) {
      filter.createdAt = {};
      if (query.startDate) {
        filter.createdAt.$gte = query.startDate;
      }
      if (query.endDate) {
        filter.createdAt.$lte = query.endDate;
      }
    }

    const skip = query.skip || 0;
    const limit = Math.min(query.limit || 100, 1000);

    const [data, total] = await Promise.all([
      ApiCallLog.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      ApiCallLog.countDocuments(filter).exec()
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
   * Get API call statistics
   */
  static async getApiCallStats(apiKeyId: string, startDate?: Date, endDate?: Date): Promise<ApiCallLogStatsDto> {
    const filter: any = { apiKeyId: new Types.ObjectId(apiKeyId) };

    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = startDate;
      if (endDate) filter.createdAt.$lte = endDate;
    }

    const logs = await ApiCallLog.find(filter).exec();

    const stats: ApiCallLogStatsDto = {
      totalCalls: logs.length,
      successfulCalls: logs.filter(l => l.responseStatus >= 200 && l.responseStatus < 300).length,
      failedCalls: logs.filter(l => l.responseStatus >= 400).length,
      averageResponseTime: logs.length > 0 ? logs.reduce((sum, l) => sum + l.responseTimeMs, 0) / logs.length : 0,
      callsByMethod: {},
      callsByStatus: {}
    };

    // Group by method
    logs.forEach(log => {
      stats.callsByMethod[log.httpMethod] = (stats.callsByMethod[log.httpMethod] || 0) + 1;
      const statusGroup = `${Math.floor(log.responseStatus / 100)}xx`;
      stats.callsByStatus[statusGroup] = (stats.callsByStatus[statusGroup] || 0) + 1;
    });

    return stats;
  }

  /**
   * Delete old API call logs (cleanup)
   */
  static async deleteOldLogs(daysToKeep: number): Promise<number> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

    const result = await ApiCallLog.deleteMany({
      createdAt: { $lt: cutoffDate }
    }).exec();

    return result.deletedCount || 0;
  }

  // ============================================
  // Rate Limiting
  // ============================================

  /**
   * Check rate limit for an API key
   */
  static async checkRateLimit(apiKeyId: string, limit: number, windowMs: number): Promise<{ allowed: boolean; remaining: number; resetAt: Date }> {
    const now = new Date();
    const cacheKey = `ratelimit:${apiKeyId}`;
    const cached = rateLimitCache.get(cacheKey);

    if (cached && cached.resetAt > now) {
      const allowed = cached.count < limit;
      if (allowed) {
        cached.count++;
      }
      return {
        allowed,
        remaining: Math.max(0, limit - cached.count),
        resetAt: cached.resetAt
      };
    }

    // New window
    const resetAt = new Date(now.getTime() + windowMs);
    rateLimitCache.set(cacheKey, { count: 1, resetAt });

    return {
      allowed: true,
      remaining: limit - 1,
      resetAt
    };
  }

  // ============================================
  // Webhook Management
  // ============================================

  /**
   * Register a webhook
   */
  static async registerWebhook(userId: string, data: RegisterWebhookDto): Promise<IWebhookEvent> {
    const webhook = new WebhookEvent({
      userId: new Types.ObjectId(userId),
      eventType: data.eventType,
      webhookUrl: data.webhookUrl,
      payload: JSON.stringify({ registered: true }),
      retryCount: 0,
      status: 'pending',
      createdAt: new Date()
    });

    return await webhook.save();
  }

  /**
   * Create webhook event
   */
  static async createWebhookEvent(data: CreateWebhookEventDto): Promise<IWebhookEvent> {
    const webhook = new WebhookEvent({
      ...data,
      userId: new Types.ObjectId(data.userId),
      payload: typeof data.payload === 'string' ? data.payload : JSON.stringify(data.payload),
      retryCount: 0,
      status: 'pending',
      createdAt: new Date()
    });

    return await webhook.save();
  }

  /**
   * Get webhooks for a user
   */
  static async getWebhooks(query: WebhookEventQueryDto): Promise<PaginatedResponseDto<IWebhookEvent>> {
    const filter: any = {};

    if (query.userId) {
      filter.userId = new Types.ObjectId(query.userId);
    }

    if (query.eventType) {
      filter.eventType = query.eventType;
    }

    if (query.status) {
      filter.status = query.status;
    }

    if (query.startDate || query.endDate) {
      filter.createdAt = {};
      if (query.startDate) filter.createdAt.$gte = query.startDate;
      if (query.endDate) filter.createdAt.$lte = query.endDate;
    }

    const skip = query.skip || 0;
    const limit = Math.min(query.limit || 100, 1000);

    const [data, total] = await Promise.all([
      WebhookEvent.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      WebhookEvent.countDocuments(filter).exec()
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
   * Find webhook by ID
   */
  static async findWebhookById(id: string): Promise<IWebhookEvent | null> {
    return await WebhookEvent.findById(id).exec();
  }

  /**
   * Update webhook event
   */
  static async updateWebhookEvent(id: string, data: UpdateWebhookEventDto): Promise<IWebhookEvent | null> {
    return await WebhookEvent.findByIdAndUpdate(id, data, { new: true }).exec();
  }

  /**
   * Delete webhook
   */
  static async deleteWebhook(id: string): Promise<boolean> {
    const result = await WebhookEvent.findByIdAndDelete(id).exec();
    return result !== null;
  }

  /**
   * Deliver webhook event
   */
  static async deliverWebhook(webhookId: string): Promise<WebhookDeliveryResultDto> {
    const webhook = await WebhookEvent.findById(webhookId).exec();
    if (!webhook) {
      return { success: false, error: 'Webhook not found' };
    }

    try {
      webhook.status = 'retrying';
      await webhook.save();

      const response = await axios.post(webhook.webhookUrl, JSON.parse(webhook.payload), {
        headers: {
          'Content-Type': 'application/json',
          'X-Webhook-Event': webhook.eventType,
          'X-Webhook-ID': webhook._id.toString()
        },
        timeout: 30000
      });

      webhook.status = 'delivered';
      webhook.deliveredAt = new Date();
      await webhook.save();

      return {
        success: true,
        statusCode: response.status,
        deliveredAt: webhook.deliveredAt
      };
    } catch (error: any) {
      webhook.retryCount++;
      webhook.status = webhook.retryCount >= 10 ? 'failed' : 'pending';
      await webhook.save();

      return {
        success: false,
        statusCode: error.response?.status,
        error: error.message
      };
    }
  }

  /**
   * Retry failed webhooks
   */
  static async retryFailedWebhooks(maxRetries = 10): Promise<number> {
    const webhooks = await WebhookEvent.find({
      status: { $in: ['pending', 'retrying'] },
      retryCount: { $lt: maxRetries }
    }).limit(100).exec();

    let successCount = 0;
    for (const webhook of webhooks) {
      const result = await this.deliverWebhook(webhook._id.toString());
      if (result.success) {
        successCount++;
      }
    }

    return successCount;
  }

  /**
   * Get pending webhooks count
   */
  static async getPendingWebhooksCount(userId?: string): Promise<number> {
    const filter: any = { status: { $in: ['pending', 'retrying'] } };
    if (userId) {
      filter.userId = new Types.ObjectId(userId);
    }
    return await WebhookEvent.countDocuments(filter).exec();
  }
}