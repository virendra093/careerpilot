import express from 'express';
import {
  createInterview,
  deleteInterview,
  listInterviews,
  updateInterview,
} from '../controllers/interviewController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validationMiddleware.js';
import { interviewSchema, interviewUpdateSchema } from '../utils/schemas.js';

const router = express.Router();

router.use(requireAuth);
router.get('/', listInterviews);
router.post('/', validateBody(interviewSchema), createInterview);
router.put('/:id', validateBody(interviewUpdateSchema), updateInterview);
router.delete('/:id', deleteInterview);

export default router;
