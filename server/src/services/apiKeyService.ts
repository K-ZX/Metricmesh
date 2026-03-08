import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { ApiKey, IApiKey } from '../models/ApiKey';
import { ApiKeyPermission } from '../types';
import { Types } from 'mongoose';

export interface CreateApiKeyResult {
  rawKey: string;
  apiKey: IApiKey;
}

export async function createApiKey(
  name: string,
  orgId: string,
  createdBy: string,
  permissions: ApiKeyPermission[] = ['ingest']
): Promise<CreateApiKeyResult> {
  const raw = crypto.randomBytes(32).toString('hex');
  const prefix = raw.slice(0, 8);
  const hashed = await bcrypt.hash(raw, 10);

  const apiKey = await ApiKey.create({
    key: hashed,
    prefix,
    name,
    orgId: new Types.ObjectId(orgId),
    createdBy: new Types.ObjectId(createdBy),
    permissions,
  });

  return { rawKey: raw, apiKey };
}

export async function revokeApiKey(keyId: string, orgId: string): Promise<boolean> {
  const result = await ApiKey.deleteOne({
    _id: new Types.ObjectId(keyId),
    orgId: new Types.ObjectId(orgId),
  });
  return result.deletedCount > 0;
}

export async function listApiKeys(orgId: string): Promise<IApiKey[]> {
  return ApiKey.find({ orgId: new Types.ObjectId(orgId) })
    .select('-key')
    .sort({ createdAt: -1 });
}
