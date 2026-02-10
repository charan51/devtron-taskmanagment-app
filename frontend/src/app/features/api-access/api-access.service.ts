import { Injectable, inject } from '@angular/core';
import { ApiService } from '@core/services/api.service';
import {
  ApiAccess,
  ApiKey,
  CreateApiKeyRequest,
  Webhook,
  CreateWebhookRequest,
  ApiDocumentation,
  SdkDownload
} from './models/api-access.model';

@Injectable({ providedIn: 'root' })
export class ApiAccessService {
  private api = inject(ApiService);
  private basePath = '/api/apiaccess';

  // Main API Access endpoints
  getAll() {
    return this.api.get<ApiAccess[]>(this.basePath);
  }

  getById(id: string) {
    return this.api.get<ApiAccess>(`${this.basePath}/${id}`);
  }

  create(data: Partial<ApiAccess>) {
    return this.api.post<ApiAccess>(this.basePath, data);
  }

  update(id: string, data: Partial<ApiAccess>) {
    return this.api.put<ApiAccess>(`${this.basePath}/${id}`, data);
  }

  delete(id: string) {
    return this.api.delete<void>(`${this.basePath}/${id}`);
  }

  // API Key management
  getApiKeys() {
    return this.api.get<ApiKey[]>(`${this.basePath}/keys`);
  }

  createApiKey(data: CreateApiKeyRequest) {
    return this.api.post<ApiKey>(`${this.basePath}/keys`, data);
  }

  revokeApiKey(keyId: string) {
    return this.api.delete<void>(`${this.basePath}/keys/${keyId}`);
  }

  regenerateApiKey(keyId: string) {
    return this.api.post<ApiKey>(`${this.basePath}/keys/${keyId}/regenerate`, {});
  }

  // Webhook management
  getWebhooks() {
    return this.api.get<Webhook[]>(`${this.basePath}/webhooks`);
  }

  createWebhook(data: CreateWebhookRequest) {
    return this.api.post<Webhook>(`${this.basePath}/webhooks`, data);
  }

  updateWebhook(webhookId: string, data: Partial<CreateWebhookRequest>) {
    return this.api.put<Webhook>(`${this.basePath}/webhooks/${webhookId}`, data);
  }

  deleteWebhook(webhookId: string) {
    return this.api.delete<void>(`${this.basePath}/webhooks/${webhookId}`);
  }

  testWebhook(webhookId: string) {
    return this.api.post<{ success: boolean; message: string }>(
      `${this.basePath}/webhooks/${webhookId}/test`,
      {}
    );
  }

  // Documentation
  getDocumentation() {
    return this.api.get<ApiDocumentation>(`${this.basePath}/documentation`);
  }

  // SDK Downloads
  getSdkDownloads() {
    return this.api.get<SdkDownload[]>(`${this.basePath}/sdks`);
  }

  // Rate limit information
  getRateLimitStatus(keyId: string) {
    return this.api.get<ApiKey>(`${this.basePath}/keys/${keyId}/rate-limit`);
  }
}