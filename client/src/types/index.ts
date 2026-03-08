export type UserRole = 'owner' | 'admin' | 'editor' | 'viewer';
export type OrgPlan = 'free' | 'pro' | 'enterprise';
export type WidgetType = 'line_chart' | 'bar_chart' | 'pie_chart' | 'metric_card' | 'heatmap';
export type AggregationType = 'count' | 'sum' | 'avg' | 'min' | 'max';
export type Interval = '1h' | '1d' | '1w' | '1M';

export interface User {
  _id: string;
  email: string;
  name: string;
  orgId: string;
  role: UserRole;
  createdAt: string;
}

export interface Organization {
  _id: string;
  name: string;
  slug: string;
  plan: OrgPlan;
  settings: {
    retentionDays: number;
    maxEventsPerDay: number;
  };
  createdAt: string;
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

export interface Dashboard {
  _id: string;
  name: string;
  orgId: string;
  createdBy: string;
  widgets: Widget[];
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ApiKey {
  _id: string;
  prefix: string;
  name: string;
  orgId: string;
  createdBy: string;
  permissions: ('ingest' | 'read')[];
  lastUsedAt?: string;
  expiresAt?: string;
  createdAt: string;
}

export interface QueryResult {
  time?: string;
  group?: string;
  value: number;
  count: number;
}

export interface DateRange {
  startDate: Date;
  endDate: Date;
}
