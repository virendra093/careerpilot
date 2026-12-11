import jwt from 'jsonwebtoken';
import { query } from '../config/db.js';
import { getJwtSecret } from '../utils/jwtSecret.js';
import { sendError } from '../utils/response.js';

/**
 * Verifies the Authorization Bearer JWT token, ensures the user exists and is active,
 * and attaches { id, email, role } to req.user.
 */
export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return sendError(res, 'Authentication required. Please sign in.', 401, {
        code: 'UNAUTHORIZED',
      });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return sendError(res, 'Authentication token is missing.', 401, {
        code: 'UNAUTHORIZED',
      });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, getJwtSecret());
    } catch {
      return sendError(res, 'Session expired or invalid. Please sign in again.', 401, {
        code: 'INVALID_TOKEN',
      });
    }

    const rows = await query(
      'SELECT id, email, role, is_active FROM users WHERE id = ? LIMIT 1',
      [decoded.sub]
    );

    if (!rows.length || !rows[0].is_active) {
      return sendError(res, 'Account not found or inactive.', 401, {
        code: 'UNAUTHORIZED',
      });
    }

    req.user = {
      id: rows[0].id,
      email: rows[0].email,
      role: rows[0].role,
    };

    return next();
  } catch (error) {
    return next(error);
  }
}

/**
 * Role guard scaffold for future Admin and Placement Coordinator roles.
 */
export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return sendError(res, 'You do not have permission to perform this action.', 403, {
        code: 'FORBIDDEN',
      });
    }
    return next();
  };
}
