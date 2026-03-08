import { Request } from 'express';
import { Types } from 'mongoose';

export type UserRole = 'owner' | 'admin' | 'editor' | 'viewer';
export type OrgPlan = 'free' | 'pro' | 'enterprise';
export type WidgetType = 'line_chart' | 'bar_chart' | 'pie_chart' | 'metric_card' | 'heatmap';
export type AggregationType = 'count' | 'sum' | 'avg' | 'min' | 'max';
export type Interval = '1h' | '1d' | '1w' | '1M';
export type ApiKeyPermission = 'ingest' | 'read';

export interface AuthRequest extends Request {
  user?: {
    userId: string;
    orgId: string;
    role: UserRole;
  };
  apiKey?: {
    orgId: string;
    permissions: ApiKeyPermission[];
  };
}

export interface Widget {
  id: string;
  type: WidgetType;
  title: string;
  query: {
    eventType: string;
    aggregation: AggregationType;
    field?: string;
    groupBy?: string;
    interval: Interval;
  };
  position: { x: number; y: number; w: number; h: number };
}

export interface AppError extends Error {
  statusCode?: number;
  code?: string;
}
