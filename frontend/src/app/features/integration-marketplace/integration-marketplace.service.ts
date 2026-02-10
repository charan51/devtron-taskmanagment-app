import { Injectable, inject } from '@angular/core';
import { ApiService } from '@core/services/api.service';
import {
  IntegrationMarketplace,
  CreateIntegrationMarketplace,
  UpdateIntegrationMarketplace,
  IntegrationConfig,
  InstallIntegrationRequest,
  IntegrationSearchParams
} from './models/integration-marketplace.model';

@Injectable({ providedIn: 'root' })
export class IntegrationMarketplaceService {
  private api = inject(ApiService);
  private basePath = '/api/integrationmarketplace';

  /**
   * Get all integrations with optional filtering
   */
  getAll(params?: IntegrationSearchParams) {
    const queryParams = this.buildQueryParams(params);
    const url = queryParams ? `${this.basePath}?${queryParams}` : this.basePath;
    return this.api.get<IntegrationMarketplace[]>(url);
  }

  /**
   * Get integration by ID
   */
  getById(id: string) {
    return this.api.get<IntegrationMarketplace>(`${this.basePath}/${id}`);
  }

  /**
   * Create new integration
   */
  create(data: CreateIntegrationMarketplace) {
    return this.api.post<IntegrationMarketplace>(this.basePath, data);
  }

  /**
   * Update existing integration
   */
  update(id: string, data: UpdateIntegrationMarketplace) {
    return this.api.put<IntegrationMarketplace>(`${this.basePath}/${id}`, data);
  }

  /**
   * Delete integration
   */
  delete(id: string) {
    return this.api.delete<void>(`${this.basePath}/${id}`);
  }

  /**
   * Get installed integrations
   */
  getInstalled() {
    return this.api.get<IntegrationMarketplace[]>(`${this.basePath}/installed`);
  }

  /**
   * Install an integration
   */
  install(request: InstallIntegrationRequest) {
    return this.api.post<IntegrationConfig>(`${this.basePath}/install`, request);
  }

  /**
   * Uninstall an integration
   */
  uninstall(integrationId: string) {
    return this.api.delete<void>(`${this.basePath}/uninstall/${integrationId}`);
  }

  /**
   * Get integration configuration
   */
  getConfig(integrationId: string) {
    return this.api.get<IntegrationConfig>(`${this.basePath}/config/${integrationId}`);
  }

  /**
   * Update integration configuration
   */
  updateConfig(integrationId: string, config: Partial<IntegrationConfig>) {
    return this.api.put<IntegrationConfig>(`${this.basePath}/config/${integrationId}`, config);
  }

  /**
   * Test integration connection
   */
  testConnection(integrationId: string) {
    return this.api.post<{ success: boolean; message: string }>(
      `${this.basePath}/test/${integrationId}`,
      {}
    );
  }

  /**
   * Sync integration data
   */
  syncIntegration(integrationId: string) {
    return this.api.post<{ success: boolean; syncedAt: Date }>(
      `${this.basePath}/sync/${integrationId}`,
      {}
    );
  }

  private buildQueryParams(params?: IntegrationSearchParams): string {
    if (!params) return '';
    
    const queryParts: string[] = [];
    
    if (params.search) queryParts.push(`search=${encodeURIComponent(params.search)}`);
    if (params.category) queryParts.push(`category=${params.category}`);
    if (params.status) queryParts.push(`status=${params.status}`);
    if (params.pricing) queryParts.push(`pricing=${params.pricing}`);
    if (params.isInstalled !== undefined) queryParts.push(`isInstalled=${params.isInstalled}`);
    if (params.sortBy) queryParts.push(`sortBy=${params.sortBy}`);
    if (params.sortOrder) queryParts.push(`sortOrder=${params.sortOrder}`);
    
    return queryParts.join('&');
  }
}