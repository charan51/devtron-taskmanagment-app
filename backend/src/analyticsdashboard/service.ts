import { Types } from 'mongoose';
import { AnalyticsEvent, DashboardReport, IAnalyticsEvent, IDashboardReport } from './model';
import {
  CreateAnalyticsEventDto,
  CreateDashboardReportDto,
  UpdateDashboardReportDto,
  MetricsQueryDto,
  MetricsResponseDto,
  ChartQueryDto,
  ChartDataResponseDto,
  ExportReportDto,
  DashboardConfigDto,
  RealtimeQueryDto,
  RealtimeStatsDto
} from './dto';

// Import User model for validation
import mongoose from 'mongoose';

/**
 * AnalyticsDashboard Service
 * Handles all business logic for analytics events, metrics, reports, and dashboards
 */
export class AnalyticsDashboardService {
  /**
   * Validate if a user exists
   */
  private static async validateUserExists(userId: string | Types.ObjectId): Promise<boolean> {
    try {
      const User = mongoose.model('User');
      const user = await User.findById(userId);
      return user !== null;
    } catch (error) {
      return false;
    }
  }

  /**
   * Create a new analytics event
   */
  static async createEvent(data: CreateAnalyticsEventDto): Promise<IAnalyticsEvent> {
    // Validate user exists
    const userExists = await this.validateUserExists(data.userId);
    if (!userExists) {
      throw new Error('User not found');
    }

    const event = new AnalyticsEvent({
      userId: data.userId,
      eventType: data.eventType,
      eventCategory: data.eventCategory,
      eventData: data.eventData,
      userAgent: data.userAgent,
      ipAddress: data.ipAddress,
      createdAt: new Date()
    });

    return await event.save();
  }

  /**
   * Get analytics metrics based on query parameters
   */
  static async getMetrics(query: MetricsQueryDto): Promise<MetricsResponseDto> {
    const matchStage: any = {};

    // Date range filter
    if (query.startDate || query.endDate) {
      matchStage.createdAt = {};
      if (query.startDate) {
        matchStage.createdAt.$gte = new Date(query.startDate);
      }
      if (query.endDate) {
        matchStage.createdAt.$lte = new Date(query.endDate);
      }
    }

    // User filter
    if (query.userId) {
      matchStage.userId = new Types.ObjectId(query.userId);
    }

    // Event type filter
    if (query.eventType) {
      matchStage.eventType = query.eventType;
    }

    // Event category filter
    if (query.eventCategory) {
      matchStage.eventCategory = query.eventCategory;
    }

    // Get total events
    const totalEvents = await AnalyticsEvent.countDocuments(matchStage);

    // Get unique users
    const uniqueUsers = await AnalyticsEvent.distinct('userId', matchStage);

    // Get events by type
    const eventsByType = await AnalyticsEvent.aggregate([
      { $match: matchStage },
      { $group: { _id: '$eventType', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Get events by category
    const eventsByCategory = await AnalyticsEvent.aggregate([
      { $match: matchStage },
      { $group: { _id: '$eventCategory', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Get timeline data
    const groupByFormat = this.getDateGroupFormat(query.groupBy || 'day');
    const timeline = await AnalyticsEvent.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: groupByFormat,
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } },
      { $limit: 100 }
    ]);

    // Get top events
    const topEvents = await AnalyticsEvent.aggregate([
      { $match: matchStage },
      { $group: { _id: '$eventType', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    return {
      totalEvents,
      uniqueUsers: uniqueUsers.length,
      eventsByType: Object.fromEntries(eventsByType.map(e => [e._id, e.count])),
      eventsByCategory: Object.fromEntries(eventsByCategory.map(e => [e._id, e.count])),
      timeline: timeline.map(t => ({ date: t._id, count: t.count })),
      topEvents: topEvents.map(e => ({ eventType: e._id, count: e.count }))
    };
  }

  /**
   * Get chart data based on query parameters
   */
  static async getChartData(query: ChartQueryDto): Promise<ChartDataResponseDto> {
    const matchStage: any = {};

    // Date range filter
    if (query.startDate || query.endDate) {
      matchStage.createdAt = {};
      if (query.startDate) {
        matchStage.createdAt.$gte = new Date(query.startDate);
      }
      if (query.endDate) {
        matchStage.createdAt.$lte = new Date(query.endDate);
      }
    }

    // Apply additional filters
    if (query.filters) {
      Object.assign(matchStage, query.filters);
    }

    const groupByFormat = this.getDateGroupFormat(query.groupBy || 'day');

    // Aggregate data based on metric
    const aggregateData = await AnalyticsEvent.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: groupByFormat,
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const labels = aggregateData.map(d => d._id);
    const data = aggregateData.map(d => d.count);

    // Calculate metadata
    const total = data.reduce((sum, val) => sum + val, 0);
    const average = data.length > 0 ? total / data.length : 0;
    const min = data.length > 0 ? Math.min(...data) : 0;
    const max = data.length > 0 ? Math.max(...data) : 0;

    return {
      chartType: query.chartType,
      metric: query.metric,
      labels,
      datasets: [{
        label: query.metric,
        data,
        backgroundColor: this.getChartColors(query.chartType, data.length),
        borderColor: '#3b82f6'
      }],
      metadata: { total, average, min, max }
    };
  }

  /**
   * Create a new dashboard report
   */
  static async createReport(data: CreateDashboardReportDto): Promise<IDashboardReport> {
    // Validate user exists
    const userExists = await this.validateUserExists(data.userId);
    if (!userExists) {
      throw new Error('User not found');
    }

    // Parse dates if they are strings
    const startDate = typeof data.startDate === 'string' ? new Date(data.startDate) : data.startDate;
    const endDate = typeof data.endDate === 'string' ? new Date(data.endDate) : data.endDate;

    // Validate date range
    if (startDate > endDate) {
      throw new Error('Start date must be before or equal to end date');
    }

    const report = new DashboardReport({
      userId: data.userId,
      reportName: data.reportName,
      reportType: data.reportType,
      dateRange: data.dateRange,
      startDate,
      endDate,
      metrics: data.metrics,
      filters: data.filters || {}
    });

    return await report.save();
  }

  /**
   * Get all reports for a user
   */
  static async getReportsByUser(userId: string, skip = 0, limit = 100): Promise<IDashboardReport[]> {
    return await DashboardReport.find({ userId: new Types.ObjectId(userId) })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .exec();
  }

  /**
   * Get a report by ID
   */
  static async getReportById(id: string): Promise<IDashboardReport | null> {
    return await DashboardReport.findById(id).exec();
  }

  /**
   * Update a dashboard report
   */
  static async updateReport(id: string, data: UpdateDashboardReportDto): Promise<IDashboardReport | null> {
    // Parse dates if they are strings
    const updateData: any = { ...data };
    if (data.startDate) {
      updateData.startDate = typeof data.startDate === 'string' ? new Date(data.startDate) : data.startDate;
    }
    if (data.endDate) {
      updateData.endDate = typeof data.endDate === 'string' ? new Date(data.endDate) : data.endDate;
    }

    return await DashboardReport.findByIdAndUpdate(id, updateData, { new: true, runValidators: true }).exec();
  }

  /**
   * Delete a dashboard report
   */
  static async deleteReport(id: string): Promise<boolean> {
    const result = await DashboardReport.findByIdAndDelete(id).exec();
    return result !== null;
  }

  /**
   * Export report data
   */
  static async exportReport(data: ExportReportDto): Promise<{ exportId: string; status: string; format: string }> {
    // Generate export ID
    const exportId = new Types.ObjectId().toString();

    // In a real implementation, this would:
    // 1. Queue a background job to generate the report
    // 2. Generate PDF/CSV/Excel based on format
    // 3. Upload to cloud storage
    // 4. Return download URL

    // For now, return a mock response
    return {
      exportId,
      status: 'processing',
      format: data.format
    };
  }

  /**
   * Get real-time analytics stats
   */
  static async getRealtimeStats(query: RealtimeQueryDto): Promise<RealtimeStatsDto> {
    const oneMinuteAgo = new Date(Date.now() - 60000);
    const fiveMinutesAgo = new Date(Date.now() - 300000);

    const matchStage: any = {
      createdAt: { $gte: fiveMinutesAgo }
    };

    if (query.eventTypes && query.eventTypes.length > 0) {
      matchStage.eventType = { $in: query.eventTypes };
    }

    if (query.eventCategories && query.eventCategories.length > 0) {
      matchStage.eventCategory = { $in: query.eventCategories };
    }

    // Get active users (users with events in last 5 minutes)
    const activeUsers = await AnalyticsEvent.distinct('userId', matchStage);

    // Get events per minute
    const eventsLastMinute = await AnalyticsEvent.countDocuments({
      ...matchStage,
      createdAt: { $gte: oneMinuteAgo }
    });

    // Get top events in last 5 minutes
    const topEvents = await AnalyticsEvent.aggregate([
      { $match: matchStage },
      { $group: { _id: '$eventType', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    // Get recent events
    const limit = query.limit || 10;
    const recentEvents = await AnalyticsEvent.find(matchStage)
      .sort({ createdAt: -1 })
      .limit(limit)
      .select('_id eventType eventCategory userId createdAt eventData')
      .lean()
      .exec();

    return {
      activeUsers: activeUsers.length,
      eventsPerMinute: eventsLastMinute,
      topEvents: topEvents.map(e => ({ eventType: e._id, count: e.count })),
      recentEvents: recentEvents.map(e => ({
        id: e._id.toString(),
        eventType: e.eventType,
        eventCategory: e.eventCategory,
        userId: e.userId.toString(),
        timestamp: e.createdAt,
        data: e.eventData
      }))
    };
  }

  /**
   * Get events with pagination and filters
   */
  static async getEvents(
    filters: any = {},
    skip = 0,
    limit = 100
  ): Promise<IAnalyticsEvent[]> {
    return await AnalyticsEvent.find(filters)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .exec();
  }

  /**
   * Get event by ID
   */
  static async getEventById(id: string): Promise<IAnalyticsEvent | null> {
    return await AnalyticsEvent.findById(id).exec();
  }

  /**
   * Delete old events (data retention)
   */
  static async deleteOldEvents(daysToKeep: number): Promise<number> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

    const result = await AnalyticsEvent.deleteMany({
      createdAt: { $lt: cutoffDate }
    });

    return result.deletedCount || 0;
  }

  /**
   * Helper: Get date grouping format for aggregation
   */
  private static getDateGroupFormat(groupBy: string): any {
    switch (groupBy) {
      case 'hour':
        return {
          $dateToString: {
            format: '%Y-%m-%d %H:00',
            date: '$createdAt'
          }
        };
      case 'day':
        return {
          $dateToString: {
            format: '%Y-%m-%d',
            date: '$createdAt'
          }
        };
      case 'week':
        return {
          $dateToString: {
            format: '%Y-W%V',
            date: '$createdAt'
          }
        };
      case 'month':
        return {
          $dateToString: {
            format: '%Y-%m',
            date: '$createdAt'
          }
        };
      default:
        return {
          $dateToString: {
            format: '%Y-%m-%d',
            date: '$createdAt'
          }
        };
    }
  }

  /**
   * Helper: Get chart colors based on chart type
   */
  private static getChartColors(chartType: string, count: number): string | string[] {
    const colors = [
      '#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6',
      '#ec4899', '#14b8a6', '#f97316', '#6366f1', '#84cc16'
    ];

    if (chartType === 'pie') {
      return colors.slice(0, count);
    }

    return 'rgba(59, 130, 246, 0.5)';
  }
}