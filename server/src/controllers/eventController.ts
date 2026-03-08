import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { Event } from '../models/Event';
import { createError } from '../middleware/errorHandler';
import { flushOrgCache } from '../config/cache';
import { Types } from 'mongoose';

interface IngestBody {
  eventType: string;
  source?: string;
  properties?: Record<string, unknown>;
  value?: number;
  sessionId?: string;
  userId?: string;
  timestamp?: string;
}

export async function ingestEvent(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.apiKey?.permissions.includes('ingest')) {
      throw createError('API key lacks ingest permission', 403);
    }

    const orgId = new Types.ObjectId(req.apiKey.orgId);
    const body = req.body as IngestBody;

    await Event.create({
      timestamp: body.timestamp ? new Date(body.timestamp) : new Date(),
      metadata: {
        orgId,
        source: body.source || 'api',
        eventType: body.eventType,
      },
      properties: body.properties || {},
      value: body.value,
      sessionId: body.sessionId,
      userId: body.userId,
    });

    flushOrgCache(req.apiKey.orgId);
    res.status(201).json({ success: true });
  } catch (err) {
    next(err);
  }
}

export async function ingestBatch(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.apiKey?.permissions.includes('ingest')) {
      throw createError('API key lacks ingest permission', 403);
    }

    const events = req.body as IngestBody[];
    if (!Array.isArray(events) || events.length === 0) {
      throw createError('Body must be a non-empty array of events', 400);
    }
    if (events.length > 100) {
      throw createError('Batch size cannot exceed 100 events', 400);
    }

    const orgId = new Types.ObjectId(req.apiKey.orgId);

    const docs = events.map((e) => ({
      timestamp: e.timestamp ? new Date(e.timestamp) : new Date(),
      metadata: {
        orgId,
        source: e.source || 'api',
        eventType: e.eventType,
      },
      properties: e.properties || {},
      value: e.value,
      sessionId: e.sessionId,
      userId: e.userId,
    }));

    await Event.insertMany(docs);
    flushOrgCache(req.apiKey.orgId);
    res.status(201).json({ success: true, inserted: docs.length });
  } catch (err) {
    next(err);
  }
}
