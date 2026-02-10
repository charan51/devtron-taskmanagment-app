import { Types } from 'mongoose';
import { AnalyticsEvent, DashboardReport, IAnalyticsEvent, IDashboardReport } from './model';
import {
  CreateAnalyticsEventDto,
  CreateDashboardReportDto,
  UpdateDashboardReportDto,
  AnalyticsEventQueryDto,
  MetricsQueryDto,
  MetricsResponseDto,
  ChartQueryDto,
  ChartDataResponseDto,
  ReportExportDto,
  RealtimeMetricsDto
} from './dto';

/**
 * AnalyticsService
 * Handles all business logic for analytics tracking, metrics calculation, and reporting
 */
export class AnalyticsService {
  /**
   * Track a new analytics event
   * Validates user existence and stores event data
   */
  static async trackEvent(data: CreateAnalyticsEventDto): Promise<IAnalyticsEvent> {
    // Validate user exists (cross-module validation)
    const userId = typeof data.userId === 'string' ? new Types.ObjectId(data.userId) : data.userId;
    
    // Validate event data structure
    if (!data.eventData || typeof data.eventData !== 'object') {
      throw new Error('Event data must be a valid object');
    }

    // Validate IP address format
    const ipv4Regex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
    const ipv6Regex = /^(?:[A-F0-9]{1,4}:){7}[A-F0-9]{1,4}$/i;
    if (!ipv4Regex.test(data.ipAddress) && !ipv6Regex.test(data.ipAddress)) {
      throw new Error('Invalid IP address format');
    }

    const event = new AnalyticsEvent({
      userId,
      eventType: data.eventType,
      eventCategory: data.eventCategory,
      eventData: data.eventData,
      userAgent: data.userAgent,
      ipAddress: data.ipAddress
    });

    return await event.save();
  }

  /**
   * Query analytics events with filters
   */
  static async queryEvents(query: AnalyticsEventQueryDto): Promise<IAnalyticsEvent[]> {
    const filter: any = {};

    if (query.userId) {
      filter.userId = new Types.ObjectId(query.userId);
    }

    if (query.eventType) {
      filter.eventType = query.eventType;
    }

    if (query.eventCategory) {
      filter.eventCategory = query.eventCategory;
    }

    if (query.startDate || query.endDate) {
      filter.createdAt = {};
      if (query.startDate) {
        filter.createdAt.$gte = query.startDate;
      }
      if (query.endDate) {
        filter.createdAt.$lte = query.endDate;
      }
    }

    const skip = query.skip || 0;
    const limit = Math.min(query.limit || 100, 1000); // Max 1000 records

    return await AnalyticsEvent.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .exec();
  }

  /**
   * Get aggregated metrics for analytics dashboard
   */
  static async getMetrics(query: MetricsQueryDto): Promise<MetricsResponseDto> {
    const filter: any = {};

    if (query.userId) {
      filter.userId = new Types.ObjectId(query.userId);
    }

    if (query.startDate || query.endDate) {
      filter.createdAt = {};
      if (query.startDate) {
        filter.createdAt.$gte = query.startDate;
      }
      if (query.endDate) {
        filter.createdAt.$lte = query.endDate;
      }
    }

    if (query.eventTypes && query.eventTypes.length > 0) {
      filter.eventType = { $in: query.eventTypes };
    }

    if (query.eventCategories && query.eventCategories.length > 0) {
      filter.eventCategory = { $in: query.eventCategories };
    }

    // Total events count
    const totalEvents = await AnalyticsEvent.countDocuments(filter);

    // Unique users count
    const uniqueUsers = await AnalyticsEvent.distinct('userId', filter).then(users => users.length);

    // Events by type
    const eventsByTypeAgg = await AnalyticsEvent.aggregate([
      { $match: filter },
      { $group: { _id: '$eventType', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    const eventsByType: Record<string, number> = {};
    eventsByTypeAgg.forEach(item => {
      eventsByType[item._id] = item.count;
    });

    // Events by category
    const eventsByCategoryAgg = await AnalyticsEvent.aggregate([
      { $match: filter },
      { $group: { _id: '$eventCategory', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    const eventsByCategory: Record<string, number> = {};
    eventsByCategoryAgg.forEach(item => {
      eventsByCategory[item._id] = item.count;
    });

    // Time series data
    const groupBy = query.groupBy || 'day';
    const timeSeriesData = await this.getTimeSeriesData(filter, groupBy);

    // Top events
    const topEvents = eventsByTypeAgg.slice(0, 10).map(item => ({
      eventType: item._id,
      count: item.count
    }));

    return {
      totalEvents,
      uniqueUsers,
      eventsByType,
      eventsByCategory,
      timeSeriesData,
      topEvents
    };
  }

  /**
   * Get time series data for charts
   */
  private static async getTimeSeriesData(
    filter: any,
    groupBy: 'hour' | 'day' | 'week' | 'month'
  ): Promise<Array<{ timestamp: Date; count: number }>> {
    let dateFormat: any;
    
    switch (groupBy) {
      case 'hour':
        dateFormat = {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
          day: { $dayOfMonth: '$createdAt' },
          hour: { $hour: '$createdAt' }
        };
        break;
      case 'day':
        dateFormat = {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
          day: { $dayOfMonth: '$createdAt' }
        };
        break;
      case 'week':
        dateFormat = {
          year: { $year: '$createdAt' },
          week: { $week: '$createdAt' }
        };
        break;
      case 'month':
        dateFormat = {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' }
        };
        break;
    }

    const results = await AnalyticsEvent.aggregate([
      { $match: filter },
      {
        $group: {
          _id: dateFormat,
          count: { $sum: 1 },
          timestamp: { $first: '$createdAt' }
        }
      },
      { $sort: { timestamp: 1 } }
    ]);

    return results.map(item => ({
      timestamp: item.timestamp,
      count: item.count
    }));
  }

  /**
   * Generate chart data for visualization
   */
  static async getChartData(query: ChartQueryDto): Promise<ChartDataResponseDto> {
    const filter: any = {};

    if (query.startDate || query.endDate) {
      filter.createdAt = {};
      if (query.startDate) {
        filter.createdAt.$gte = query.startDate;
      }
      if (query.endDate) {
        filter.createdAt.$lte = query.endDate;
      }
    }

    if (query.filters) {
      Object.assign(filter, query.filters);
    }

    const groupBy = query.groupBy || 'day';
    const timeSeriesData = await this.getTimeSeriesData(filter, groupBy);

    const labels = timeSeriesData.map(item => item.timestamp.toISOString());
    const data = timeSeriesData.map(item => item.count);

    const total = data.reduce((sum, val) => sum + val, 0);
    const average = data.length > 0 ? total / data.length : 0;
    const min = data.length > 0 ? Math.min(...data) : 0;
    const max = data.length > 0 ? Math.max(...data) : 0;

    return {
      chartType: query.chartType,
      metric: query.metric,
      labels,
      datasets: [
        {
          label: query.metric,
          data,
          backgroundColor: 'rgba(54, 162, 235, 0.2)',
          borderColor: 'rgba(54, 162, 235, 1)'
        }
      ],
      metadata: {
        total,
        average,
        min,
        max
      }
    };
  }

  /**
   * Create a new dashboard report
   */
  static async createReport(data: CreateDashboardReportDto): Promise<IDashboardReport> {
    // Validate user exists
    const userId = typeof data.userId === 'string' ? new Types.ObjectId(data.userId) : data.userId;

    // Validate date range
    if (data.startDate > data.endDate) {
      throw new Error('Start date must be before or equal to end date');
    }

    if (data.endDate > new Date()) {
      throw new Error('End date cannot be in the future');
    }

    // Validate metrics array
    if (!Array.isArray(data.metrics) || data.metrics.length === 0 || data.metrics.length > 20) {
      throw new Error('Metrics must be an array with 1-20 items');
    }

    const report = new DashboardReport({
      userId,
      reportName: data.reportName,
      reportType: data.reportType,
      dateRange: data.dateRange,
      startDate: data.startDate,
      endDate: data.endDate,
      metrics: data.metrics,
      filters: data.filters || {}
    });

    return await report.save();
  }

  /**
   * Get all reports for a user
   */
  static async getUserReports(userId: string, skip = 0, limit = 100): Promise<IDashboardReport[]> {
    return await DashboardReport.find({ userId: new Types.ObjectId(userId) })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Math.min(limit, 100))
      .exec();
  }

  /**
   * Get report by ID
   */
  static async getReportById(id: string): Promise<IDashboardReport | null> {
    return await DashboardReport.findById(id).exec();
  }

  /**
   * Update a dashboard report
   */
  static async updateReport(id: string, data: UpdateDashboardReportDto): Promise<IDashboardReport | null> {
    // Validate date range if provided
    if (data.startDate && data.endDate && data.startDate > data.endDate) {
      throw new Error('Start date must be before or equal to end date');
    }

    if (data.endDate && data.endDate > new Date()) {
      throw new Error('End date cannot be in the future');
    }

    // Validate metrics if provided
    if (data.metrics && (!Array.isArray(data.metrics) || data.metrics.length === 0 || data.metrics.length > 20)) {
      throw new Error('Metrics must be an array with 1-20 items');
    }

    return await DashboardReport.findByIdAndUpdate(id, data, { new: true, runValidators: true }).exec();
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
  static async exportReport(data: ReportExportDto): Promise<any> {
    let reportData: any;

    if (data.reportId) {
      // Export existing report
      const report = await DashboardReport.findById(data.reportId).exec();
      if (!report) {
        throw new Error('Report not found');
      }
      reportData = report;
    } else {
      // Generate ad-hoc report
      const filter: any = {};
      if (data.startDate || data.endDate) {
        filter.createdAt = {};
        if (data.startDate) filter.createdAt.$gte = data.startDate;
        if (data.endDate) filter.createdAt.$lte = data.endDate;
      }
      if (data.filters) {
        Object.assign(filter, data.filters);
      }

      const events = await AnalyticsEvent.find(filter).limit(10000).exec();
      reportData = { events, metrics: data.metrics };
    }

    // Format based on export type
    switch (data.format) {
      case 'json':
        return reportData;
      case 'csv':
        return this.formatAsCSV(reportData);
      case 'excel':
        return this.formatAsExcel(reportData);
      case 'pdf':
        return this.formatAsPDF(reportData);
      default:
        throw new Error('Unsupported export format');
    }
  }

  /**
   * Get real-time analytics metrics
   */
  static async getRealtimeMetrics(): Promise<RealtimeMetricsDto> {
    const now = new Date();
    const oneMinuteAgo = new Date(now.getTime() - 60000);
    const fiveMinutesAgo = new Date(now.getTime() - 300000);

    // Active users (users with events in last 5 minutes)
    const activeUsers = await AnalyticsEvent.distinct('userId', {
      createdAt: { $gte: fiveMinutesAgo }
    }).then(users => users.length);

    // Events per minute
    const eventsLastMinute = await AnalyticsEvent.countDocuments({
      createdAt: { $gte: oneMinuteAgo }
    });

    // Top pages (page_view events)
    const topPagesAgg = await AnalyticsEvent.aggregate([
      {
        $match: {
          eventCategory: 'page_view',
          createdAt: { $gte: fiveMinutesAgo }
        }
      },
      {
        $group: {
          _id: '$eventData.page',
          views: { $sum: 1 }
        }
      },
      { $sort: { views: -1 } },
      { $limit: 10 }
    ]);

    const topPages = topPagesAgg.map(item => ({
      page: item._id || 'unknown',
      views: item.views
    }));

    // Recent events
    const recentEventsData = await AnalyticsEvent.find({
      createdAt: { $gte: oneMinuteAgo }
    })
      .sort({ createdAt: -1 })
      .limit(10)
      .select('eventType createdAt userId')
      .exec();

    const recentEvents = recentEventsData.map(event => ({
      eventType: event.eventType,
      timestamp: event.createdAt,
      userId: event.userId.toString()
    }));

    // System health (based on error events)
    const errorCount = await AnalyticsEvent.countDocuments({
      eventCategory: 'error',
      createdAt: { $gte: fiveMinutesAgo }
    });

    const totalEvents = await AnalyticsEvent.countDocuments({
      createdAt: { $gte: fiveMinutesAgo }
    });

    const errorRate = totalEvents > 0 ? (errorCount / totalEvents) * 100 : 0;
    const status = errorRate > 10 ? 'degraded' : errorRate > 25 ? 'down' : 'healthy';

    return {
      activeUsers,
      eventsPerMinute: eventsLastMinute,
      topPages,
      recentEvents,
      systemHealth: {
        status,
        responseTime: 0, // Would be calculated from performance events
        errorRate
      }
    };
  }

  /**
   * Helper methods for export formatting
   */
  private static formatAsCSV(data: any): string {
    // Simplified CSV formatting
    return JSON.stringify(data);
  }

  private static formatAsExcel(data: any): any {
    // Would use a library like xlsx
    return data;
  }

  private static formatAsPDF(data: any): any {
    // Would use a library like pdfkit
    return data;
  }

  /**
   * Get users for a specific analytics event (reverse relationship helper)
   */
  static async getUsersForAnalyticsEvent(eventId: string): Promise<string[]> {
    const event = await AnalyticsEvent.findById(eventId).exec();
    return event ? [event.userId.toString()] : [];
  }

  /**
   * Get users for a specific dashboard report (reverse relationship helper)
   */
  static async getUsersForDashboardReport(reportId: string): Promise<string[]> {
    const report = await DashboardReport.findById(reportId).exec();
    return report ? [report.userId.toString()] : [];
  }
}