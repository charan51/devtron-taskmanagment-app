import crypto from 'crypto';
import { Types } from 'mongoose';
import { ApiKey, IApiKey, ApiCallLog, IApiCallLog, WebhookEvent, IWebhookEvent } from './model';
import {
  CreateApiKeyDto,
  UpdateApiKeyDto,
  ApiKeyResponseDto,
  RotateApiKeyResponseDto,
  CreateApiCallLogDto,
  ApiCallLogResponseDto,
  ApiCallLogQueryDto,
  ApiCallLogStatsDto,
  CreateWebhookEventDto,
  UpdateWebhookEventDto,
  WebhookEventResponseDto,
  WebhookEventQueryDto,
  RegisterWebhookDto,
  PaginatedResponseDto
} from './dto';

// Cross-module imports for validation
import { User } from '../auth/model';

// ============================================================================
// ApiKey Service
// ============================================================================

export class ApiKeyService {
  /**
   * Generate a new API key with secure hashing
   */
  static async generateApiKey(data: CreateApiKeyDto): Promise<ApiKeyResponseDto & { apiKey: string }> {
    // Validate user exists
    const userExists = await User.findById(data.userId);
    if (!userExists) {
      throw new Error('User not found');
    }

    // Generate secure random API key
    const apiKey = `sk_${crypto.randomBytes(32).toString('hex')}`;
    const apiKeyHash = crypto.createHash('sha256').update(apiKey).digest('hex');

    // Create API key record
    const apiKeyDoc = new ApiKey({
      userId: data.userId,
      apiKeyHash,
      name: data.name,
      description: data.description,
      isActive: true,
      expiresAt: data.expiresAt
    });

    const saved = await apiKeyDoc.save();

    return {
      id: saved._id.toString(),
      userId: saved.userId.toString(),
      name: saved.name,
      description: saved.description,
      isActive: saved.isActive,
      createdAt: saved.createdAt,
      lastUsedAt: saved.lastUsedAt,
      expiresAt: saved.expiresAt,
      apiKey // Only returned on creation
    };
  }

  /**
   * Find all API keys for a user
   */
  static async findByUserId(userId: string, includeInactive = false): Promise<ApiKeyResponseDto[]> {
    const query: any = { userId: new Types.ObjectId(userId) };
    if (!includeInactive) {
      query.isActive = true;
    }

    const apiKeys = await ApiKey.find(query).sort({ createdAt: -1 }).exec();
    return apiKeys.map(this.toResponseDto);
  }

  /**
   * Find API key by ID
   */
  static async findById(id: string): Promise<ApiKeyResponseDto | null> {
    const apiKey = await ApiKey.findById(id).exec();
    return apiKey ? this.toResponseDto(apiKey) : null;
  }

  /**
   * Validate API key and return the key document
   */
  static async validateApiKey(apiKey: string): Promise<IApiKey | null> {
    const apiKeyHash = crypto.createHash('sha256').update(apiKey).digest('hex');
    
    const keyDoc = await ApiKey.findOne({
      apiKeyHash,
      isActive: true,
      $or: [
        { expiresAt: { $exists: false } },
        { expiresAt: null },
        { expiresAt: { $gt: new Date() } }
      ]
    }).exec();

    if (keyDoc) {
      // Update last used timestamp
      keyDoc.lastUsedAt = new Date();
      await keyDoc.save();
    }

    return keyDoc;
  }

  /**
   * Rotate an API key (generate new key, invalidate old one)
   */
  static async rotateApiKey(id: string): Promise<RotateApiKeyResponseDto> {
    const existingKey = await ApiKey.findById(id).exec();
    if (!existingKey) {
      throw new Error('API key not found');
    }

    // Generate new API key
    const newApiKey = `sk_${crypto.randomBytes(32).toString('hex')}`;
    const newApiKeyHash = crypto.createHash('sha256').update(newApiKey).digest('hex');

    // Update the existing key
    existingKey.apiKeyHash = newApiKeyHash;
    existingKey.lastUsedAt = undefined;
    await existingKey.save();

    return {
      id: existingKey._id.toString(),
      apiKey: newApiKey,
      name: existingKey.name,
      expiresAt: existingKey.expiresAt
    };
  }

  /**
   * Update API key metadata
   */
  static async update(id: string, data: UpdateApiKeyDto): Promise<ApiKeyResponseDto | null> {
    const updated = await ApiKey.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true }
    ).exec();

    return updated ? this.toResponseDto(updated) : null;
  }

  /**
   * Deactivate an API key
   */
  static async deactivate(id: string): Promise<boolean> {
    const result = await ApiKey.findByIdAndUpdate(
      id,
      { $set: { isActive: false } },
      { new: true }
    ).exec();

    return result !== null;
  }

  /**
   * Delete an API key
   */
  static async delete(id: string): Promise<boolean> {
    const result = await ApiKey.findByIdAndDelete(id).exec();
    return result !== null;
  }

  /**
   * Get API keys for a user
   */
  static async getUserApiKeys(userId: string): Promise<ApiKeyResponseDto[]> {
    return this.findByUserId(userId, false);
  }

  private static toResponseDto(apiKey: IApiKey): ApiKeyResponseDto {
    return {
      id: apiKey._id.toString(),
      userId: apiKey.userId.toString(),
      name: apiKey.name,
      description: apiKey.description,
      isActive: apiKey.isActive,
      createdAt: apiKey.createdAt,
      lastUsedAt: apiKey.lastUsedAt,
      expiresAt: apiKey.expiresAt
    };
  }
}

// ============================================================================
// ApiCallLog Service
// ============================================================================

export class ApiCallLogService {
  /**
   * Log an API call
   */
  static async logApiCall(data: CreateApiCallLogDto): Promise<ApiCallLogResponseDto> {
    // Validate API key exists
    const apiKeyExists = await ApiKey.findById(data.apiKeyId);
    if (!apiKeyExists) {
      throw new Error('API key not found');
    }

    const log = new ApiCallLog(data);
    const saved = await log.save();

    return this.toResponseDto(saved);
  }

  /**
   * Query API call logs with filters
   */
  static async queryLogs(query: ApiCallLogQueryDto): Promise<PaginatedResponseDto<ApiCallLogResponseDto>> {
    const filter: any = {};

    if (query.apiKeyId) {
      filter.apiKeyId = new Types.ObjectId(query.apiKeyId);
    }

    if (query.startDate || query.endDate) {
      filter.createdAt = {};
      if (query.startDate) filter.createdAt.$gte = query.startDate;
      if (query.endDate) filter.createdAt.$lte = query.endDate;
    }

    if (query.httpMethod) {
      filter.httpMethod = query.httpMethod.toUpperCase();
    }

    if (query.minStatus || query.maxStatus) {
      filter.responseStatus = {};
      if (query.minStatus) filter.responseStatus.$gte = query.minStatus;
      if (query.maxStatus) filter.responseStatus.$lte = query.maxStatus;
    }

    const skip = query.skip || 0;
    const limit = Math.min(query.limit || 100, 1000);

    const [logs, total] = await Promise.all([
      ApiCallLog.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      ApiCallLog.countDocuments(filter).exec()
    ]);

    return {
      data: logs.map(this.toResponseDto),
      pagination: {
        total,
        skip,
        limit,
        hasMore: skip + logs.length < total
      }
    };
  }

  /**
   * Get API call statistics
   */
  static async getStats(apiKeyId?: string, startDate?: Date, endDate?: Date): Promise<ApiCallLogStatsDto> {
    const filter: any = {};

    if (apiKeyId) {
      filter.apiKeyId = new Types.ObjectId(apiKeyId);
    }

    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = startDate;
      if (endDate) filter.createdAt.$lte = endDate;
    }

    const [totalCalls, avgResponseTime, statusGroups, endpointGroups] = await Promise.all([
      ApiCallLog.countDocuments(filter).exec(),
      ApiCallLog.aggregate([
        { $match: filter },
        { $group: { _id: null, avg: { $avg: '$responseTimeMs' } } }
      ]).exec(),
      ApiCallLog.aggregate([
        { $match: filter },
        { $group: { _id: '$responseStatus', count: { $sum: 1 } } }
      ]).exec(),
      ApiCallLog.aggregate([
        { $match: filter },
        { $group: { _id: '$endpoint', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 }
      ]).exec()
    ]);

    const callsByStatus: Record<string, number> = {};
    let successfulCalls = 0;

    statusGroups.forEach((group: any) => {
      callsByStatus[group._id.toString()] = group.count;
      if (group._id >= 200 && group._id < 300) {
        successfulCalls += group.count;
      }
    });

    const callsByEndpoint: Record<string, number> = {};
    endpointGroups.forEach((group: any) => {
      callsByEndpoint[group._id] = group.count;
    });

    return {
      totalCalls,
      successRate: totalCalls > 0 ? (successfulCalls / totalCalls) * 100 : 0,
      averageResponseTime: avgResponseTime[0]?.avg || 0,
      callsByStatus,
      callsByEndpoint
    };
  }

  /**
   * Get logs for a specific API key
   */
  static async getLogsByApiKey(apiKeyId: string, skip = 0, limit = 100): Promise<ApiCallLogResponseDto[]> {
    const logs = await ApiCallLog.find({ apiKeyId: new Types.ObjectId(apiKeyId) })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .exec();

    return logs.map(this.toResponseDto);
  }

  private static toResponseDto(log: IApiCallLog): ApiCallLogResponseDto {
    return {
      id: log._id.toString(),
      apiKeyId: log.apiKeyId.toString(),
      endpoint: log.endpoint,
      httpMethod: log.httpMethod,
      responseStatus: log.responseStatus,
      responseTimeMs: log.responseTimeMs,
      ipAddress: log.ipAddress,
      createdAt: log.createdAt
    };
  }
}

// ============================================================================
// WebhookEvent Service
// ============================================================================

export class WebhookEventService {
  /**
   * Register a webhook for a user
   */
  static async registerWebhook(data: RegisterWebhookDto): Promise<{ success: boolean; message: string }> {
    // Validate user exists
    const userExists = await User.findById(data.userId);
    if (!userExists) {
      throw new Error('User not found');
    }

    // Validate webhook URL format
    try {
      new URL(data.webhookUrl);
    } catch (error) {
      throw new Error('Invalid webhook URL format');
    }

    return {
      success: true,
      message: `Webhook registered for event type: ${data.eventType}`
    };
  }

  /**
   * Create a webhook event
   */
  static async createEvent(data: CreateWebhookEventDto): Promise<WebhookEventResponseDto> {
    // Validate user exists
    const userExists = await User.findById(data.userId);
    if (!userExists) {
      throw new Error('User not found');
    }

    const payload = typeof data.payload === 'string' ? data.payload : JSON.stringify(data.payload);

    const event = new WebhookEvent({
      userId: data.userId,
      eventType: data.eventType,
      webhookUrl: data.webhookUrl,
      payload,
      retryCount: 0,
      status: 'pending'
    });

    const saved = await event.save();
    return this.toResponseDto(saved);
  }

  /**
   * Query webhook events with filters
   */
  static async queryEvents(query: WebhookEventQueryDto): Promise<PaginatedResponseDto<WebhookEventResponseDto>> {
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

    const [events, total] = await Promise.all([
      WebhookEvent.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      WebhookEvent.countDocuments(filter).exec()
    ]);

    return {
      data: events.map(this.toResponseDto),
      pagination: {
        total,
        skip,
        limit,
        hasMore: skip + events.length < total
      }
    };
  }

  /**
   * Update webhook event status
   */
  static async updateEvent(id: string, data: UpdateWebhookEventDto): Promise<WebhookEventResponseDto | null> {
    const updated = await WebhookEvent.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true }
    ).exec();

    return updated ? this.toResponseDto(updated) : null;
  }

  /**
   * Mark event as delivered
   */
  static async markDelivered(id: string): Promise<boolean> {
    const result = await WebhookEvent.findByIdAndUpdate(
      id,
      {
        $set: {
          status: 'delivered',
          deliveredAt: new Date()
        }
      },
      { new: true }
    ).exec();

    return result !== null;
  }

  /**
   * Increment retry count
   */
  static async incrementRetry(id: string): Promise<boolean> {
    const event = await WebhookEvent.findById(id).exec();
    if (!event) return false;

    event.retryCount += 1;
    
    // Mark as failed if max retries reached
    if (event.retryCount >= 10) {
      event.status = 'failed';
    }

    await event.save();
    return true;
  }

  /**
   * Get pending events for delivery
   */
  static async getPendingEvents(limit = 100): Promise<WebhookEventResponseDto[]> {
    const events = await WebhookEvent.find({
      status: 'pending',
      retryCount: { $lt: 10 }
    })
      .sort({ createdAt: 1 })
      .limit(limit)
      .exec();

    return events.map(this.toResponseDto);
  }

  /**
   * Delete a webhook event
   */
  static async delete(id: string): Promise<boolean> {
    const result = await WebhookEvent.findByIdAndDelete(id).exec();
    return result !== null;
  }

  /**
   * Get webhook logs for a user
   */
  static async getWebhookLogs(userId: string, skip = 0, limit = 100): Promise<PaginatedResponseDto<WebhookEventResponseDto>> {
    return this.queryEvents({ userId, skip, limit });
  }

  private static toResponseDto(event: IWebhookEvent): WebhookEventResponseDto {
    return {
      id: event._id.toString(),
      userId: event.userId.toString(),
      eventType: event.eventType,
      webhookUrl: event.webhookUrl,
      payload: event.payload,
      retryCount: event.retryCount,
      status: event.status,
      createdAt: event.createdAt,
      deliveredAt: event.deliveredAt
    };
  }
}