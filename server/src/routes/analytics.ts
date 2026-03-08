import { Router } from 'express';
import { queryAnalytics, funnelAnalysis, topEvents } from '../controllers/analyticsController';
import { authenticateJWT } from '../middleware/auth';
import { apiRateLimiter } from '../config/rateLimiter';

const router = Router();

router.use(apiRateLimiter);
router.use(authenticateJWT);

router.get('/query', queryAnalytics);
router.get('/funnel', funnelAnalysis);
router.get('/top-events', topEvents);

export default router;
