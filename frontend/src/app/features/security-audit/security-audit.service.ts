import { Injectable, inject } from '@angular/core';
import { ApiService } from '@core/services/api.service';
import {
  SecurityAudit,
  CreateSecurityAudit,
  UpdateSecurityAudit,
  AuditLogFilter,
  SecuritySettings,
  EncryptionStatus,
  ComplianceReport,
  ComplianceType
} from './models/security-audit.model';

@Injectable({ providedIn: 'root' })
export class SecurityAuditService {
  private api = inject(ApiService);
  private basePath = '/api/securityaudit';

  // Core CRUD operations
  getAll() {
    return this.api.get<SecurityAudit[]>(this.basePath);
  }

  getById(id: string) {
    return this.api.get<SecurityAudit>(`${this.basePath}/${id}`);
  }

  create(data: CreateSecurityAudit) {
    return this.api.post<SecurityAudit>(this.basePath, data);
  }

  update(id: string, data: UpdateSecurityAudit) {
    return this.api.put<SecurityAudit>(`${this.basePath}/${id}`, data);
  }

  delete(id: string) {
    return this.api.delete<void>(`${this.basePath}/${id}`);
  }

  // Audit log specific operations
  getAuditLogs(filter?: AuditLogFilter) {
    const params = this.buildFilterParams(filter);
    return this.api.get<SecurityAudit[]>(`${this.basePath}/logs`, { params });
  }

  getAuditLogsByDateRange(startDate: Date, endDate: Date) {
    return this.api.get<SecurityAudit[]>(`${this.basePath}/logs/range`, {
      params: {
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString()
      }
    });
  }

  getAuditLogsByUser(userId: string) {
    return this.api.get<SecurityAudit[]>(`${this.basePath}/logs/user/${userId}`);
  }

  exportAuditLogs(filter?: AuditLogFilter) {
    const params = this.buildFilterParams(filter);
    return this.api.get<Blob>(`${this.basePath}/logs/export`, {
      params,
      responseType: 'blob' as any
    });
  }

  // Security settings operations
  getSecuritySettings() {
    return this.api.get<SecuritySettings>(`${this.basePath}/settings`);
  }

  updateSecuritySettings(settings: Partial<SecuritySettings>) {
    return this.api.put<SecuritySettings>(`${this.basePath}/settings`, settings);
  }

  // Encryption status operations
  getEncryptionStatus() {
    return this.api.get<EncryptionStatus>(`${this.basePath}/encryption/status`);
  }

  rotateEncryptionKeys() {
    return this.api.post<EncryptionStatus>(`${this.basePath}/encryption/rotate`, {});
  }

  // Compliance reporting operations
  getComplianceReports() {
    return this.api.get<ComplianceReport[]>(`${this.basePath}/compliance/reports`);
  }

  getComplianceReport(id: string) {
    return this.api.get<ComplianceReport>(`${this.basePath}/compliance/reports/${id}`);
  }

  generateComplianceReport(type: ComplianceType, startDate: Date, endDate: Date) {
    return this.api.post<ComplianceReport>(`${this.basePath}/compliance/generate`, {
      type,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString()
    });
  }

  exportComplianceReport(id: string) {
    return this.api.get<Blob>(`${this.basePath}/compliance/reports/${id}/export`, {
      responseType: 'blob' as any
    });
  }

  // Security analytics
  getSecurityMetrics(days: number = 30) {
    return this.api.get<any>(`${this.basePath}/metrics`, {
      params: { days: days.toString() }
    });
  }

  getSecurityAlerts() {
    return this.api.get<SecurityAudit[]>(`${this.basePath}/alerts`);
  }

  acknowledgeAlert(id: string) {
    return this.api.post<void>(`${this.basePath}/alerts/${id}/acknowledge`, {});
  }

  // Helper methods
  private buildFilterParams(filter?: AuditLogFilter): Record<string, string> {
    if (!filter) return {};

    const params: Record<string, string> = {};

    if (filter.startDate) {
      params['startDate'] = filter.startDate.toISOString();
    }
    if (filter.endDate) {
      params['endDate'] = filter.endDate.toISOString();
    }
    if (filter.eventType) {
      params['eventType'] = filter.eventType;
    }
    if (filter.severity) {
      params['severity'] = filter.severity;
    }
    if (filter.userId) {
      params['userId'] = filter.userId;
    }
    if (filter.status) {
      params['status'] = filter.status;
    }
    if (filter.searchTerm) {
      params['search'] = filter.searchTerm;
    }

    return params;
  }
}