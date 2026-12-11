import express from 'express';
import {
  analyzeJob,
  createJob,
  deleteJob,
  getJobById,
  listJobs,
  parseJobDescription,
  updateJob,
} from '../controllers/jobController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validationMiddleware.js';
import { jobSchema, parseJdSchema } from '../utils/schemas.js';

const router = express.Router();

router.use(requireAuth);
router.get('/', listJobs);
router.post('/parse-jd', validateBody(parseJdSchema), parseJobDescription);
router.post('/', validateBody(jobSchema), createJob);
router.get('/:id', getJobById);
router.put('/:id', validateBody(jobSchema), updateJob);
router.delete('/:id', deleteJob);
router.post('/:id/analyze', analyzeJob);

export default router;
