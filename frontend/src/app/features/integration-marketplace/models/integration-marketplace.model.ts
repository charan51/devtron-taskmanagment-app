export interface IntegrationMarketplace {
  id: string;
  name: string;
  description: string;
  category: IntegrationCategory;
  provider: string;
  logoUrl?: string;
  version: string;
  status: IntegrationStatus;
  isInstalled: boolean;
  installCount: number;
  rating: number;
  reviewCount: number;
  pricing: PricingModel;
  features: string[];
  requiredScopes: string[];
  webhookUrl?: string;
  apiEndpoint?: string;
  documentationUrl?: string;
  supportUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IntegrationConfig {
  id: string;
  integrationId: string;
  apiKey?: string;
  apiSecret?: string;
  webhookSecret?: string;
  customSettings: Record<string, any>;
  isActive: boolean;
  installedAt: Date;
  lastSyncAt?: Date;
}

export interface CreateIntegrationMarketplace {
  name: string;
  description: string;
  category: IntegrationCategory;
  provider: string;
  logoUrl?: string;
  version: string;
  pricing: PricingModel;
  features: string[];
  requiredScopes: string[];
  apiEndpoint?: string;
  documentationUrl?: string;
  supportUrl?: string;
}

export interface UpdateIntegrationMarketplace {
  name?: string;
  description?: string;
  category?: IntegrationCategory;
  logoUrl?: string;
  version?: string;
  status?: IntegrationStatus;
  pricing?: PricingModel;
  features?: string[];
  requiredScopes?: string[];
  apiEndpoint?: string;
  documentationUrl?: string;
  supportUrl?: string;
}

export interface InstallIntegrationRequest {
  integrationId: string;
  apiKey?: string;
  apiSecret?: string;
  webhookSecret?: string;
  customSettings?: Record<string, any>;
}

export enum IntegrationCategory {
  CRM = 'CRM',
  COMMUNICATION = 'COMMUNICATION',
  PRODUCTIVITY = 'PRODUCTIVITY',
  ANALYTICS = 'ANALYTICS',
  STORAGE = 'STORAGE',
  PAYMENT = 'PAYMENT',
  MARKETING = 'MARKETING',
  HR = 'HR',
  DEVELOPMENT = 'DEVELOPMENT',
  OTHER = 'OTHER'
}

export enum IntegrationStatus {
  ACTIVE = 'ACTIVE',
  BETA = 'BETA',
  DEPRECATED = 'DEPRECATED',
  COMING_SOON = 'COMING_SOON'
}

export enum PricingModel {
  FREE = 'FREE',
  FREEMIUM = 'FREEMIUM',
  PAID = 'PAID',
  ENTERPRISE = 'ENTERPRISE'
}

export interface IntegrationSearchParams {
  search?: string;
  category?: IntegrationCategory;
  status?: IntegrationStatus;
  pricing?: PricingModel;
  isInstalled?: boolean;
  sortBy?: 'name' | 'rating' | 'installCount' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
}