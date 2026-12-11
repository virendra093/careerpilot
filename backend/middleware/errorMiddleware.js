import multer from 'multer';
import { sendError } from '../utils/response.js';

export function notFoundHandler(req, res) {
  return sendError(res, `API endpoint not found: ${req.method} ${req.originalUrl}`, 404, {
    code: 'NOT_FOUND',
  });
}

export function errorHandler(err, req, res, _next) {
  if (err?.code === 'DB_NOT_CONFIGURED') {
    return sendError(res, err.message, 503, {
      code: 'DB_NOT_CONFIGURED',
      setupRequired: true,
    });
  }

  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return sendError(res, 'Uploaded file exceeds the 5 MB size limit.', 400, {
        code: 'FILE_TOO_LARGE',
      });
    }
    return sendError(res, `File upload error: ${err.message}`, 400, {
      code: 'UPLOAD_ERROR',
    });
  }

  if (err?.code === 'INVALID_FILE_TYPE') {
    return sendError(res, err.message, 400, { code: 'INVALID_FILE_TYPE' });
  }

  if (err?.code === 'ER_DUP_ENTRY') {
    return sendError(res, 'A record with the same unique identifier already exists.', 409, {
      code: 'DUPLICATE_ENTRY',
    });
  }

  if (err?.code === 'ECONNREFUSED' || err?.code === 'ER_ACCESS_DENIED_ERROR' || err?.code === 'ENOTFOUND') {
    return sendError(
      res,
      'Unable to connect to the MySQL 8 database. Please verify DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, and DB_NAME.',
      503,
      {
        code: 'DB_CONNECTION_ERROR',
        setupRequired: true,
      }
    );
  }

  const statusCode = err.statusCode || 500;
  const safeMessage =
    statusCode >= 500 && process.env.NODE_ENV === 'production'
      ? 'An internal server error occurred.'
      : err.message || 'An unexpected error occurred.';

  if (statusCode >= 500) {
    console.error('[CareerPilot API Error]', err);
  }

  return sendError(res, safeMessage, statusCode, {
    code: err.code || 'INTERNAL_ERROR',
  });
}
