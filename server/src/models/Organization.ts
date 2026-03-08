import { Schema, model, Document } from 'mongoose';
import { OrgPlan } from '../types';

export interface IOrganization extends Document {
  name: string;
  slug: string;
  plan: OrgPlan;
  settings: {
    retentionDays: number;
    maxEventsPerDay: number;
  };
  createdAt: Date;
}

const OrganizationSchema = new Schema<IOrganization>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    plan: { type: String, enum: ['free', 'pro', 'enterprise'], default: 'free' },
    settings: {
      retentionDays: { type: Number, default: 90 },
      maxEventsPerDay: { type: Number, default: 100000 },
    },
  },
  { timestamps: true }
);

export const Organization = model<IOrganization>('Organization', OrganizationSchema);
