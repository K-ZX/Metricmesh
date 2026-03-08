import { Router } from 'express';
import { body } from 'express-validator';
import {
  listMembers,
  inviteMember,
  changeMemberRole,
  removeMember,
  generateApiKey,
  getApiKeys,
  deleteApiKey,
  getOrgSettings,
  updateOrgSettings,
} from '../controllers/orgController';
import { authenticateJWT } from '../middleware/auth';
import { requireMinRole } from '../middleware/rbac';
import { validate } from '../middleware/validate';
import { apiRateLimiter } from '../config/rateLimiter';

const router = Router();

router.use(apiRateLimiter);
router.use(authenticateJWT);

// Members
router.get('/members', requireMinRole('admin'), listMembers);
router.post(
  '/members',
  requireMinRole('admin'),
  [body('email').isEmail(), body('name').notEmpty()],
  validate,
  inviteMember
);
router.patch(
  '/members/:id/role',
  [body('role').isIn(['owner', 'admin', 'editor', 'viewer'])],
  validate,
  changeMemberRole
);
router.delete('/members/:id', requireMinRole('admin'), removeMember);

// API Keys
router.get('/api-keys', requireMinRole('admin'), getApiKeys);
router.post(
  '/api-keys',
  requireMinRole('admin'),
  [body('name').notEmpty().trim()],
  validate,
  generateApiKey
);
router.delete('/api-keys/:id', requireMinRole('admin'), deleteApiKey);

// Org Settings
router.get('/settings', getOrgSettings);
router.put('/settings', requireMinRole('owner'), updateOrgSettings);

export default router;
