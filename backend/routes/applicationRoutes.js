import express from 'express';
import {
  createApplication,
  deleteApplication,
  getApplicationById,
  listApplications,
  updateApplication,
} from '../controllers/applicationController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validationMiddleware.js';
import { applicationCreateSchema, applicationUpdateSchema } from '../utils/schemas.js';

const router = express.Router();

router.use(requireAuth);
router.get('/', listApplications);
router.post('/', validateBody(applicationCreateSchema), createApplication);
router.get('/:id', getApplicationById);
router.put('/:id', validateBody(applicationUpdateSchema), updateApplication);
router.delete('/:id', deleteApplication);

export default router;
