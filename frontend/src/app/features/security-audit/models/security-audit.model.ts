export interface SecurityAudit {
  id: string;
  timestamp: Date;
  eventType: SecurityEventType;
  severity: SecuritySeverity;
  userId?: string;
  userName?: string;
  ipAddress?: string;
  action: string;
  resource?: string;
  status: 'success' | 'failure' | 'warning';
  details?: string;
  metadata?: Record<string, any>;
}

export enum SecurityEventType {
  LOGIN = 'login',
  LOGOUT = 'logout',
  ACCESS_DENIED = 'access_denied',
  PASSWORD_CHANGE = 'password_change',
  PERMISSION_CHANGE = 'permission_change',
  DATA_ACCESS = 'data_access',
  DATA_MODIFICATION = 'data_modification',
  ENCRYPTION_EVENT = 'encryption_event',
  COMPLIANCE_CHECK = 'compliance_check',
  SECURITY_ALERT = 'security_alert',
  CONFIGURATION_CHANGE = 'configuration_change'
}

export enum SecuritySeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}

export interface SecuritySettings {
  id: string;
  passwordPolicy: PasswordPolicy;
  sessionTimeout: number;
  mfaEnabled: boolean;
  ipWhitelist: string[];
  encryptionEnabled: boolean;
  auditLogRetention: number;
  lastUpdated: Date;
  updatedBy?: string;
}

export interface PasswordPolicy {
  minLength: number;
  requireUppercase: boolean;
  requireLowercase: boolean;
  requireNumbers: boolean;
  requireSpecialChars: boolean;
  expirationDays: number;
  preventReuse: number;
}

export interface EncryptionStatus {
  id: string;
  dataAtRestEncrypted: boolean;
  dataInTransitEncrypted: boolean;
  encryptionAlgorithm: string;
  keyRotationEnabled: boolean;
  lastKeyRotation?: Date;
  nextKeyRotation?: Date;
  encryptedDataVolume: number;
  status: 'healthy' | 'warning' | 'critical';
}

export interface ComplianceReport {
  id: string;
  reportType: ComplianceType;
  generatedAt: Date;
  period: {
    start: Date;
    end: Date;
  };
  status: 'compliant' | 'non-compliant' | 'partial';
  score: number;
  findings: ComplianceFinding[];
  recommendations: string[];
}

export enum ComplianceType {
  GDPR = 'gdpr',
  HIPAA = 'hipaa',
  SOC2 = 'soc2',
  ISO27001 = 'iso27001',
  PCI_DSS = 'pci_dss'
}

export interface ComplianceFinding {
  id: string;
  category: string;
  severity: SecuritySeverity;
  description: string;
  remediation?: string;
  status: 'open' | 'in-progress' | 'resolved';
}

export interface AuditLogFilter {
  startDate?: Date;
  endDate?: Date;
  eventType?: SecurityEventType;
  severity?: SecuritySeverity;
  userId?: string;
  status?: string;
  searchTerm?: string;
}

export interface CreateSecurityAudit {
  eventType: SecurityEventType;
  severity: SecuritySeverity;
  userId?: string;
  userName?: string;
  ipAddress?: string;
  action: string;
  resource?: string;
  status: 'success' | 'failure' | 'warning';
  details?: string;
  metadata?: Record<string, any>;
}

export interface UpdateSecurityAudit {
  eventType?: SecurityEventType;
  severity?: SecuritySeverity;
  status?: 'success' | 'failure' | 'warning';
  details?: string;
  metadata?: Record<string, any>;
}