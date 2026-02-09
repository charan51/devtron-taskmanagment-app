import { Request, Response, NextFunction } from 'express';
import { AnalyticsDashboardService } from './service';
import {
  CreateAnalyticsEventDto,
  CreateDashboardReportDto,
  UpdateDashboardReportDto,
  MetricsQueryDto,
  ChartQueryDto,
  ExportReportDto,
  RealtimeQueryDto
} from './dto';

/**
 * Get analytics metrics
 * GET /api/v1/analytics/metrics
 */
export async function getMetrics(req: Request, res: Response, next: NextFunction) {
  try {
    const query: MetricsQueryDto = {
      startDate: req.query.startDate as string,
      endDate: req.query.endDate as string,
      userId: req.query.userId as string,
      eventType: req.query.eventType as string,
      eventCategory: req.query.eventCategory as string,
      groupBy: req.query.groupBy as 'hour' | 'day' | 'week' | 'month'
    };

    const metrics = await AnalyticsDashboardService.getMetrics(query);
    res.json({
      success: true,
      data: metrics
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get chart data
 * GET /api/v1/analytics/charts
 */
export async function getCharts(req: Request, res: Response, next: NextFunction) {
  try {
    const query: ChartQueryDto = {
      chartType: req.query.chartType as 'line' | 'bar' | 'pie' | 'area' | 'scatter',
      metric: req.query.metric as string,
      startDate: req.query.startDate as string,
      endDate: req.query.endDate as string,
      groupBy: req.query.groupBy as 'hour' | 'day' | 'week' | 'month',
      filters: req.query.filters ? JSON.parse(req.query.filters as string) : undefined
    };

    if (!query.chartType || !query.metric) {
      return res.status(400).json({
        success: false,
        message: 'chartType and metric are required'
      });
    }

    const chartData = await AnalyticsDashboardService.getChartData(query);
    res.json({
      success: true,
      data: chartData
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Export report
 * POST /api/v1/analytics/reports/export
 */
export async function exportReport(req: Request, res: Response, next: NextFunction) {
  try {
    const data: ExportReportDto = req.body;

    if (!data.format || !['pdf', 'csv', 'excel'].includes(data.format)) {
      return res.status(400).json({
        success: false,
        message: 'Valid format (pdf, csv, excel) is required'
      });
    }

    const exportResult = await AnalyticsDashboardService.exportReport(data);
    res.status(202).json({
      success: true,
      message: 'Export request accepted',
      data: exportResult
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get user's dashboard configuration
 * GET /api/v1/analytics/dashboard
 */
export async function getDashboard(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user?.id || req.query.userId;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required'
      });
    }

    const skip = parseInt(req.query.skip as string) || 0;
    const limit = parseInt(req.query.limit as string) || 100;

    const reports = await AnalyticsDashboardService.getReportsByUser(userId, skip, limit);
    res.json({
      success: true,
      data: reports,
      pagination: {
        skip,
        limit,
        total: reports.length
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Update dashboard configuration
 * PUT /api/v1/analytics/dashboard
 */
export async function updateDashboard(req: Request, res: Response, next: NextFunction) {
  try {
    const reportId = req.body.reportId || req.query.reportId;

    if (!reportId) {
      return res.status(400).json({
        success: false,
        message: 'Report ID is required'
      });
    }

    const updateData: UpdateDashboardReportDto = req.body;
    const updatedReport = await AnalyticsDashboardService.updateReport(reportId, updateData);

    if (!updatedReport) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    res.json({
      success: true,
      data: updatedReport
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get real-time analytics
 * GET /api/v1/analytics/realtime
 */
export async function getRealtime(req: Request, res: Response, next: NextFunction) {
  try {
    const query: RealtimeQueryDto = {
      eventTypes: req.query.eventTypes ? (req.query.eventTypes as string).split(',') : undefined,
      eventCategories: req.query.eventCategories ? (req.query.eventCategories as string).split(',') : undefined,
      limit: req.query.limit ? parseInt(req.query.limit as string) : 10
    };

    const realtimeStats = await AnalyticsDashboardService.getRealtimeStats(query);
    res.json({
      success: true,
      data: realtimeStats
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Track analytics event
 * POST /api/v1/analytics/events
 */
export async function trackEvent(req: Request, res: Response, next: NextFunction) {
  try {
    const data: CreateAnalyticsEventDto = {
      userId: req.body.userId || (req as any).user?.id,
      eventType: req.body.eventType,
      eventCategory: req.body.eventCategory,
      eventData: req.body.eventData || {},
      userAgent: req.headers['user-agent'] || 'unknown',
      ipAddress: req.ip || req.connection.remoteAddress || 'unknown'
    };

    // Validate required fields
    if (!data.userId || !data.eventType || !data.eventCategory) {
      return res.status(400).json({
        success: false,
        message: 'userId, eventType, and eventCategory are required'
      });
    }

    const event = await AnalyticsDashboardService.createEvent(data);
    res.status(201).json({
      success: true,
      data: {
        id: event._id,
        eventType: event.eventType,
        eventCategory: event.eventCategory,
        createdAt: event.createdAt
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get all events (admin)
 * GET /api/v1/analytics/events
 */
export async function getAllEvents(req: Request, res: Response, next: NextFunction) {
  try {
    const skip = parseInt(req.query.skip as string) || 0;
    const limit = parseInt(req.query.limit as string) || 100;

    const filters: any = {};
    if (req.query.userId) filters.userId = req.query.userId;
    if (req.query.eventType) filters.eventType = req.query.eventType;
    if (req.query.eventCategory) filters.eventCategory = req.query.eventCategory;

    const events = await AnalyticsDashboardService.getEvents(filters, skip, limit);
    res.json({
      success: true,
      data: events,
      pagination: {
        skip,
        limit,
        total: events.length
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get event by ID
 * GET /api/v1/analytics/events/:id
 */
export async function getEventById(req: Request, res: Response, next: NextFunction) {
  try {
    const event = await AnalyticsDashboardService.getEventById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    res.json({
      success: true,
      data: event
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Create dashboard report
 * POST /api/v1/analytics/reports
 */
export async function createReport(req: Request, res: Response, next: NextFunction) {
  try {
    const data: CreateDashboardReportDto = {
      userId: req.body.userId || (req as any).user?.id,
      reportName: req.body.reportName,
      reportType: req.body.reportType,
      dateRange: req.body.dateRange,
      startDate: req.body.startDate,
      endDate: req.body.endDate,
      metrics: req.body.metrics,
      filters: req.body.filters
    };

    // Validate required fields
    if (!data.userId || !data.reportName || !data.reportType || !data.dateRange || !data.startDate || !data.endDate || !data.metrics) {
      return res.status(400).json({
        success: false,
        message: 'All required fields must be provided'
      });
    }

    const report = await AnalyticsDashboardService.createReport(data);
    res.status(201).json({
      success: true,
      data: report
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get report by ID
 * GET /api/v1/analytics/reports/:id
 */
export async function getReportById(req: Request, res: Response, next: NextFunction) {
  try {
    const report = await AnalyticsDashboardService.getReportById(req.params.id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    res.json({
      success: true,
      data: report
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Delete report
 * DELETE /api/v1/analytics/reports/:id
 */
export async function deleteReport(req: Request, res: Response, next: NextFunction) {
  try {
    const deleted = await AnalyticsDashboardService.deleteReport(req.params.id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    res.json({
      success: true,
      message: 'Report deleted successfully'
    });
  } catch (error) {
    next(error);
  }
}