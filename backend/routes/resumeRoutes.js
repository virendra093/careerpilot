import crypto from 'crypto';
import express from 'express';
import multer from 'multer';
import path from 'path';
import {
  deleteResume,
  downloadResume,
  ensureUploadDir,
  listResumes,
  updateResume,
  uploadResume,
  UPLOAD_ROOT,
} from '../controllers/resumeController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validationMiddleware.js';
import { resumeUpdateSchema } from '../utils/schemas.js';

const router = express.Router();

const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);
const ALLOWED_EXTENSIONS = new Set(['.pdf', '.docx']);
const MAX_SIZE_BYTES = Number(process.env.MAX_FILE_SIZE_MB || 5) * 1024 * 1024;

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    ensureUploadDir();
    cb(null, UPLOAD_ROOT);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeRandom = crypto.randomBytes(16).toString('hex');
    cb(null, `${Date.now()}_${safeRandom}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_SIZE_BYTES },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_MIME_TYPES.has(file.mimetype) || !ALLOWED_EXTENSIONS.has(ext)) {
      const err = new Error('Only PDF (.pdf) and Word (.docx) resume files are allowed.');
      err.code = 'INVALID_FILE_TYPE';
      return cb(err);
    }
    return cb(null, true);
  },
});

router.use(requireAuth);
router.get('/', listResumes);
router.post('/upload', upload.single('resume'), uploadResume);
router.put('/:id', validateBody(resumeUpdateSchema), updateResume);
router.get('/:id/download', downloadResume);
router.delete('/:id', deleteResume);

export default router;
