export interface AccountSettings {
  id: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  avatar?: string;
  bio?: string;
  jobTitle?: string;
  department?: string;
  location?: string;
}

export interface UserPreferences {
  id: string;
  userId: string;
  theme: 'light' | 'dark' | 'system';
  language: string;
  timezone: string;
  dateFormat: string;
  timeFormat: '12h' | '24h';
}

export interface NotificationSettings {
  id: string;
  userId: string;
  emailNotifications: boolean;
  pushNotifications: boolean;
  smsNotifications: boolean;
  notificationTypes: {
    systemUpdates: boolean;
    securityAlerts: boolean;
    accountActivity: boolean;
    marketing: boolean;
    newsletter: boolean;
  };
}

export interface SecuritySettings {
  id: string;
  userId: string;
  twoFactorEnabled: boolean;
  lastPasswordChange: Date;
  activeSessions: Session[];
  loginHistory: LoginHistory[];
}

export interface Session {
  id: string;
  deviceName: string;
  browser: string;
  location: string;
  ipAddress: string;
  lastActive: Date;
  current: boolean;
}

export interface LoginHistory {
  id: string;
  timestamp: Date;
  ipAddress: string;
  location: string;
  device: string;
  success: boolean;
}

export interface UpdateProfileRequest {
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  bio?: string;
  jobTitle?: string;
  department?: string;
  location?: string;
}

export interface UpdatePreferencesRequest {
  theme: 'light' | 'dark' | 'system';
  language: string;
  timezone: string;
  dateFormat: string;
  timeFormat: '12h' | '24h';
}

export interface UpdateNotificationSettingsRequest {
  emailNotifications: boolean;
  pushNotifications: boolean;
  smsNotifications: boolean;
  notificationTypes: {
    systemUpdates: boolean;
    securityAlerts: boolean;
    accountActivity: boolean;
    marketing: boolean;
    newsletter: boolean;
  };
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface AccountDeletionRequest {
  password: string;
  reason?: string;
  feedback?: string;
}