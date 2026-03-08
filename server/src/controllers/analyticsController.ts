import { Response, NextFunction } from 'express';
import { AuthRequest, Interval, AggregationType } from '../types';
import { runQuery, getFunnelAnalysis, getTopEvents } from '../services/analyticsService';
import { createError } from '../middleware/errorHandler';

export async function queryAnalytics(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const orgId = req.user?.orgId || req.apiKey?.orgId;
    if (!orgId) throw createError('Unauthorized', 401);

    const {
      eventType,
      aggregation = 'count',
      field,
      groupBy,
      interval = '1d',
      startDate,
      endDate,
    } = req.query as Record<string, string>;

    if (!eventType) throw createError('eventType is required', 400);

    const result = await runQuery({
      orgId,
      eventType,
      aggregation: aggregation as AggregationType,
      field,
      groupBy,
      interval: interval as Interval,
      startDate: startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      endDate: endDate ? new Date(endDate) : new Date(),
    });

    res.json({ data: result });
  } catch (err) {
    next(err);
  }
}

export async function funnelAnalysis(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const orgId = req.user?.orgId || req.apiKey?.orgId;
    if (!orgId) throw createError('Unauthorized', 401);

    const { steps, startDate, endDate } = req.query as { steps: string; startDate: string; endDate: string };
    if (!steps) throw createError('steps is required', 400);

    const stepList = steps.split(',').map((s) => s.trim());
    const result = await getFunnelAnalysis(
      orgId,
      stepList,
      startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      endDate ? new Date(endDate) : new Date()
    );

    res.json({ data: result });
  } catch (err) {
    next(err);
  }
}

export async function topEvents(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const orgId = req.user?.orgId || req.apiKey?.orgId;
    if (!orgId) throw createError('Unauthorized', 401);

    const { startDate, endDate, limit } = req.query as Record<string, string>;

    const result = await getTopEvents(
      orgId,
      startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      endDate ? new Date(endDate) : new Date(),
      limit ? parseInt(limit) : 10
    );

    res.json({ data: result });
  } catch (err) {
    next(err);
  }
}
