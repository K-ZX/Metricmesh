import { Router } from 'express';
import { body } from 'express-validator';
import { ingestEvent, ingestBatch } from '../controllers/eventController';
import { authenticateApiKey } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { ingestRateLimiter } from '../config/rateLimiter';

const router = Router();

router.post(
  '/',
  ingestRateLimiter,
  authenticateApiKey,
  [body('eventType').notEmpty().trim()],
  validate,
  ingestEvent
);

router.post(
  '/batch',
  ingestRateLimiter,
  authenticateApiKey,
  [body('*.eventType').notEmpty().trim()],
  validate,
  ingestBatch
);

export default router;
