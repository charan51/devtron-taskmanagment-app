export interface UserModule {
  id: string;
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  avatarUrl?: string;
  bio?: string;
  jobTitle?: string;
  department?: string;
  location?: string;
  timezone?: string;
  language?: string;
  emailNotifications: boolean;
  pushNotifications: boolean;
  smsNotifications: boolean;
  twoFactorEnabled: boolean;
  theme: 'light' | 'dark' | 'system';
  createdAt: string;
  updatedAt: string;
}

export interface UpdateUserProfileDto {
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  bio?: string;
  jobTitle?: string;
  department?: string;
  location?: string;
  avatarUrl?: string;
}

export interface UpdateUserSettingsDto {
  timezone?: string;
  language?: string;
  emailNotifications?: boolean;
  pushNotifications?: boolean;
  smsNotifications?: boolean;
  twoFactorEnabled?: boolean;
  theme?: 'light' | 'dark' | 'system';
}

export interface CreateUserModuleDto {
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  emailNotifications?: boolean;
  pushNotifications?: boolean;
  smsNotifications?: boolean;
  theme?: 'light' | 'dark' | 'system';
}

export interface ChangePasswordDto {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface AccountDeletionRequest {
  password: string;
  reason?: string;
  feedback?: string;
}