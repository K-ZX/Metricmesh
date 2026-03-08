import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/User';
import { Organization } from '../models/Organization';
import { createError } from '../middleware/errorHandler';

function signToken(userId: string, orgId: string, role: string): string {
  const secret = process.env.JWT_SECRET || 'dev-secret';
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
  return jwt.sign({ userId, orgId, role }, secret, { expiresIn } as jwt.SignOptions);
}

export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, password, name, orgName } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      throw createError('Email already registered', 409);
    }

    const slug = orgName.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    const org = await Organization.create({ name: orgName, slug: `${slug}-${Date.now()}` });

    const user = await User.create({
      email,
      password,
      name,
      orgId: org._id,
      role: 'owner',
    });

    const token = signToken(user._id.toString(), org._id.toString(), user.role);
    res.status(201).json({ token, user, org });
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      throw createError('Invalid email or password', 401);
    }

    const token = signToken(user._id.toString(), user.orgId.toString(), user.role);
    res.json({ token, user });
  } catch (err) {
    next(err);
  }
}

export async function getMe(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const authReq = req as import('../types').AuthRequest;
    const user = await User.findById(authReq.user?.userId).populate('orgId');
    if (!user) throw createError('User not found', 404);
    res.json({ user });
  } catch (err) {
    next(err);
  }
}
