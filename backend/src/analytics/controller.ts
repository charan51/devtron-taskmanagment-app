import { Request, Response, NextFunction } from 'express';
import { AnalyticsService } from './service';
import {
  CreateAnalyticsEventDto,
  CreateDashboardReportDto,
  UpdateDashboardReportDto,
  MetricsQueryDto,
  ChartQueryDto,
  ReportExportDto
} from './dto';

/**
 * Track a new analytics event
 * POST /api/analytics/events
 */
export async function trackEvent(req: Request, res: Response, next: NextFunction) {
  try {
    const eventData: CreateAnalyticsEventDto = {
      userId: req.body.userId || (req as any).user?.id,
      eventType: req.body.eventType,
      eventCategory: req.body.eventCategory,
      eventData: req.body.eventData,
      userAgent: req.headers['user-agent'] || 'unknown',
      ipAddress: req.ip || req.connection.remoteAddress || '0.0.0.0'
    };

    const event = await AnalyticsService.trackEvent(eventData);
    res.status(201).json({
      message: 'Event tracked successfully',
      data: event
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get analytics metrics
 * GET /api/analytics/metrics
 */
export async function getMetrics(req: Request, res: Response, next: NextFunction) {
  try {
    const query: MetricsQueryDto = {
      userId: req.query.userId as string,
      startDate: req.query.startDate ? new Date(req.query.startDate as string) : undefined,
      endDate: req.query.endDate ? new Date(req.query.endDate as string) : undefined,
      groupBy: req.query.groupBy as 'hour' | 'day' | 'week' | 'month',
      eventTypes: req.query.eventTypes ? (req.query.eventTypes as string).split(',') : undefined,
      eventCategories: req.query.eventCategories ? (req.query.eventCategories as string).split(',') : undefined
    };

    const metrics = await AnalyticsService.getMetrics(query);
    res.json({
      message: 'Metrics retrieved successfully',
      data: metrics
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get chart data
 * GET /api/analytics/charts
 */
export async function getCharts(req: Request, res: Response, next: NextFunction) {
  try {
    const query: ChartQueryDto = {
      chartType: req.query.chartType as 'line' | 'bar' | 'pie' | 'area' | 'scatter',
      metric: req.query.metric as string,
      startDate: req.query.startDate ? new Date(req.query.startDate as string) : undefined,
      endDate: req.query.endDate ? new Date(req.query.endDate as string) : undefined,
      groupBy: req.query.groupBy as 'hour' | 'day' | 'week' | 'month',
      filters: req.query.filters ? JSON.parse(req.query.filters as string) : undefined
    };

    if (!query.chartType || !query.metric) {
      return res.status(400).json({
        message: 'chartType and metric are required parameters'
      });
    }

    const chartData = await AnalyticsService.getChartData(query);
    res.json({
      message: 'Chart data retrieved successfully',
      data: chartData
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Export report
 * POST /api/analytics/reports/export
 */
export async function exportReport(req: Request, res: Response, next: NextFunction) {
  try {
    const exportData: ReportExportDto = {
      reportId: req.body.reportId,
      format: req.body.format || 'json',
      startDate: req.body.startDate ? new Date(req.body.startDate) : undefined,
      endDate: req.body.endDate ? new Date(req.body.endDate) : undefined,
      metrics: req.body.metrics,
      filters: req.body.filters,
      includeCharts: req.body.includeCharts || false
    };

    if (!['pdf', 'csv', 'excel', 'json'].includes(exportData.format)) {
      return res.status(400).json({
        message: 'Invalid export format. Supported formats: pdf, csv, excel, json'
      });
    }

    const exportResult = await AnalyticsService.exportReport(exportData);
    
    // Set appropriate content type based on format
    const contentTypes: Record<string, string> = {
      json: 'application/json',
      csv: 'text/csv',
      excel: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      pdf: 'application/pdf'
    };

    res.setHeader('Content-Type', contentTypes[exportData.format]);
    res.setHeader('Content-Disposition', `attachment; filename="report.${exportData.format}"`);
    
    res.json({
      message: 'Report exported successfully',
      data: exportResult
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get user's dashboard reports
 * GET /api/analytics/dashboard
 */
export async function getDashboard(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user?.id || req.query.userId as string;
    
    if (!userId) {
      return res.status(400).json({
        message: 'User ID is required'
      });
    }

    const skip = parseInt(req.query.skip as string) || 0;
    const limit = parseInt(req.query.limit as string) || 100;

    const reports = await AnalyticsService.getUserReports(userId, skip, limit);
    res.json({
      message: 'Dashboard reports retrieved successfully',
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
 * Create a new dashboard report
 * POST /api/analytics/dashboard
 */
export async function createDashboard(req: Request, res: Response, next: NextFunction) {
  try {
    const reportData: CreateDashboardReportDto = {
      userId: (req as any).user?.id || req.body.userId,
      reportName: req.body.reportName,
      reportType: req.body.reportType,
      dateRange: req.body.dateRange,
      startDate: new Date(req.body.startDate),
      endDate: new Date(req.body.endDate),
      metrics: req.body.metrics,
      filters: req.body.filters
    };

    // Validation
    if (!reportData.reportName || reportData.reportName.length < 3) {
      return res.status(400).json({
        message: 'Report name must be at least 3 characters'
      });
    }

    if (!Array.isArray(reportData.metrics) || reportData.metrics.length === 0) {
      return res.status(400).json({
        message: 'At least one metric is required'
      });
    }

    const report = await AnalyticsService.createReport(reportData);
    res.status(201).json({
      message: 'Dashboard report created successfully',
      data: report
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Update a dashboard report
 * PUT /api/analytics/dashboard/:id
 */
export async function updateDashboard(req: Request, res: Response, next: NextFunction) {
  try {
    const reportId = req.params.id;
    const updateData: UpdateDashboardReportDto = {
      reportName: req.body.reportName,
      reportType: req.body.reportType,
      dateRange: req.body.dateRange,
      startDate: req.body.startDate ? new Date(req.body.startDate) : undefined,
      endDate: req.body.endDate ? new Date(req.body.endDate) : undefined,
      metrics: req.body.metrics,
      filters: req.body.filters
    };

    const report = await AnalyticsService.updateReport(reportId, updateData);
    
    if (!report) {
      return res.status(404).json({
        message: 'Dashboard report not found'
      });
    }

    res.json({
      message: 'Dashboard report updated successfully',
      data: report
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Delete a dashboard report
 * DELETE /api/analytics/dashboard/:id
 */
export async function deleteDashboard(req: Request, res: Response, next: NextFunction) {
  try {
    const reportId = req.params.id;
    const deleted = await AnalyticsService.deleteReport(reportId);
    
    if (!deleted) {
      return res.status(404).json({
        message: 'Dashboard report not found'
      });
    }

    res.json({
      message: 'Dashboard report deleted successfully'
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get real-time analytics metrics
 * GET /api/analytics/realtime
 */
export async function getRealtimeMetrics(req: Request, res: Response, next: NextFunction) {
  try {
    const metrics = await AnalyticsService.getRealtimeMetrics();
    res.json({
      message: 'Real-time metrics retrieved successfully',
      data: metrics,
      timestamp: new Date()
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get report by ID
 * GET /api/analytics/dashboard/:id
 */
export async function getReportById(req: Request, res: Response, next: NextFunction) {
  try {
    const reportId = req.params.id;
    const report = await AnalyticsService.getReportById(reportId);
    
    if (!report) {
      return res.status(404).json({
        message: 'Dashboard report not found'
      });
    }

    res.json({
      message: 'Dashboard report retrieved successfully',
      data: report
    });
  } catch (error) {
    next(error);
  }
}