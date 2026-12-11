import express from 'express';
import {
  addCandidateSkill,
  deleteCandidateSkill,
  getCandidateSkills,
  getSkillCatalog,
  updateCandidateSkill,
} from '../controllers/skillController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validationMiddleware.js';
import { addSkillSchema, updateSkillSchema } from '../utils/schemas.js';

const router = express.Router();

router.use(requireAuth);
router.get('/catalog', getSkillCatalog);
router.get('/', getCandidateSkills);
router.post('/', validateBody(addSkillSchema), addCandidateSkill);
router.put('/:id', validateBody(updateSkillSchema), updateCandidateSkill);
router.delete('/:id', deleteCandidateSkill);

export default router;
