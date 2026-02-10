import { Request, Response, NextFunction } from 'express';
import { ApiKeyService, ApiCallLogService, WebhookEventService } from './service';
import {
  CreateApiKeyDto,
  UpdateApiKeyDto,
  ApiCallLogQueryDto,
  RegisterWebhookDto,
  WebhookEventQueryDto
} from './dto';

// ============================================================================
// ApiKey Controllers
// ============================================================================

/**
 * POST /api/api-keys/generate
 * Generate a new API key
 */
export async function generateApiKey(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user?.id || req.body.userId;
    
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized', message: 'User ID required' });
    }

    const data: CreateApiKeyDto = {
      userId,
      name: req.body.name,
      description: req.body.description,
      expiresAt: req.body.expiresAt ? new Date(req.body.expiresAt) : undefined
    };

    const apiKey = await ApiKeyService.generateApiKey(data);
    
    res.status(201).json({
      success: true,
      data: apiKey,
      message: 'API key generated successfully. Store it securely - it will not be shown again.'
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/api-keys
 * Get all API keys for the authenticated user
 */
export async function getAllApiKeys(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized', message: 'Authentication required' });
    }

    const includeInactive = req.query.includeInactive === 'true';
    const apiKeys = await ApiKeyService.findByUserId(userId, includeInactive);
    
    res.json({
      success: true,
      data: apiKeys,
      count: apiKeys.length
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/api-keys/:id
 * Get a specific API key by ID
 */
export async function getApiKeyById(req: Request, res: Response, next: NextFunction) {
  try {
    const apiKey = await ApiKeyService.findById(req.params.id);
    
    if (!apiKey) {
      return res.status(404).json({ error: 'Not Found', message: 'API key not found' });
    }

    // Verify ownership
    if (req.user?.id && apiKey.userId !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden', message: 'Access denied' });
    }
    
    res.json({
      success: true,
      data: apiKey
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/api-keys/:id
 * Update an API key
 */
export async function updateApiKey(req: Request, res: Response, next: NextFunction) {
  try {
    const data: UpdateApiKeyDto = {
      name: req.body.name,
      description: req.body.description,
      isActive: req.body.isActive,
      expiresAt: req.body.expiresAt ? new Date(req.body.expiresAt) : undefined
    };

    const updated = await ApiKeyService.update(req.params.id, data);
    
    if (!updated) {
      return res.status(404).json({ error: 'Not Found', message: 'API key not found' });
    }

    res.json({
      success: true,
      data: updated,
      message: 'API key updated successfully'
    });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/api-keys/:id
 * Delete an API key
 */
export async function deleteApiKey(req: Request, res: Response, next: NextFunction) {
  try {
    const deleted = await ApiKeyService.delete(req.params.id);
    
    if (!deleted) {
      return res.status(404).json({ error: 'Not Found', message: 'API key not found' });
    }

    res.json({
      success: true,
      message: 'API key deleted successfully'
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/api-keys/:id/rotate
 * Rotate an API key (generate new key)
 */
export async function rotateApiKey(req: Request, res: Response, next: NextFunction) {
  try {
    const rotated = await ApiKeyService.rotateApiKey(req.params.id);
    
    res.json({
      success: true,
      data: rotated,
      message: 'API key rotated successfully. Store the new key securely - it will not be shown again.'
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/api-keys/:id/deactivate
 * Deactivate an API key
 */
export async function deactivateApiKey(req: Request, res: Response, next: NextFunction) {
  try {
    const deactivated = await ApiKeyService.deactivate(req.params.id);
    
    if (!deactivated) {
      return res.status(404).json({ error: 'Not Found', message: 'API key not found' });
    }

    res.json({
      success: true,
      message: 'API key deactivated successfully'
    });
  } catch (error) {
    next(error);
  }
}

// ============================================================================
// ApiCallLog Controllers
// ============================================================================

/**
 * GET /api/api-keys/:id/logs
 * Get API call logs for a specific key
 */
export async function getApiKeyLogs(req: Request, res: Response, next: NextFunction) {
  try {
    const skip = parseInt(req.query.skip as string) || 0;
    const limit = parseInt(req.query.limit as string) || 100;

    const logs = await ApiCallLogService.getLogsByApiKey(req.params.id, skip, limit);
    
    res.json({
      success: true,
      data: logs,
      count: logs.length
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/api-logs
 * Query API call logs with filters
 */
export async function queryApiLogs(req: Request, res: Response, next: NextFunction) {
  try {
    const query: ApiCallLogQueryDto = {
      apiKeyId: req.query.apiKeyId as string,
      startDate: req.query.startDate ? new Date(req.query.startDate as string) : undefined,
      endDate: req.query.endDate ? new Date(req.query.endDate as string) : undefined,
      httpMethod: req.query.httpMethod as string,
      minStatus: req.query.minStatus ? parseInt(req.query.minStatus as string) : undefined,
      maxStatus: req.query.maxStatus ? parseInt(req.query.maxStatus as string) : undefined,
      skip: parseInt(req.query.skip as string) || 0,
      limit: parseInt(req.query.limit as string) || 100
    };

    const result = await ApiCallLogService.queryLogs(query);
    
    res.json({
      success: true,
      ...result
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/api-logs/stats
 * Get API call statistics
 */
export async function getApiStats(req: Request, res: Response, next: NextFunction) {
  try {
    const apiKeyId = req.query.apiKeyId as string;
    const startDate = req.query.startDate ? new Date(req.query.startDate as string) : undefined;
    const endDate = req.query.endDate ? new Date(req.query.endDate as string) : undefined;

    const stats = await ApiCallLogService.getStats(apiKeyId, startDate, endDate);
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    next(error);
  }
}

// ============================================================================
// WebhookEvent Controllers
// ============================================================================

/**
 * POST /api/webhooks/register
 * Register a webhook for event notifications
 */
export async function registerWebhook(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user?.id || req.body.userId;
    
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized', message: 'User ID required' });
    }

    const data: RegisterWebhookDto = {
      userId,
      eventType: req.body.eventType,
      webhookUrl: req.body.webhookUrl
    };

    const result = await WebhookEventService.registerWebhook(data);
    
    res.status(201).json({
      success: true,
      ...result
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/webhooks/logs
 * Get webhook event logs
 */
export async function getWebhookLogs(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized', message: 'Authentication required' });
    }

    const skip = parseInt(req.query.skip as string) || 0;
    const limit = parseInt(req.query.limit as string) || 100;

    const result = await WebhookEventService.getWebhookLogs(userId, skip, limit);
    
    res.json({
      success: true,
      ...result
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/webhooks/events
 * Query webhook events with filters
 */
export async function queryWebhookEvents(req: Request, res: Response, next: NextFunction) {
  try {
    const query: WebhookEventQueryDto = {
      userId: req.query.userId as string,
      eventType: req.query.eventType as string,
      status: req.query.status as string,
      startDate: req.query.startDate ? new Date(req.query.startDate as string) : undefined,
      endDate: req.query.endDate ? new Date(req.query.endDate as string) : undefined,
      skip: parseInt(req.query.skip as string) || 0,
      limit: parseInt(req.query.limit as string) || 100
    };

    const result = await WebhookEventService.queryEvents(query);
    
    res.json({
      success: true,
      ...result
    });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/webhooks/:id
 * Delete a webhook event
 */
export async function deleteWebhookEvent(req: Request, res: Response, next: NextFunction) {
  try {
    const deleted = await WebhookEventService.delete(req.params.id);
    
    if (!deleted) {
      return res.status(404).json({ error: 'Not Found', message: 'Webhook event not found' });
    }

    res.json({
      success: true,
      message: 'Webhook event deleted successfully'
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/webhooks/:id/retry
 * Manually retry a failed webhook
 */
export async function retryWebhook(req: Request, res: Response, next: NextFunction) {
  try {
    const success = await WebhookEventService.incrementRetry(req.params.id);
    
    if (!success) {
      return res.status(404).json({ error: 'Not Found', message: 'Webhook event not found' });
    }

    res.json({
      success: true,
      message: 'Webhook retry scheduled'
    });
  } catch (error) {
    next(error);
  }
}