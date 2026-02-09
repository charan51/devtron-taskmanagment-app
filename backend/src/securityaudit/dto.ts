import { Types } from 'mongoose';

/**
 * Create AuditLog DTO
 */
export interface CreateAuditLogDto {
  userId: string | Types.ObjectId;
  actionType: string;
  resourceType: string;
  resourceId?: string;
  oldValues?: string;
  newValues?: string;
  ipAddress: string;
  userAgent: string;
}

/**
 * AuditLog Query Filter DTO
 */
export interface AuditLogFilterDto {
  userId?: string;
  actionType?: string;
  resourceType?: string;
  resourceId?: string;
  ipAddress?: string;
  startDate?: Date;
  endDate?: Date;
  skip?: number;
  limit?: number;
  includeValues?: boolean; // Whether to include oldValues/newValues
}

/**
 * AuditLog Response DTO
 */
export interface AuditLogResponseDto {
  id: string;
  userId: string;
  actionType: string;
  resourceType: string;
  resourceId?: string;
  oldValues?: string;
  newValues?: string;
  ipAddress: string;
  userAgent: string;
  createdAt: Date;
}

/**
 * Security Event DTO
 * Aggregated security events for monitoring
 */
export interface SecurityEventDto {
  eventType: string;
  count: number;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  firstOccurrence: Date;
  lastOccurrence: Date;
  affectedUsers: number;
  ipAddresses: string[];
}

/**
 * Audit Export Request DTO
 */
export interface AuditExportRequestDto {
  format: 'JSON' | 'CSV' | 'PDF';
  filters: AuditLogFilterDto;
  includeValues?: boolean;
  columns?: string[];
}

/**
 * Audit Export Response DTO
 */
export interface AuditExportResponseDto {
  exportId: string;
  format: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  downloadUrl?: string;
  recordCount: number;
  createdAt: Date;
  expiresAt: Date;
}

/**
 * Create SecurityEncryptionKey DTO
 */
export interface CreateSecurityEncryptionKeyDto {
  keyName: string;
  keyType: string;
  algorithm: string;
}

/**
 * Update SecurityEncryptionKey DTO
 */
export interface UpdateSecurityEncryptionKeyDto {
  isActive?: boolean;
}

/**
 * SecurityEncryptionKey Response DTO
 */
export interface SecurityEncryptionKeyResponseDto {
  id: string;
  keyName: string;
  keyType: string;
  algorithm: string;
  isActive: boolean;
  createdAt: Date;
  rotatedAt?: Date;
}

/**
 * Key Rotation Request DTO
 */
export interface KeyRotationRequestDto {
  keyId: string;
  newAlgorithm?: string;
}

/**
 * Compliance Report Request DTO
 */
export interface ComplianceReportRequestDto {
  reportType: 'GDPR' | 'HIPAA' | 'SOC2' | 'ISO27001' | 'PCI_DSS';
  startDate: Date;
  endDate: Date;
  includeDetails?: boolean;
}

/**
 * Compliance Report Response DTO
 */
export interface ComplianceReportResponseDto {
  reportType: string;
  period: {
    startDate: Date;
    endDate: Date;
  };
  summary: {
    totalEvents: number;
    securityIncidents: number;
    dataAccessEvents: number;
    dataModifications: number;
    failedLoginAttempts: number;
    privilegedActions: number;
  };
  compliance: {
    status: 'COMPLIANT' | 'NON_COMPLIANT' | 'NEEDS_REVIEW';
    score: number;
    issues: string[];
    recommendations: string[];
  };
  generatedAt: Date;
}

/**
 * Paginated Response Wrapper
 */
export interface PaginatedAuditLogsDto {
  data: AuditLogResponseDto[];
  pagination: {
    total: number;
    skip: number;
    limit: number;
    hasMore: boolean;
  };
}