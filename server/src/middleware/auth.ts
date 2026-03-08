import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AuthRequest } from '../types';
import { ApiKey } from '../models/ApiKey';
import bcrypt from 'bcryptjs';

interface JwtPayload {
  userId: string;
  orgId: string;
  role: string;
}

export async function authenticateJWT(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Missing or invalid Authorization header' });
    return;
  }

  const token = header.slice(7);
  try {
    const secret = process.env.JWT_SECRET || 'dev-secret';
    const payload = jwt.verify(token, secret) as JwtPayload;
    req.user = {
      userId: payload.userId,
      orgId: payload.orgId,
      role: payload.role as AuthRequest['user']['role'],
    };
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}

export async function authenticateApiKey(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  const header = req.headers['x-api-key'] as string | undefined;
  if (!header) {
    res.status(401).json({ error: 'Missing X-Api-Key header' });
    return;
  }

  const prefix = header.slice(0, 8);
  const apiKey = await ApiKey.findOne({ prefix });

  if (!apiKey) {
    res.status(401).json({ error: 'Invalid API key' });
    return;
  }

  if (apiKey.expiresAt && apiKey.expiresAt < new Date()) {
    res.status(401).json({ error: 'API key has expired' });
    return;
  }

  const valid = await bcrypt.compare(header, apiKey.key);
  if (!valid) {
    res.status(401).json({ error: 'Invalid API key' });
    return;
  }

  await ApiKey.findByIdAndUpdate(apiKey._id, { lastUsedAt: new Date() });

  req.apiKey = {
    orgId: apiKey.orgId.toString(),
    permissions: apiKey.permissions,
  };
  next();
}
