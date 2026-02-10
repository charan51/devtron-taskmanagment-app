export interface ApiKey {
  id: string;
  name: string;
  key: string;
  createdAt: Date;
  lastUsedAt?: Date;
  expiresAt?: Date;
  status: 'active' | 'revoked' | 'expired';
  permissions: string[];
  rateLimit: RateLimit;
}

export interface RateLimit {
  requestsPerMinute: number;
  requestsPerHour: number;
  requestsPerDay: number;
  currentUsage: {
    minute: number;
    hour: number;
    day: number;
  };
}

export interface Webhook {
  id: string;
  url: string;
  events: string[];
  secret: string;
  active: boolean;
  createdAt: Date;
  lastTriggeredAt?: Date;
}

export interface ApiDocumentation {
  id: string;
  title: string;
  description: string;
  version: string;
  endpoints: ApiEndpoint[];
}

export interface ApiEndpoint {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  path: string;
  description: string;
  parameters?: Parameter[];
  requestBody?: RequestBody;
  responses: Response[];
  examples: Example[];
}

export interface Parameter {
  name: string;
  in: 'path' | 'query' | 'header';
  required: boolean;
  type: string;
  description: string;
}

export interface RequestBody {
  contentType: string;
  schema: any;
  example: any;
}

export interface Response {
  status: number;
  description: string;
  schema?: any;
  example?: any;
}

export interface Example {
  language: string;
  code: string;
}

export interface SdkDownload {
  language: string;
  version: string;
  downloadUrl: string;
  documentation: string;
  size: string;
}

export interface CreateApiKeyRequest {
  name: string;
  permissions: string[];
  expiresInDays?: number;
}

export interface CreateWebhookRequest {
  url: string;
  events: string[];
  active: boolean;
}

export interface ApiAccess {
  id: string;
  apiKeys: ApiKey[];
  webhooks: Webhook[];
  documentation: ApiDocumentation;
  sdks: SdkDownload[];
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}