import mongoose, { Schema, Document, Types } from 'mongoose';

/**
 * AuditLog Interface
 * Tracks all security-relevant actions and changes in the system
 */
export interface IAuditLog extends Document {
  userId: Types.ObjectId;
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
 * SecurityEncryptionKey Interface
 * Manages encryption keys for data protection and compliance
 */
export interface ISecurityEncryptionKey extends Document {
  keyName: string;
  keyType: string;
  algorithm: string;
  isActive: boolean;
  createdAt: Date;
  rotatedAt?: Date;
}

/**
 * AuditLog Schema
 * Comprehensive audit logging for security and compliance
 */
const AuditLogSchema = new Schema<IAuditLog>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  actionType: {
    type: String,
    required: true,
    enum: [
      'CREATE',
      'READ',
      'UPDATE',
      'DELETE',
      'LOGIN',
      'LOGOUT',
      'LOGIN_FAILED',
      'PASSWORD_CHANGE',
      'PASSWORD_RESET',
      'PERMISSION_CHANGE',
      'ROLE_CHANGE',
      'DATA_EXPORT',
      'DATA_IMPORT',
      'API_KEY_CREATED',
      'API_KEY_REVOKED',
      'ENCRYPTION_KEY_ROTATED',
      'SECURITY_EVENT',
      'COMPLIANCE_REPORT',
      'OTHER'
    ],
    index: true
  },
  resourceType: {
    type: String,
    required: true,
    index: true
  },
  resourceId: {
    type: String,
    index: true
  },
  oldValues: {
    type: String,
    select: false // Sensitive data, only fetch when explicitly requested
  },
  newValues: {
    type: String,
    select: false // Sensitive data, only fetch when explicitly requested
  },
  ipAddress: {
    type: String,
    required: true,
    index: true
  },
  userAgent: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  }
}, {
  timestamps: false, // Using custom createdAt
  collection: 'audit_logs'
});

// Compound indexes for common queries
AuditLogSchema.index({ userId: 1, createdAt: -1 });
AuditLogSchema.index({ actionType: 1, createdAt: -1 });
AuditLogSchema.index({ resourceType: 1, resourceId: 1, createdAt: -1 });
AuditLogSchema.index({ ipAddress: 1, createdAt: -1 });

/**
 * SecurityEncryptionKey Schema
 * Manages encryption keys with rotation support
 */
const SecurityEncryptionKeySchema = new Schema<ISecurityEncryptionKey>({
  keyName: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  keyType: {
    type: String,
    required: true,
    enum: ['AES', 'RSA', 'HMAC', 'JWT_SECRET', 'API_KEY_SECRET', 'DATA_ENCRYPTION'],
    index: true
  },
  algorithm: {
    type: String,
    required: true,
    enum: ['AES-256-GCM', 'AES-256-CBC', 'RSA-2048', 'RSA-4096', 'HMAC-SHA256', 'HMAC-SHA512']
  },
  isActive: {
    type: Boolean,
    required: true,
    default: true,
    index: true
  },
  createdAt: {
    type: Date,
    default: Date.now,
    immutable: true
  },
  rotatedAt: {
    type: Date
  }
}, {
  timestamps: false,
  collection: 'security_encryption_keys'
});

// Ensure only one active key per type
SecurityEncryptionKeySchema.index({ keyType: 1, isActive: 1 }, { unique: true, partialFilterExpression: { isActive: true } });

export const AuditLog = mongoose.model<IAuditLog>('AuditLog', AuditLogSchema);
export const SecurityEncryptionKey = mongoose.model<ISecurityEncryptionKey>('SecurityEncryptionKey', SecurityEncryptionKeySchema);