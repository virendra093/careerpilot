import express from 'express';
import {
  createReminder,
  deleteReminder,
  listReminders,
  updateReminder,
} from '../controllers/reminderController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validationMiddleware.js';
import { reminderSchema, reminderUpdateSchema } from '../utils/schemas.js';

const router = express.Router();

router.use(requireAuth);
router.get('/', listReminders);
router.post('/', validateBody(reminderSchema), createReminder);
router.put('/:id', validateBody(reminderUpdateSchema), updateReminder);
router.delete('/:id', deleteReminder);

export default router;
