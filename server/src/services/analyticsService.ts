import { Types } from 'mongoose';
import { Event } from '../models/Event';
import { AggregationType, Interval } from '../types';
import { getCached, setCached } from '../config/cache';

function intervalToMs(interval: Interval): number {
  switch (interval) {
    case '1h': return 60 * 60 * 1000;
    case '1d': return 24 * 60 * 60 * 1000;
    case '1w': return 7 * 24 * 60 * 60 * 1000;
    case '1M': return 30 * 24 * 60 * 60 * 1000;
  }
}

function intervalToDateTrunc(interval: Interval): Record<string, unknown> {
  const unitMap: Record<Interval, string> = {
    '1h': 'hour',
    '1d': 'day',
    '1w': 'week',
    '1M': 'month',
  };
  return {
    $dateTrunc: {
      date: '$timestamp',
      unit: unitMap[interval],
    },
  };
}

export interface QueryParams {
  orgId: string;
  eventType: string;
  aggregation: AggregationType;
  field?: string;
  groupBy?: string;
  interval: Interval;
  startDate: Date;
  endDate: Date;
}

export interface QueryResult {
  time?: Date;
  group?: string;
  value: number;
  count: number;
}

export async function runQuery(params: QueryParams): Promise<QueryResult[]> {
  const cacheKey = `org:${params.orgId}:query:${JSON.stringify(params)}`;
  const cached = getCached<QueryResult[]>(cacheKey);
  if (cached) return cached;

  const match: Record<string, unknown> = {
    'metadata.orgId': new Types.ObjectId(params.orgId),
    'metadata.eventType': params.eventType,
    timestamp: { $gte: params.startDate, $lte: params.endDate },
  };

  let valueExpr: unknown;
  if (params.aggregation === 'count') {
    valueExpr = { $sum: 1 };
  } else if (params.field) {
    const fieldPath = `$properties.${params.field}`;
    switch (params.aggregation) {
      case 'sum': valueExpr = { $sum: fieldPath }; break;
      case 'avg': valueExpr = { $avg: fieldPath }; break;
      case 'min': valueExpr = { $min: fieldPath }; break;
      case 'max': valueExpr = { $max: fieldPath }; break;
    }
  } else {
    valueExpr = { $sum: '$value' };
  }

  const groupId: Record<string, unknown> = { time: intervalToDateTrunc(params.interval) };
  if (params.groupBy) {
    groupId.group = `$properties.${params.groupBy}`;
  }

  const pipeline = [
    { $match: match },
    {
      $group: {
        _id: groupId,
        value: valueExpr,
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.time': 1 } },
    {
      $project: {
        _id: 0,
        time: '$_id.time',
        group: '$_id.group',
        value: 1,
        count: 1,
      },
    },
  ];

  const result = await Event.aggregate(pipeline);
  setCached(cacheKey, result, 60);
  return result;
}

export async function getFunnelAnalysis(
  orgId: string,
  steps: string[],
  startDate: Date,
  endDate: Date
): Promise<{ step: string; count: number; dropoff: number }[]> {
  const cacheKey = `org:${orgId}:funnel:${steps.join(',')}:${startDate.toISOString()}:${endDate.toISOString()}`;
  const cached = getCached<{ step: string; count: number; dropoff: number }[]>(cacheKey);
  if (cached) return cached;

  const results: { step: string; count: number; dropoff: number }[] = [];

  for (let i = 0; i < steps.length; i++) {
    const step = steps[i];
    const matchConditions: Record<string, unknown>[] = [
      {
        'metadata.orgId': new Types.ObjectId(orgId),
        'metadata.eventType': steps[0],
        timestamp: { $gte: startDate, $lte: endDate },
      },
    ];

    // For steps beyond first, require previous steps completed in session
    const pipeline: unknown[] = [
      { $match: matchConditions[0] },
      {
        $group: {
          _id: '$sessionId',
          firstSeen: { $min: '$timestamp' },
        },
      },
    ];

    if (i > 0) {
      for (let j = 1; j <= i; j++) {
        pipeline.push(
          {
            $lookup: {
              from: 'events',
              let: { sid: '$_id', ts: '$firstSeen' },
              pipeline: [
                {
                  $match: {
                    $expr: {
                      $and: [
                        { $eq: ['$sessionId', '$$sid'] },
                        { $eq: ['$metadata.eventType', steps[j]] },
                        { $gte: ['$timestamp', '$$ts'] },
                      ],
                    },
                  },
                },
                { $limit: 1 },
              ],
              as: `step_${j}`,
            },
          },
          { $match: { [`step_${j}`]: { $ne: [] } } }
        );
      }
    }

    pipeline.push({ $count: 'total' });

    const res = await Event.aggregate(pipeline as Parameters<typeof Event.aggregate>[0]);
    const count = res[0]?.total ?? 0;
    const prevCount = i === 0 ? count : results[i - 1].count;
    const dropoff = prevCount > 0 ? Math.round(((prevCount - count) / prevCount) * 100) : 0;

    results.push({ step, count, dropoff });
  }

  setCached(cacheKey, results, 60);
  return results;
}

export async function getTopEvents(
  orgId: string,
  startDate: Date,
  endDate: Date,
  limit = 10
): Promise<{ eventType: string; count: number }[]> {
  const cacheKey = `org:${orgId}:topevents:${startDate.toISOString()}:${endDate.toISOString()}:${limit}`;
  const cached = getCached<{ eventType: string; count: number }[]>(cacheKey);
  if (cached) return cached;

  const result = await Event.aggregate([
    {
      $match: {
        'metadata.orgId': new Types.ObjectId(orgId),
        timestamp: { $gte: startDate, $lte: endDate },
      },
    },
    {
      $group: {
        _id: '$metadata.eventType',
        count: { $sum: 1 },
      },
    },
    { $sort: { count: -1 } },
    { $limit: limit },
    { $project: { _id: 0, eventType: '$_id', count: 1 } },
  ]);

  setCached(cacheKey, result, 60);
  return result;
}
