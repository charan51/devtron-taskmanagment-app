export interface NotificationModule {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  actionUrl?: string;
  metadata?: Record<string, any>;
  createdAt: Date;
  readAt?: Date;
}

export enum NotificationType {
  INFO = 'INFO',
  SUCCESS = 'SUCCESS',
  WARNING = 'WARNING',
  ERROR = 'ERROR',
  SYSTEM = 'SYSTEM',
  APPLICATION = 'APPLICATION',
  OFFER = 'OFFER',
  INTERVIEW = 'INTERVIEW'
}

export interface CreateNotification {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  actionUrl?: string;
  metadata?: Record<string, any>;
}

export interface UpdateNotification {
  read?: boolean;
  readAt?: Date;
}

export interface EmailPreferences {
  id: string;
  userId: string;
  applicationUpdates: boolean;
  interviewReminders: boolean;
  offerNotifications: boolean;
  systemAnnouncements: boolean;
  weeklyDigest: boolean;
  instantNotifications: boolean;
  updatedAt: Date;
}

export interface UpdateEmailPreferences {
  applicationUpdates?: boolean;
  interviewReminders?: boolean;
  offerNotifications?: boolean;
  systemAnnouncements?: boolean;
  weeklyDigest?: boolean;
  instantNotifications?: boolean;
}

export interface NotificationStats {
  total: number;
  unread: number;
  byType: Record<NotificationType, number>;
}