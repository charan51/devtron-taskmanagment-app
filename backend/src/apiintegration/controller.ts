import { Request, Response, NextFunction } from 'express';
import { ApiIntegrationService } from './service';
import {
  GenerateApiKeyDto,
  RegisterWebhookDto,
  ApiCallLogQueryDto,
  WebhookEventQueryDto
} from './dto';

// ============================================
// API Key Controllers
// ============================================

/**
 * Generate a new API key
 * POST /api/v1/api-keys/generate
 */
export async function generateApiKey(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user?.id || (req as any).user?._id;
    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const data: GenerateApiKeyDto = {
      name: req.body.name,
      description: req.body.description,
      expiresInDays: req.body.expiresInDays
    };

    if (!data.name || data.name.trim().length === 0) {
      return res.status(400).json({ message: 'API key name is required' });
    }

    const { apiKey, plainKey } = await ApiIntegrationService.generateApiKey(userId, data);

    res.status(201).json({
      id: apiKey._id,
      userId: apiKey.userId,
      name: apiKey.name,
      description: apiKey.description,
      isActive: apiKey.isActive,
      createdAt: apiKey.createdAt,
      expiresAt: apiKey.expiresAt,
      apiKey: plainKey // Only shown once!
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get all API keys for the authenticated user
 * GET /api/v1/api-keys
 */
export async function getAllApiKeys(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user?.id || (req as any).user?._id;
    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const includeInactive = req.query.includeInactive === 'true';
    const apiKeys = await ApiIntegrationService.findByUserId(userId, includeInactive);

    res.json(apiKeys.map(key => ({
      id: key._id,
      userId: key.userId,
      name: key.name,
      description: key.description,
      isActive: key.isActive,
      createdAt: key.createdAt,
      lastUsedAt: key.lastUsedAt,
      expiresAt: key.expiresAt
    })));
  } catch (error) {
    next(error);
  }
}

/**
 * Get a specific API key by ID
 * GET /api/v1/api-keys/:id
 */
export async function getApiKeyById(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user?.id || (req as any).user?._id;
    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const apiKey = await ApiIntegrationService.findApiKeyById(req.params.id);
    if (!apiKey) {
      return res.status(404).json({ message: 'API key not found' });
    }

    // Verify ownership
    if (apiKey.userId.toString() !== userId.toString()) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    res.json({
      id: apiKey._id,
      userId: apiKey.userId,
      name: apiKey.name,
      description: apiKey.description,
      isActive: apiKey.isActive,
      createdAt: apiKey.createdAt,
      lastUsedAt: apiKey.lastUsedAt,
      expiresAt: apiKey.expiresAt
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Delete an API key
 * DELETE /api/v1/api-keys/:id
 */
export async function deleteApiKey(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user?.id || (req as any).user?._id;
    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const apiKey = await ApiIntegrationService.findApiKeyById(req.params.id);
    if (!apiKey) {
      return res.status(404).json({ message: 'API key not found' });
    }

    // Verify ownership
    if (apiKey.userId.toString() !== userId.toString()) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const deleted = await ApiIntegrationService.deleteApiKey(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'API key not found' });
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

/**
 * Rotate an API key
 * POST /api/v1/api-keys/:id/rotate
 */
export async function rotateApiKey(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user?.id || (req as any).user?._id;
    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const result = await ApiIntegrationService.rotateApiKey(req.params.id, userId);
    if (!result) {
      return res.status(404).json({ message: 'API key not found or unauthorized' });
    }

    const { apiKey, plainKey } = result;

    res.json({
      id: apiKey._id,
      userId: apiKey.userId,
      name: apiKey.name,
      description: apiKey.description,
      isActive: apiKey.isActive,
      createdAt: apiKey.createdAt,
      expiresAt: apiKey.expiresAt,
      apiKey: plainKey // Only shown once!
    });
  } catch (error) {
    next(error);
  }
}

// ============================================
// API Call Log Controllers
// ============================================

/**
 * Get API call logs for a specific API key
 * GET /api/v1/api-keys/:id/logs
 */
export async function getApiKeyLogs(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user?.id || (req as any).user?._id;
    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const apiKey = await ApiIntegrationService.findApiKeyById(req.params.id);
    if (!apiKey) {
      return res.status(404).json({ message: 'API key not found' });
    }

    // Verify ownership
    if (apiKey.userId.toString() !== userId.toString()) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const query: ApiCallLogQueryDto = {
      apiKeyId: req.params.id,
      startDate: req.query.startDate ? new Date(req.query.startDate as string) : undefined,
      endDate: req.query.endDate ? new Date(req.query.endDate as string) : undefined,
      httpMethod: req.query.httpMethod as string,
      responseStatus: req.query.responseStatus ? parseInt(req.query.responseStatus as string) : undefined,
      skip: req.query.skip ? parseInt(req.query.skip as string) : 0,
      limit: req.query.limit ? parseInt(req.query.limit as string) : 100
    };

    const result = await ApiIntegrationService.getApiCallLogs(query);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

/**
 * Get API call statistics for a specific API key
 * GET /api/v1/api-keys/:id/stats
 */
export async function getApiKeyStats(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user?.id || (req as any).user?._id;
    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const apiKey = await ApiIntegrationService.findApiKeyById(req.params.id);
    if (!apiKey) {
      return res.status(404).json({ message: 'API key not found' });
    }

    // Verify ownership
    if (apiKey.userId.toString() !== userId.toString()) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const startDate = req.query.startDate ? new Date(req.query.startDate as string) : undefined;
    const endDate = req.query.endDate ? new Date(req.query.endDate as string) : undefined;

    const stats = await ApiIntegrationService.getApiCallStats(req.params.id, startDate, endDate);
    res.json(stats);
  } catch (error) {
    next(error);
  }
}

// ============================================
// Webhook Controllers
// ============================================

/**
 * Register a new webhook
 * POST /api/v1/webhooks/register
 */
export async function registerWebhook(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user?.id || (req as any).user?._id;
    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const data: RegisterWebhookDto = {
      eventType: req.body.eventType,
      webhookUrl: req.body.webhookUrl
    };

    if (!data.eventType || !data.webhookUrl) {
      return res.status(400).json({ message: 'Event type and webhook URL are required' });
    }

    // Validate URL format
    try {
      new URL(data.webhookUrl);
    } catch {
      return res.status(400).json({ message: 'Invalid webhook URL' });
    }

    const webhook = await ApiIntegrationService.registerWebhook(userId, data);

    res.status(201).json({
      id: webhook._id,
      userId: webhook.userId,
      eventType: webhook.eventType,
      webhookUrl: webhook.webhookUrl,
      status: webhook.status,
      createdAt: webhook.createdAt
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get all webhooks for the authenticated user
 * GET /api/v1/webhooks
 */
export async function getAllWebhooks(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user?.id || (req as any).user?._id;
    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const query: WebhookEventQueryDto = {
      userId,
      eventType: req.query.eventType as string,
      status: req.query.status as string,
      startDate: req.query.startDate ? new Date(req.query.startDate as string) : undefined,
      endDate: req.query.endDate ? new Date(req.query.endDate as string) : undefined,
      skip: req.query.skip ? parseInt(req.query.skip as string) : 0,
      limit: req.query.limit ? parseInt(req.query.limit as string) : 100
    };

    const result = await ApiIntegrationService.getWebhooks(query);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

/**
 * Get webhook logs (alias for getAllWebhooks with filtering)
 * GET /api/v1/webhooks/logs
 */
export async function getWebhookLogs(req: Request, res: Response, next: NextFunction) {
  return getAllWebhooks(req, res, next);
}

/**
 * Delete a webhook
 * DELETE /api/v1/webhooks/:id
 */
export async function deleteWebhook(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user?.id || (req as any).user?._id;
    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const webhook = await ApiIntegrationService.findWebhookById(req.params.id);
    if (!webhook) {
      return res.status(404).json({ message: 'Webhook not found' });
    }

    // Verify ownership
    if (webhook.userId.toString() !== userId.toString()) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const deleted = await ApiIntegrationService.deleteWebhook(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Webhook not found' });
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

/**
 * Manually trigger webhook delivery
 * POST /api/v1/webhooks/:id/deliver
 */
export async function deliverWebhook(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user?.id || (req as any).user?._id;
    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const webhook = await ApiIntegrationService.findWebhookById(req.params.id);
    if (!webhook) {
      return res.status(404).json({ message: 'Webhook not found' });
    }

    // Verify ownership
    if (webhook.userId.toString() !== userId.toString()) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const result = await ApiIntegrationService.deliverWebhook(req.params.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
}