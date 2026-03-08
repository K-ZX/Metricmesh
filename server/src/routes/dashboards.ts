import { Router } from 'express';
import { body } from 'express-validator';
import {
  listDashboards,
  getDashboard,
  createDashboard,
  updateDashboard,
  deleteDashboard,
} from '../controllers/dashboardController';
import { authenticateJWT } from '../middleware/auth';
import { requireMinRole } from '../middleware/rbac';
import { validate } from '../middleware/validate';
import { apiRateLimiter } from '../config/rateLimiter';

const router = Router();

router.use(apiRateLimiter);
router.use(authenticateJWT);

router.get('/', listDashboards);
router.get('/:id', getDashboard);

router.post(
  '/',
  requireMinRole('editor'),
  [body('name').notEmpty().trim()],
  validate,
  createDashboard
);

router.put(
  '/:id',
  requireMinRole('editor'),
  [body('name').optional().notEmpty().trim()],
  validate,
  updateDashboard
);

router.delete('/:id', requireMinRole('admin'), deleteDashboard);

export default router;
