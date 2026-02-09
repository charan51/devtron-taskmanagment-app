export interface ApiKey {
  id: string;
  name: string;
  key: string;
  environment: 'development' | 'staging' | 'production';
  permissions: string[];
  createdAt: Date;
  lastUsed?: Date;
  expiresAt?: Date;
  status: 'active' | 'revoked' | 'expired';
  usageCount: number;
  rateLimit?: number;
}

export interface CreateApiKeyRequest {
  name: string;
  environment: 'development' | 'staging' | 'production';
  permissions: string[];
  expiresAt?: Date;
  rateLimit?: number;
}

export interface UpdateApiKeyRequest {
  name?: string;
  permissions?: string[];
  status?: 'active' | 'revoked';
  rateLimit?: number;
}

export interface Webhook {
  id: string;
  url: string;
  events: string[];
  secret: string;
  status: 'active' | 'inactive';
  createdAt: Date;
  lastTriggered?: Date;
  failureCount: number;
  retryPolicy: 'none' | 'linear' | 'exponential';
}

export interface CreateWebhookRequest {
  url: string;
  events: string[];
  retryPolicy?: 'none' | 'linear' | 'exponential';
}

export interface UpdateWebhookRequest {
  url?: string;
  events?: string[];
  status?: 'active' | 'inactive';
  retryPolicy?: 'none' | 'linear' | 'exponential';
}

export interface ApiEndpoint {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  path: string;
  description: string;
  parameters?: ApiParameter[];
  requestBody?: ApiSchema;
  responses: ApiResponse[];
  authentication: boolean;
  rateLimit?: string;
}

export interface ApiParameter {
  name: string;
  in: 'path' | 'query' | 'header';
  required: boolean;
  type: string;
  description: string;
}

export interface ApiSchema {
  type: string;
  properties: Record<string, any>;
  required?: string[];
}

export interface ApiResponse {
  status: number;
  description: string;
  schema?: ApiSchema;
}

export interface ApiDocumentation {
  title: string;
  version: string;
  description: string;
  baseUrl: string;
  endpoints: ApiEndpoint[];
}

export interface Integration {
  id: string;
  name: string;
  description: string;
  category: string;
  icon: string;
  provider: string;
  status: 'available' | 'installed' | 'coming-soon';
  features: string[];
  documentation?: string;
  setupUrl?: string;
}

export interface ApiManagement {
  id: string;
  apiKeys: ApiKey[];
  webhooks: Webhook[];
  documentation: ApiDocumentation;
  integrations: Integration[];
  createdAt: Date;
  updatedAt: Date;
}