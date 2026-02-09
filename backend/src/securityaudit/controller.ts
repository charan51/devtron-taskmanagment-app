import { Request, Response, NextFunction } from 'express';
import { SecurityAuditService } from './service';
import {
  AuditLogFilterDto,
  AuditExportRequestDto,
  CreateSecurityEncryptionKeyDto,
  UpdateSecurityEncryptionKeyDto,
  KeyRotationRequestDto,
  ComplianceReportRequestDto
} from './dto';

/**
 * Get audit logs with filtering and pagination
 * GET /api/v1/audit/logs
 */
export async function getAuditLogs(req: Request, res: Response, next: NextFunction) {
  try {
    const filters: AuditLogFilterDto = {
      userId: req.query.userId as string,
      actionType: req.query.actionType as string,
      resourceType: req.query.resourceType as string,
      resourceId: req.query.resourceId as string,
      ipAddress: req.query.ipAddress as string,
      startDate: req.query.startDate ? new Date(req.query.startDate as string) : undefined,
      endDate: req.query.endDate ? new Date(req.query.endDate as string) : undefined,
      skip: req.query.skip ? parseInt(req.query.skip as string) : 0,
      limit: req.query.limit ? parseInt(req.query.limit as string) : 100,
      includeValues: req.query.includeValues === 'true'
    };

    const result = await SecurityAuditService.getAuditLogs(filters);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

/**
 * Get audit log by ID
 * GET /api/v1/audit/logs/:id
 */
export async function getAuditLogById(req: Request, res: Response, next: NextFunction) {
  try {
    const includeValues = req.query.includeValues === 'true';
    const log = await SecurityAuditService.getAuditLogById(req.params.id, includeValues);
    
    if (!log) {
      return res.status(404).json({ message: 'Audit log not found' });
    }
    
    res.json(log);
  } catch (error) {
    next(error);
  }
}

/**
 * Get security events (aggregated)
 * GET /api/v1/audit/events
 */
export async function getSecurityEvents(req: Request, res: Response, next: NextFunction) {
  try {
    const startDate = req.query.startDate 
      ? new Date(req.query.startDate as string) 
      : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000); // Default: last 30 days
    
    const endDate = req.query.endDate 
      ? new Date(req.query.endDate as string) 
      : new Date();

    const events = await SecurityAuditService.getSecurityEvents(startDate, endDate);
    res.json({
      events,
      period: { startDate, endDate },
      totalEvents: events.reduce((sum, e) => sum + e.count, 0)
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Export audit logs
 * POST /api/v1/audit/export
 */
export async function exportAuditLogs(req: Request, res: Response, next: NextFunction) {
  try {
    const exportRequest: AuditExportRequestDto = {
      format: req.body.format || 'JSON',
      filters: {
        userId: req.body.userId,
        actionType: req.body.actionType,
        resourceType: req.body.resourceType,
        resourceId: req.body.resourceId,
        ipAddress: req.body.ipAddress,
        startDate: req.body.startDate ? new Date(req.body.startDate) : undefined,
        endDate: req.body.endDate ? new Date(req.body.endDate) : undefined
      },
      includeValues: req.body.includeValues || false,
      columns: req.body.columns
    };

    const exportResult = await SecurityAuditService.exportAuditLogs(exportRequest);
    res.status(202).json(exportResult); // 202 Accepted
  } catch (error) {
    next(error);
  }
}

/**
 * Generate compliance report
 * POST /api/v1/audit/compliance/report
 */
export async function generateComplianceReport(req: Request, res: Response, next: NextFunction) {
  try {
    const reportRequest: ComplianceReportRequestDto = {
      reportType: req.body.reportType,
      startDate: new Date(req.body.startDate),
      endDate: new Date(req.body.endDate),
      includeDetails: req.body.includeDetails || false
    };

    if (!['GDPR', 'HIPAA', 'SOC2', 'ISO27001', 'PCI_DSS'].includes(reportRequest.reportType)) {
      return res.status(400).json({ message: 'Invalid report type' });
    }

    const report = await SecurityAuditService.generateComplianceReport(reportRequest);
    res.json(report);
  } catch (error) {
    next(error);
  }
}

/**
 * Get all encryption keys
 * GET /api/v1/audit/encryption-keys
 */
export async function getEncryptionKeys(req: Request, res: Response, next: NextFunction) {
  try {
    const activeOnly = req.query.activeOnly === 'true';
    const keys = await SecurityAuditService.getEncryptionKeys(activeOnly);
    res.json(keys);
  } catch (error) {
    next(error);
  }
}

/**
 * Get encryption key by ID
 * GET /api/v1/audit/encryption-keys/:id
 */
export async function getEncryptionKeyById(req: Request, res: Response, next: NextFunction) {
  try {
    const key = await SecurityAuditService.getEncryptionKeyById(req.params.id);
    
    if (!key) {
      return res.status(404).json({ message: 'Encryption key not found' });
    }
    
    res.json(key);
  } catch (error) {
    next(error);
  }
}

/**
 * Create encryption key
 * POST /api/v1/audit/encryption-keys
 */
export async function createEncryptionKey(req: Request, res: Response, next: NextFunction) {
  try {
    const keyData: CreateSecurityEncryptionKeyDto = {
      keyName: req.body.keyName,
      keyType: req.body.keyType,
      algorithm: req.body.algorithm
    };

    const key = await SecurityAuditService.createEncryptionKey(keyData);
    res.status(201).json(key);
  } catch (error) {
    next(error);
  }
}

/**
 * Update encryption key
 * PUT /api/v1/audit/encryption-keys/:id
 */
export async function updateEncryptionKey(req: Request, res: Response, next: NextFunction) {
  try {
    const updateData: UpdateSecurityEncryptionKeyDto = {
      isActive: req.body.isActive
    };

    const key = await SecurityAuditService.updateEncryptionKey(req.params.id, updateData);
    
    if (!key) {
      return res.status(404).json({ message: 'Encryption key not found' });
    }
    
    res.json(key);
  } catch (error) {
    next(error);
  }
}

/**
 * Rotate encryption key
 * POST /api/v1/audit/encryption-keys/:id/rotate
 */
export async function rotateEncryptionKey(req: Request, res: Response, next: NextFunction) {
  try {
    const rotationRequest: KeyRotationRequestDto = {
      keyId: req.params.id,
      newAlgorithm: req.body.newAlgorithm
    };

    const newKey = await SecurityAuditService.rotateEncryptionKey(rotationRequest);
    res.json({
      message: 'Encryption key rotated successfully',
      newKey
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Delete encryption key
 * DELETE /api/v1/audit/encryption-keys/:id
 */
export async function deleteEncryptionKey(req: Request, res: Response, next: NextFunction) {
  try {
    const deleted = await SecurityAuditService.deleteEncryptionKey(req.params.id);
    
    if (!deleted) {
      return res.status(404).json({ message: 'Encryption key not found' });
    }
    
    res.json({ message: 'Encryption key deactivated successfully' });
  } catch (error) {
    next(error);
  }
}