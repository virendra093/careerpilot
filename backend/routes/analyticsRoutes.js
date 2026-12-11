import express from 'express';
import {
  getApplicationAnalytics,
  getDashboardAnalytics,
  getSkillAnalytics,
} from '../controllers/analyticsController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(requireAuth);
router.get('/dashboard', getDashboardAnalytics);
router.get('/applications', getApplicationAnalytics);
router.get('/skills', getSkillAnalytics);

export default router;
