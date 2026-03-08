import { Schema, model, Document, Types } from 'mongoose';
import { Widget } from '../types';

export interface IDashboard extends Document {
  name: string;
  orgId: Types.ObjectId;
  createdBy: Types.ObjectId;
  widgets: Widget[];
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const WidgetSchema = new Schema<Widget>(
  {
    id: { type: String, required: true },
    type: {
      type: String,
      enum: ['line_chart', 'bar_chart', 'pie_chart', 'metric_card', 'heatmap'],
      required: true,
    },
    title: { type: String, required: true },
    query: {
      eventType: { type: String, required: true },
      aggregation: {
        type: String,
        enum: ['count', 'sum', 'avg', 'min', 'max'],
        required: true,
      },
      field: { type: String },
      groupBy: { type: String },
      interval: {
        type: String,
        enum: ['1h', '1d', '1w', '1M'],
        default: '1d',
      },
    },
    position: {
      x: { type: Number, required: true },
      y: { type: Number, required: true },
      w: { type: Number, required: true },
      h: { type: Number, required: true },
    },
  },
  { _id: false }
);

const DashboardSchema = new Schema<IDashboard>(
  {
    name: { type: String, required: true, trim: true },
    orgId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    widgets: { type: [WidgetSchema], default: [] },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true }
);

DashboardSchema.index({ orgId: 1 });

export const Dashboard = model<IDashboard>('Dashboard', DashboardSchema);
