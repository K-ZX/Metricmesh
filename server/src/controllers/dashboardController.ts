import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { Dashboard } from '../models/Dashboard';
import { createError } from '../middleware/errorHandler';
import { Types } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export async function listDashboards(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const orgId = new Types.ObjectId(req.user!.orgId);
    const dashboards = await Dashboard.find({ orgId }).sort({ isDefault: -1, createdAt: -1 });
    res.json({ dashboards });
  } catch (err) {
    next(err);
  }
}

export async function getDashboard(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const dashboard = await Dashboard.findOne({
      _id: new Types.ObjectId(req.params.id),
      orgId: new Types.ObjectId(req.user!.orgId),
    });
    if (!dashboard) throw createError('Dashboard not found', 404);
    res.json({ dashboard });
  } catch (err) {
    next(err);
  }
}

export async function createDashboard(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { name, widgets = [], isDefault = false } = req.body;
    const orgId = new Types.ObjectId(req.user!.orgId);
    const createdBy = new Types.ObjectId(req.user!.userId);

    if (isDefault) {
      await Dashboard.updateMany({ orgId }, { isDefault: false });
    }

    const widgetsWithIds = widgets.map((w: Partial<{ id: string }>) => ({ ...w, id: w.id || uuidv4() }));
    const dashboard = await Dashboard.create({ name, orgId, createdBy, widgets: widgetsWithIds, isDefault });
    res.status(201).json({ dashboard });
  } catch (err) {
    next(err);
  }
}

export async function updateDashboard(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const orgId = new Types.ObjectId(req.user!.orgId);
    const { name, widgets, isDefault } = req.body;

    if (isDefault) {
      await Dashboard.updateMany({ orgId }, { isDefault: false });
    }

    const update: Record<string, unknown> = {};
    if (name !== undefined) update.name = name;
    if (isDefault !== undefined) update.isDefault = isDefault;
    if (widgets !== undefined) {
      update.widgets = widgets.map((w: Partial<{ id: string }>) => ({ ...w, id: w.id || uuidv4() }));
    }

    const dashboard = await Dashboard.findOneAndUpdate(
      { _id: new Types.ObjectId(req.params.id), orgId },
      update,
      { new: true }
    );
    if (!dashboard) throw createError('Dashboard not found', 404);
    res.json({ dashboard });
  } catch (err) {
    next(err);
  }
}

export async function deleteDashboard(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await Dashboard.deleteOne({
      _id: new Types.ObjectId(req.params.id),
      orgId: new Types.ObjectId(req.user!.orgId),
    });
    if (result.deletedCount === 0) throw createError('Dashboard not found', 404);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}
