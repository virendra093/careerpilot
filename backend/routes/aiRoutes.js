import express from 'express';
import {
  generatePrompt,
  getSampleFormat,
  importAnalysis,
  listAnalyses,
} from '../controllers/aiController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validationMiddleware.js';
import { aiGeneratePromptSchema, aiImportSchema } from '../utils/schemas.js';

const router = express.Router();

router.use(requireAuth);
router.get('/sample-format', getSampleFormat);
router.get('/analyses', listAnalyses);
router.post('/generate-prompt', validateBody(aiGeneratePromptSchema), generatePrompt);
router.post('/import-analysis', validateBody(aiImportSchema), importAnalysis);

export default router;
