import express from 'express';
import { listSavedJobs, saveJob, unsaveJob } from '../controllers/jobController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validationMiddleware.js';
import { saveJobSchema } from '../utils/schemas.js';

const router = express.Router();

router.use(requireAuth);
router.get('/', listSavedJobs);
router.post('/', validateBody(saveJobSchema), saveJob);
router.delete('/:id', unsaveJob);

export default router;
