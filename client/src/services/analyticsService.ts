import api from './api';
import { AggregationType, Interval, QueryResult } from '../types';

export interface QueryParams {
  eventType: string;
  aggregation?: AggregationType;
  field?: string;
  groupBy?: string;
  interval?: Interval;
  startDate?: Date;
  endDate?: Date;
}

export async function queryAnalytics(params: QueryParams): Promise<QueryResult[]> {
  const res = await api.get('/v1/analytics/query', {
    params: {
      ...params,
      startDate: params.startDate?.toISOString(),
      endDate: params.endDate?.toISOString(),
    },
  });
  return res.data.data;
}

export async function getFunnel(
  steps: string[],
  startDate?: Date,
  endDate?: Date
): Promise<{ step: string; count: number; dropoff: number }[]> {
  const res = await api.get('/v1/analytics/funnel', {
    params: {
      steps: steps.join(','),
      startDate: startDate?.toISOString(),
      endDate: endDate?.toISOString(),
    },
  });
  return res.data.data;
}

export async function getTopEvents(
  startDate?: Date,
  endDate?: Date,
  limit = 10
): Promise<{ eventType: string; count: number }[]> {
  const res = await api.get('/v1/analytics/top-events', {
    params: {
      startDate: startDate?.toISOString(),
      endDate: endDate?.toISOString(),
      limit,
    },
  });
  return res.data.data;
}
