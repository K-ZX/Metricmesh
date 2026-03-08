import { Schema, model, Document, Types } from 'mongoose';

export interface IEvent extends Document {
  timestamp: Date;
  metadata: {
    orgId: Types.ObjectId;
    source: string;
    eventType: string;
  };
  properties: Record<string, unknown>;
  value?: number;
  sessionId?: string;
  userId?: string;
}

const EventSchema = new Schema<IEvent>(
  {
    timestamp: { type: Date, required: true },
    metadata: {
      orgId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
      source: { type: String, required: true, default: 'api' },
      eventType: { type: String, required: true },
    },
    properties: { type: Schema.Types.Mixed, default: {} },
    value: { type: Number },
    sessionId: { type: String },
    userId: { type: String },
  },
  {
    // Disable _id auto-creation interference; time-series collections manage this
    timeseries: undefined,
    timestamps: false,
  }
);

export const Event = model<IEvent>('Event', EventSchema, 'events');
