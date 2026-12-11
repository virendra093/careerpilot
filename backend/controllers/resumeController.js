import fs from 'fs';
import path from 'path';
import { query, withTransaction } from '../config/db.js';
import { sendCreated, sendError, sendSuccess } from '../utils/response.js';

export const UPLOAD_ROOT = path.resolve(process.cwd(), process.env.UPLOAD_DIR || './backend/uploads');

export function ensureUploadDir() {
  if (!fs.existsSync(UPLOAD_ROOT)) {
    fs.mkdirSync(UPLOAD_ROOT, { recursive: true });
  }
}

function resolveSafeUploadPath(storedFilename) {
  const safeBase = path.basename(String(storedFilename || ''));
  const resolved = path.resolve(UPLOAD_ROOT, safeBase);
  if (!resolved.startsWith(UPLOAD_ROOT + path.sep)) {
    throw new Error('Invalid file path.');
  }
  return resolved;
}

export async function listResumes(req, res, next) {
  try {
    const resumes = await query(
      'SELECT id, title, original_filename, mime_type, file_size_bytes, role_category, description, is_default, created_at, updated_at FROM resumes WHERE user_id = ? ORDER BY is_default DESC, created_at DESC',
      [req.user.id]
    );
    return sendSuccess(res, { resumes });
  } catch (error) {
    return next(error);
  }
}

export async function uploadResume(req, res, next) {
  try {
    if (!req.file) {
      return sendError(res, 'Please select a PDF or DOCX resume file to upload.', 400);
    }

    const title = String(req.body.title || req.file.originalname.replace(/\.(pdf|docx)$/i, '')).trim();
    const roleCategory = String(req.body.role_category || 'General Software Engineering').trim();
    const description = req.body.description ? String(req.body.description).trim() : null;
    const isDefault = req.body.is_default === 'true' || req.body.is_default === '1';

    const created = await withTransaction(async (conn) => {
      if (isDefault) {
        await conn.execute('UPDATE resumes SET is_default = 0 WHERE user_id = ?', [req.user.id]);
      }

      const [existingCount] = await conn.execute(
        'SELECT COUNT(*) AS cnt FROM resumes WHERE user_id = ?',
        [req.user.id]
      );
      const shouldBeDefault = isDefault || Number(existingCount[0]?.cnt ?? 0) === 0 ? 1 : 0;

      const [resInsert] = await conn.execute(
        `INSERT INTO resumes (
          user_id, title, original_filename, stored_filename, mime_type,
          file_size_bytes, role_category, description, is_default
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          req.user.id,
          title.slice(0, 180),
          req.file.originalname.slice(0, 255),
          req.file.filename,
          req.file.mimetype,
          req.file.size,
          roleCategory.slice(0, 120),
          description ? description.slice(0, 500) : null,
          shouldBeDefault,
        ]
      );

      const [rows] = await conn.execute(
        'SELECT id, title, original_filename, mime_type, file_size_bytes, role_category, description, is_default, created_at, updated_at FROM resumes WHERE id = ?',
        [resInsert.insertId]
      );
      return rows[0];
    });

    return sendCreated(res, { resume: created }, 'Resume uploaded successfully.');
  } catch (error) {
    // Clean up orphaned file if DB insert fails
    if (req.file?.filename) {
      try {
        const target = resolveSafeUploadPath(req.file.filename);
        if (fs.existsSync(target)) fs.unlinkSync(target);
      } catch {
        // ignore cleanup error
      }
    }
    return next(error);
  }
}

export async function updateResume(req, res, next) {
  try {
    const id = Number(req.params.id);
    const data = req.validatedBody;

    const existing = await query(
      'SELECT * FROM resumes WHERE id = ? AND user_id = ? LIMIT 1',
      [id, req.user.id]
    );
    if (!existing.length) {
      return sendError(res, 'Resume not found.', 404);
    }

    const updated = await withTransaction(async (conn) => {
      if (data.is_default) {
        await conn.execute('UPDATE resumes SET is_default = 0 WHERE user_id = ?', [req.user.id]);
      }

      await conn.execute(
        `UPDATE resumes SET
          title = ?, role_category = ?, description = ?, is_default = ?
         WHERE id = ? AND user_id = ?`,
        [
          data.title ? data.title.trim() : existing[0].title,
          data.role_category ? data.role_category.trim() : existing[0].role_category,
          data.description === undefined ? existing[0].description : data.description || null,
          data.is_default === undefined ? existing[0].is_default : data.is_default ? 1 : 0,
          id,
          req.user.id,
        ]
      );

      const [rows] = await conn.execute(
        'SELECT id, title, original_filename, mime_type, file_size_bytes, role_category, description, is_default, created_at, updated_at FROM resumes WHERE id = ?',
        [id]
      );
      return rows[0];
    });

    return sendSuccess(res, { resume: updated }, 'Resume details updated.');
  } catch (error) {
    return next(error);
  }
}

export async function downloadResume(req, res, next) {
  try {
    const id = Number(req.params.id);
    const rows = await query(
      'SELECT original_filename, stored_filename, mime_type FROM resumes WHERE id = ? AND user_id = ? LIMIT 1',
      [id, req.user.id]
    );

    if (!rows.length) {
      return sendError(res, 'Resume not found.', 404);
    }

    const filePath = resolveSafeUploadPath(rows[0].stored_filename);
    if (!fs.existsSync(filePath)) {
      return sendError(
        res,
        'The uploaded file is no longer present on local server storage. Configure persistent object storage for production deployments.',
        404
      );
    }

    res.setHeader('Content-Type', rows[0].mime_type);
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${path.basename(rows[0].original_filename).replace(/"/g, '')}"`
    );
    return res.sendFile(filePath);
  } catch (error) {
    return next(error);
  }
}

export async function deleteResume(req, res, next) {
  try {
    const id = Number(req.params.id);
    const rows = await query(
      'SELECT stored_filename FROM resumes WHERE id = ? AND user_id = ? LIMIT 1',
      [id, req.user.id]
    );
    if (!rows.length) {
      return sendError(res, 'Resume not found.', 404);
    }

    await query('DELETE FROM resumes WHERE id = ? AND user_id = ?', [id, req.user.id]);

    try {
      const filePath = resolveSafeUploadPath(rows[0].stored_filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch {
      // File may already be missing in ephemeral storage
    }

    return sendSuccess(res, {}, 'Resume deleted.');
  } catch (error) {
    return next(error);
  }
}
