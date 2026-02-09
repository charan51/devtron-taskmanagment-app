import { Injectable, inject } from '@angular/core';
import { ApiService } from '@core/services/api.service';
import {
  ApiManagement,
  ApiKey,
  CreateApiKeyRequest,
  UpdateApiKeyRequest,
  Webhook,
  CreateWebhookRequest,
  UpdateWebhookRequest,
  ApiDocumentation,
  Integration
} from './models/api-management.model';

@Injectable({ providedIn: 'root' })
export class ApiManagementService {
  private api = inject(ApiService);
  private basePath = '/api/apimanagement';

  // Main API Management endpoints
  getAll() {
    return this.api.get<ApiManagement[]>(this.basePath);
  }

  getById(id: string) {
    return this.api.get<ApiManagement>(`${this.basePath}/${id}`);
  }

  create(data: Partial<ApiManagement>) {
    return this.api.post<ApiManagement>(this.basePath, data);
  }

  update(id: string, data: Partial<ApiManagement>) {
    return this.api.put<ApiManagement>(`${this.basePath}/${id}`, data);
  }

  delete(id: string) {
    return this.api.delete(`${this.basePath}/${id}`);
  }

  // API Key Management
  getApiKeys() {
    return this.api.get<ApiKey[]>(`${this.basePath}/keys`);
  }

  getApiKeyById(id: string) {
    return this.api.get<ApiKey>(`${this.basePath}/keys/${id}`);
  }

  createApiKey(data: CreateApiKeyRequest) {
    return this.api.post<ApiKey>(`${this.basePath}/keys`, data);
  }

  updateApiKey(id: string, data: UpdateApiKeyRequest) {
    return this.api.put<ApiKey>(`${this.basePath}/keys/${id}`, data);
  }

  revokeApiKey(id: string) {
    return this.api.delete(`${this.basePath}/keys/${id}`);
  }

  regenerateApiKey(id: string) {
    return this.api.post<ApiKey>(`${this.basePath}/keys/${id}/regenerate`, {});
  }

  // Webhook Management
  getWebhooks() {
    return this.api.get<Webhook[]>(`${this.basePath}/webhooks`);
  }

  getWebhookById(id: string) {
    return this.api.get<Webhook>(`${this.basePath}/webhooks/${id}`);
  }

  createWebhook(data: CreateWebhookRequest) {
    return this.api.post<Webhook>(`${this.basePath}/webhooks`, data);
  }

  updateWebhook(id: string, data: UpdateWebhookRequest) {
    return this.api.put<Webhook>(`${this.basePath}/webhooks/${id}`, data);
  }

  deleteWebhook(id: string) {
    return this.api.delete(`${this.basePath}/webhooks/${id}`);
  }

  testWebhook(id: string) {
    return this.api.post(`${this.basePath}/webhooks/${id}/test`, {});
  }

  // API Documentation
  getDocumentation() {
    return this.api.get<ApiDocumentation>(`${this.basePath}/documentation`);
  }

  // Integrations
  getIntegrations() {
    return this.api.get<Integration[]>(`${this.basePath}/integrations`);
  }

  getIntegrationById(id: string) {
    return this.api.get<Integration>(`${this.basePath}/integrations/${id}`);
  }

  installIntegration(id: string) {
    return this.api.post<Integration>(`${this.basePath}/integrations/${id}/install`, {});
  }

  uninstallIntegration(id: string) {
    return this.api.delete(`${this.basePath}/integrations/${id}/install`);
  }
}