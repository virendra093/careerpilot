import express from 'express';
import { getProfile, updateProfile } from '../controllers/profileController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validationMiddleware.js';
import { profileUpdateSchema } from '../utils/schemas.js';

const router = express.Router();

router.use(requireAuth);
router.get('/', getProfile);
router.put('/', validateBody(profileUpdateSchema), updateProfile);

export default router;
