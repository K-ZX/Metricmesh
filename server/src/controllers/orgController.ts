import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { User } from '../models/User';
import { Organization } from '../models/Organization';
import { createError } from '../middleware/errorHandler';
import { createApiKey, revokeApiKey, listApiKeys } from '../services/apiKeyService';
import { Types } from 'mongoose';

export async function listMembers(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const orgId = new Types.ObjectId(req.user!.orgId);
    const members = await User.find({ orgId }).select('-password').sort({ createdAt: 1 });
    res.json({ members });
  } catch (err) {
    next(err);
  }
}

export async function inviteMember(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, name, role = 'viewer' } = req.body;
    const orgId = new Types.ObjectId(req.user!.orgId);

    const existing = await User.findOne({ email });
    if (existing) throw createError('Email already registered', 409);

    // Create user with temporary password; in production send invite email
    const tempPassword = Math.random().toString(36).slice(-12) + 'Aa1!';
    const user = await User.create({ email, name, password: tempPassword, orgId, role });

    res.status(201).json({ user, tempPassword });
  } catch (err) {
    next(err);
  }
}

export async function changeMemberRole(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { role } = req.body;
    const orgId = new Types.ObjectId(req.user!.orgId);

    if (req.user!.role !== 'owner') throw createError('Only owners can change roles', 403);

    const member = await User.findOneAndUpdate(
      { _id: new Types.ObjectId(req.params.id), orgId },
      { role },
      { new: true }
    ).select('-password');

    if (!member) throw createError('Member not found', 404);
    res.json({ member });
  } catch (err) {
    next(err);
  }
}

export async function removeMember(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const orgId = new Types.ObjectId(req.user!.orgId);
    const result = await User.deleteOne({ _id: new Types.ObjectId(req.params.id), orgId });
    if (result.deletedCount === 0) throw createError('Member not found', 404);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}

export async function generateApiKey(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { name, permissions } = req.body;
    const { rawKey, apiKey } = await createApiKey(name, req.user!.orgId, req.user!.userId, permissions);
    res.status(201).json({ rawKey, apiKey });
  } catch (err) {
    next(err);
  }
}

export async function getApiKeys(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const keys = await listApiKeys(req.user!.orgId);
    res.json({ apiKeys: keys });
  } catch (err) {
    next(err);
  }
}

export async function deleteApiKey(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const deleted = await revokeApiKey(req.params.id, req.user!.orgId);
    if (!deleted) throw createError('API key not found', 404);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}

export async function getOrgSettings(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const org = await Organization.findById(req.user!.orgId);
    if (!org) throw createError('Organization not found', 404);
    res.json({ org });
  } catch (err) {
    next(err);
  }
}

export async function updateOrgSettings(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { name, settings } = req.body;
    const org = await Organization.findByIdAndUpdate(
      req.user!.orgId,
      { ...(name && { name }), ...(settings && { settings }) },
      { new: true }
    );
    if (!org) throw createError('Organization not found', 404);
    res.json({ org });
  } catch (err) {
    next(err);
  }
}
