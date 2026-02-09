import { Types } from 'mongoose';
import { AuditLog, IAuditLog, SecurityEncryptionKey, ISecurityEncryptionKey } from './model';
import {
  CreateAuditLogDto,
  AuditLogFilterDto,
  AuditLogResponseDto,
  SecurityEventDto,
  AuditExportRequestDto,
  AuditExportResponseDto,
  CreateSecurityEncryptionKeyDto,
  UpdateSecurityEncryptionKeyDto,
  SecurityEncryptionKeyResponseDto,
  KeyRotationRequestDto,
  ComplianceReportRequestDto,
  ComplianceReportResponseDto,
  PaginatedAuditLogsDto
} from './dto';
import crypto from 'crypto';

/**
 * SecurityAuditService
 * Handles audit logging, security event tracking, encryption key management, and compliance reporting
 */
export class SecurityAuditService {
  /**
   * Create a new audit log entry
   */
  static async createAuditLog(data: CreateAuditLogDto): Promise<IAuditLog> {
    // Validate userId exists (cross-module validation)
    if (!Types.ObjectId.isValid(data.userId.toString())) {
      throw new Error('Invalid user ID format');
    }

    // Sanitize sensitive data before storing
    const sanitizedData = {
      ...data,
      userId: new Types.ObjectId(data.userId.toString()),
      oldValues: data.oldValues ? this.sanitizeValues(data.oldValues) : undefined,
      newValues: data.newValues ? this.sanitizeValues(data.newValues) : undefined
    };

    const auditLog = new AuditLog(sanitizedData);
    return await auditLog.save();
  }

  /**
   * Get audit logs with filtering and pagination
   */
  static async getAuditLogs(filters: AuditLogFilterDto): Promise<PaginatedAuditLogsDto> {
    const query: any = {};

    // Build query filters
    if (filters.userId) {
      query.userId = new Types.ObjectId(filters.userId);
    }
    if (filters.actionType) {
      query.actionType = filters.actionType;
    }
    if (filters.resourceType) {
      query.resourceType = filters.resourceType;
    }
    if (filters.resourceId) {
      query.resourceId = filters.resourceId;
    }
    if (filters.ipAddress) {
      query.ipAddress = filters.ipAddress;
    }
    if (filters.startDate || filters.endDate) {
      query.createdAt = {};
      if (filters.startDate) {
        query.createdAt.$gte = filters.startDate;
      }
      if (filters.endDate) {
        query.createdAt.$lte = filters.endDate;
      }
    }

    const skip = filters.skip || 0;
    const limit = Math.min(filters.limit || 100, 1000); // Max 1000 records

    // Build select fields
    let selectFields = '-__v';
    if (filters.includeValues) {
      selectFields += ' +oldValues +newValues';
    }

    const [logs, total] = await Promise.all([
      AuditLog.find(query)
        .select(selectFields)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('userId', 'email firstName lastName')
        .lean()
        .exec(),
      AuditLog.countDocuments(query).exec()
    ]);

    return {
      data: logs.map(log => this.toAuditLogResponse(log)),
      pagination: {
        total,
        skip,
        limit,
        hasMore: skip + logs.length < total
      }
    };
  }

  /**
   * Get audit log by ID
   */
  static async getAuditLogById(id: string, includeValues = false): Promise<IAuditLog | null> {
    let query = AuditLog.findById(id).populate('userId', 'email firstName lastName');
    
    if (includeValues) {
      query = query.select('+oldValues +newValues');
    }

    return await query.exec();
  }

  /**
   * Get security events (aggregated suspicious activities)
   */
  static async getSecurityEvents(startDate: Date, endDate: Date): Promise<SecurityEventDto[]> {
    const securityActionTypes = [
      'LOGIN_FAILED',
      'PASSWORD_RESET',
      'PERMISSION_CHANGE',
      'ROLE_CHANGE',
      'API_KEY_REVOKED',
      'SECURITY_EVENT'
    ];

    const events = await AuditLog.aggregate([
      {
        $match: {
          actionType: { $in: securityActionTypes },
          createdAt: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: '$actionType',
          count: { $sum: 1 },
          firstOccurrence: { $min: '$createdAt' },
          lastOccurrence: { $max: '$createdAt' },
          affectedUsers: { $addToSet: '$userId' },
          ipAddresses: { $addToSet: '$ipAddress' }
        }
      },
      {
        $project: {
          eventType: '$_id',
          count: 1,
          firstOccurrence: 1,
          lastOccurrence: 1,
          affectedUsers: { $size: '$affectedUsers' },
          ipAddresses: 1,
          _id: 0
        }
      },
      { $sort: { count: -1 } }
    ]);

    return events.map(event => ({
      ...event,
      severity: this.calculateSeverity(event.eventType, event.count)
    }));
  }

  /**
   * Export audit logs
   */
  static async exportAuditLogs(request: AuditExportRequestDto): Promise<AuditExportResponseDto> {
    const exportId = crypto.randomBytes(16).toString('hex');
    
    // Get logs based on filters
    const logs = await this.getAuditLogs({
      ...request.filters,
      limit: 10000, // Max export limit
      includeValues: request.includeValues
    });

    // In production, this would trigger an async job
    // For now, return immediate response
    const exportResponse: AuditExportResponseDto = {
      exportId,
      format: request.format,
      status: 'COMPLETED',
      downloadUrl: `/api/v1/audit/exports/${exportId}/download`,
      recordCount: logs.data.length,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
    };

    // Store export metadata (in production, use a separate collection)
    // await ExportJob.create(exportResponse);

    return exportResponse;
  }

  /**
   * Generate compliance report
   */
  static async generateComplianceReport(request: ComplianceReportRequestDto): Promise<ComplianceReportResponseDto> {
    const { reportType, startDate, endDate } = request;

    // Get all audit logs for the period
    const logs = await AuditLog.find({
      createdAt: { $gte: startDate, $lte: endDate }
    }).lean().exec();

    // Calculate metrics
    const totalEvents = logs.length;
    const securityIncidents = logs.filter(log => 
      ['SECURITY_EVENT', 'LOGIN_FAILED'].includes(log.actionType)
    ).length;
    const dataAccessEvents = logs.filter(log => log.actionType === 'READ').length;
    const dataModifications = logs.filter(log => 
      ['CREATE', 'UPDATE', 'DELETE'].includes(log.actionType)
    ).length;
    const failedLoginAttempts = logs.filter(log => log.actionType === 'LOGIN_FAILED').length;
    const privilegedActions = logs.filter(log => 
      ['PERMISSION_CHANGE', 'ROLE_CHANGE', 'API_KEY_CREATED'].includes(log.actionType)
    ).length;

    // Compliance assessment
    const issues: string[] = [];
    const recommendations: string[] = [];
    let complianceScore = 100;

    // Check for compliance issues
    if (failedLoginAttempts > 100) {
      issues.push('High number of failed login attempts detected');
      recommendations.push('Implement account lockout policy');
      complianceScore -= 10;
    }

    if (securityIncidents > 10) {
      issues.push('Multiple security incidents detected');
      recommendations.push('Review security policies and implement additional monitoring');
      complianceScore -= 15;
    }

    if (privilegedActions > 50 && privilegedActions / totalEvents > 0.1) {
      issues.push('High ratio of privileged actions');
      recommendations.push('Review privileged access controls');
      complianceScore -= 5;
    }

    // Report type specific checks
    if (reportType === 'GDPR') {
      const dataExports = logs.filter(log => log.actionType === 'DATA_EXPORT').length;
      if (dataExports === 0) {
        recommendations.push('Ensure data export functionality is available for data subject requests');
      }
    }

    const complianceStatus = complianceScore >= 90 ? 'COMPLIANT' : 
                            complianceScore >= 70 ? 'NEEDS_REVIEW' : 'NON_COMPLIANT';

    return {
      reportType,
      period: { startDate, endDate },
      summary: {
        totalEvents,
        securityIncidents,
        dataAccessEvents,
        dataModifications,
        failedLoginAttempts,
        privilegedActions
      },
      compliance: {
        status: complianceStatus,
        score: complianceScore,
        issues,
        recommendations
      },
      generatedAt: new Date()
    };
  }

  /**
   * Create encryption key
   */
  static async createEncryptionKey(data: CreateSecurityEncryptionKeyDto): Promise<ISecurityEncryptionKey> {
    // Check if active key of this type already exists
    const existingActiveKey = await SecurityEncryptionKey.findOne({
      keyType: data.keyType,
      isActive: true
    }).exec();

    if (existingActiveKey) {
      throw new Error(`Active encryption key of type ${data.keyType} already exists`);
    }

    const key = new SecurityEncryptionKey({
      ...data,
      isActive: true
    });

    return await key.save();
  }

  /**
   * Get all encryption keys
   */
  static async getEncryptionKeys(activeOnly = false): Promise<ISecurityEncryptionKey[]> {
    const query = activeOnly ? { isActive: true } : {};
    return await SecurityEncryptionKey.find(query).sort({ createdAt: -1 }).exec();
  }

  /**
   * Get encryption key by ID
   */
  static async getEncryptionKeyById(id: string): Promise<ISecurityEncryptionKey | null> {
    return await SecurityEncryptionKey.findById(id).exec();
  }

  /**
   * Update encryption key
   */
  static async updateEncryptionKey(id: string, data: UpdateSecurityEncryptionKeyDto): Promise<ISecurityEncryptionKey | null> {
    return await SecurityEncryptionKey.findByIdAndUpdate(id, data, { new: true }).exec();
  }

  /**
   * Rotate encryption key
   */
  static async rotateEncryptionKey(request: KeyRotationRequestDto): Promise<ISecurityEncryptionKey> {
    const oldKey = await SecurityEncryptionKey.findById(request.keyId).exec();
    if (!oldKey) {
      throw new Error('Encryption key not found');
    }

    // Deactivate old key
    oldKey.isActive = false;
    oldKey.rotatedAt = new Date();
    await oldKey.save();

    // Create new key
    const newKey = new SecurityEncryptionKey({
      keyName: `${oldKey.keyName}_rotated_${Date.now()}`,
      keyType: oldKey.keyType,
      algorithm: request.newAlgorithm || oldKey.algorithm,
      isActive: true
    });

    await newKey.save();

    // Log the rotation
    await this.createAuditLog({
      userId: new Types.ObjectId(), // System user
      actionType: 'ENCRYPTION_KEY_ROTATED',
      resourceType: 'SecurityEncryptionKey',
      resourceId: newKey._id.toString(),
      oldValues: JSON.stringify({ keyId: oldKey._id }),
      newValues: JSON.stringify({ keyId: newKey._id }),
      ipAddress: '127.0.0.1',
      userAgent: 'System'
    });

    return newKey;
  }

  /**
   * Delete encryption key (soft delete by deactivating)
   */
  static async deleteEncryptionKey(id: string): Promise<boolean> {
    const key = await SecurityEncryptionKey.findById(id).exec();
    if (!key) {
      return false;
    }

    key.isActive = false;
    await key.save();
    return true;
  }

  /**
   * Helper: Convert audit log to response DTO
   */
  private static toAuditLogResponse(log: any): AuditLogResponseDto {
    return {
      id: log._id.toString(),
      userId: log.userId?._id?.toString() || log.userId?.toString(),
      actionType: log.actionType,
      resourceType: log.resourceType,
      resourceId: log.resourceId,
      oldValues: log.oldValues,
      newValues: log.newValues,
      ipAddress: log.ipAddress,
      userAgent: log.userAgent,
      createdAt: log.createdAt
    };
  }

  /**
   * Helper: Sanitize sensitive values
   */
  private static sanitizeValues(values: string): string {
    try {
      const parsed = JSON.parse(values);
      const sensitiveFields = ['password', 'token', 'secret', 'apiKey', 'ssn', 'creditCard'];
      
      const sanitized = { ...parsed };
      for (const field of sensitiveFields) {
        if (sanitized[field]) {
          sanitized[field] = '***REDACTED***';
        }
      }
      
      return JSON.stringify(sanitized);
    } catch {
      return values; // Return as-is if not JSON
    }
  }

  /**
   * Helper: Calculate event severity
   */
  private static calculateSeverity(eventType: string, count: number): 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' {
    if (eventType === 'SECURITY_EVENT') return 'CRITICAL';
    if (eventType === 'LOGIN_FAILED' && count > 50) return 'HIGH';
    if (eventType === 'LOGIN_FAILED' && count > 20) return 'MEDIUM';
    if (['PERMISSION_CHANGE', 'ROLE_CHANGE'].includes(eventType) && count > 10) return 'HIGH';
    if (['PERMISSION_CHANGE', 'ROLE_CHANGE'].includes(eventType)) return 'MEDIUM';
    return 'LOW';
  }
}