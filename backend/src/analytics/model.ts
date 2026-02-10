import mongoose, { Schema, Document, Types } from 'mongoose';

/**
 * AnalyticsEvent Interface
 * Tracks user events and interactions for analytics purposes
 */
export interface IAnalyticsEvent extends Document {
  userId: Types.ObjectId;
  eventType: string;
  eventCategory: string;
  eventData: Record<string, any>;
  userAgent: string;
  ipAddress: string;
  createdAt: Date;
}

/**
 * DashboardReport Interface
 * Stores custom dashboard reports and configurations
 */
export interface IDashboardReport extends Document {
  userId: Types.ObjectId;
  reportName: string;
  reportType: string;
  dateRange: string;
  startDate: Date;
  endDate: Date;
  metrics: string[];
  filters?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * AnalyticsEvent Schema
 * Captures all user interactions and system events for analytics
 */
const AnalyticsEventSchema = new Schema<IAnalyticsEvent>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    index: true
  },
  eventType: {
    type: String,
    required: [true, 'Event type is required'],
    trim: true,
    maxlength: [100, 'Event type cannot exceed 100 characters'],
    index: true
  },
  eventCategory: {
    type: String,
    required: [true, 'Event category is required'],
    trim: true,
    enum: {
      values: ['user_action', 'system_event', 'api_call', 'page_view', 'error', 'performance', 'security'],
      message: '{VALUE} is not a valid event category'
    },
    index: true
  },
  eventData: {
    type: Schema.Types.Mixed,
    required: [true, 'Event data is required'],
    validate: {
      validator: function(v: any) {
        return typeof v === 'object' && v !== null;
      },
      message: 'Event data must be a valid object'
    }
  },
  userAgent: {
    type: String,
    required: [true, 'User agent is required'],
    trim: true,
    maxlength: [500, 'User agent cannot exceed 500 characters']
  },
  ipAddress: {
    type: String,
    required: [true, 'IP address is required'],
    trim: true,
    validate: {
      validator: function(v: string) {
        // IPv4 or IPv6 validation
        const ipv4Regex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
        const ipv6Regex = /^(?:[A-F0-9]{1,4}:){7}[A-F0-9]{1,4}$/i;
        return ipv4Regex.test(v) || ipv6Regex.test(v);
      },
      message: 'Invalid IP address format'
    }
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  }
}, {
  timestamps: false,
  collection: 'analytics_events'
});

// Indexes for performance optimization
AnalyticsEventSchema.index({ userId: 1, createdAt: -1 });
AnalyticsEventSchema.index({ eventType: 1, createdAt: -1 });
AnalyticsEventSchema.index({ eventCategory: 1, createdAt: -1 });
AnalyticsEventSchema.index({ createdAt: -1 });

/**
 * DashboardReport Schema
 * Stores user-created custom dashboard reports and configurations
 */
const DashboardReportSchema = new Schema<IDashboardReport>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    index: true
  },
  reportName: {
    type: String,
    required: [true, 'Report name is required'],
    trim: true,
    minlength: [3, 'Report name must be at least 3 characters'],
    maxlength: [100, 'Report name cannot exceed 100 characters']
  },
  reportType: {
    type: String,
    required: [true, 'Report type is required'],
    trim: true,
    enum: {
      values: ['summary', 'detailed', 'comparison', 'trend', 'custom', 'realtime'],
      message: '{VALUE} is not a valid report type'
    }
  },
  dateRange: {
    type: String,
    required: [true, 'Date range is required'],
    trim: true,
    enum: {
      values: ['today', 'yesterday', 'last_7_days', 'last_30_days', 'last_90_days', 'this_month', 'last_month', 'this_year', 'custom'],
      message: '{VALUE} is not a valid date range'
    }
  },
  startDate: {
    type: Date,
    required: [true, 'Start date is required'],
    validate: {
      validator: function(this: IDashboardReport, v: Date) {
        return v <= this.endDate;
      },
      message: 'Start date must be before or equal to end date'
    }
  },
  endDate: {
    type: Date,
    required: [true, 'End date is required'],
    validate: {
      validator: function(v: Date) {
        return v <= new Date();
      },
      message: 'End date cannot be in the future'
    }
  },
  metrics: {
    type: [String],
    required: [true, 'At least one metric is required'],
    validate: {
      validator: function(v: string[]) {
        return Array.isArray(v) && v.length > 0 && v.length <= 20;
      },
      message: 'Metrics must be an array with 1-20 items'
    }
  },
  filters: {
    type: Schema.Types.Mixed,
    default: {},
    validate: {
      validator: function(v: any) {
        return typeof v === 'object';
      },
      message: 'Filters must be a valid object'
    }
  }
}, {
  timestamps: true,
  collection: 'dashboard_reports'
});

// Indexes for performance
DashboardReportSchema.index({ userId: 1, createdAt: -1 });
DashboardReportSchema.index({ reportType: 1 });
DashboardReportSchema.index({ startDate: 1, endDate: 1 });

// Compound index for common queries
DashboardReportSchema.index({ userId: 1, reportType: 1, createdAt: -1 });

export const AnalyticsEvent = mongoose.model<IAnalyticsEvent>('AnalyticsEvent', AnalyticsEventSchema);
export const DashboardReport = mongoose.model<IDashboardReport>('DashboardReport', DashboardReportSchema);