import { Schema, model, Document, Types } from 'mongoose';
import { ApiKeyPermission } from '../types';

export interface IApiKey extends Document {
  key: string;         // hashed
  prefix: string;      // first 8 chars for identification
  name: string;
  orgId: Types.ObjectId;
  createdBy: Types.ObjectId;
  permissions: ApiKeyPermission[];
  lastUsedAt?: Date;
  expiresAt?: Date;
  createdAt: Date;
}

const ApiKeySchema = new Schema<IApiKey>(
  {
    key: { type: String, required: true, unique: true },
    prefix: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    orgId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    permissions: {
      type: [String],
      enum: ['ingest', 'read'],
      default: ['ingest'],
    },
    lastUsedAt: { type: Date },
    expiresAt: { type: Date },
  },
  { timestamps: true }
);

ApiKeySchema.index({ orgId: 1 });

export const ApiKey = model<IApiKey>('ApiKey', ApiKeySchema);
