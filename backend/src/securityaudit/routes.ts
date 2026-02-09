import { Router } from 'express';
import * as controller from './controller';
import { authMiddleware } from '../middleware/auth.middleware';
import { roleMiddleware } from '../middleware/role.middleware';

const router = Router();

/**
 * Audit Log Routes
 * All routes require authentication and admin/security role
 */

// Get audit logs with filtering
router.get(
  '/logs',
  authMiddleware,
  roleMiddleware(['admin', 'security_officer']),
  controller.getAuditLogs
);

// Get specific audit log by ID
router.get(
  '/logs/:id',
  authMiddleware,
  roleMiddleware(['admin', 'security_officer']),
  controller.getAuditLogById
);

// Get security events (aggregated)
router.get(
  '/events',
  authMiddleware,
  roleMiddleware(['admin', 'security_officer']),
  controller.getSecurityEvents
);

// Export audit logs
router.post(
  '/export',
  authMiddleware,
  roleMiddleware(['admin', 'security_officer']),
  controller.exportAuditLogs
);

// Generate compliance report
router.post(
  '/compliance/report',
  authMiddleware,
  roleMiddleware(['admin', 'compliance_officer']),
  controller.generateComplianceReport
);

/**
 * Encryption Key Management Routes
 * Restricted to admin only
 */

// Get all encryption keys
router.get(
  '/encryption-keys',
  authMiddleware,
  roleMiddleware(['admin']),
  controller.getEncryptionKeys
);

// Get specific encryption key
router.get(
  '/encryption-keys/:id',
  authMiddleware,
  roleMiddleware(['admin']),
  controller.getEncryptionKeyById
);

// Create new encryption key
router.post(
  '/encryption-keys',
  authMiddleware,
  roleMiddleware(['admin']),
  controller.createEncryptionKey
);

// Update encryption key
router.put(
  '/encryption-keys/:id',
  authMiddleware,
  roleMiddleware(['admin']),
  controller.updateEncryptionKey
);

// Rotate encryption key
router.post(
  '/encryption-keys/:id/rotate',
  authMiddleware,
  roleMiddleware(['admin']),
  controller.rotateEncryptionKey
);

// Delete (deactivate) encryption key
router.delete(
  '/encryption-keys/:id',
  authMiddleware,
  roleMiddleware(['admin']),
  controller.deleteEncryptionKey
);

export default router;