import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { query, withTransaction } from '../config/db.js';
import { getJwtSecret } from '../utils/jwtSecret.js';
import { sendCreated, sendError, sendSuccess } from '../utils/response.js';

function signToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role,
    },
    getJwtSecret(),
    { expiresIn: '7d' }
  );
}

export async function register(req, res, next) {
  try {
    const { fullName, email, password } = req.validatedBody;
    const normalizedEmail = email.trim().toLowerCase();

    const existing = await query('SELECT id FROM users WHERE email = ? LIMIT 1', [normalizedEmail]);
    if (existing.length > 0) {
      return sendError(res, 'An account with this email address already exists.', 409, {
        code: 'EMAIL_EXISTS',
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const createdUser = await withTransaction(async (conn) => {
      const [userResult] = await conn.execute(
        'INSERT INTO users (email, password_hash, role, is_active) VALUES (?, ?, ?, ?)',
        [normalizedEmail, passwordHash, 'candidate', 1]
      );
      const userId = userResult.insertId;

      await conn.execute(
        'INSERT INTO candidate_profiles (user_id, full_name, is_fresher, experience_months) VALUES (?, ?, ?, ?)',
        [userId, fullName.trim(), 1, 0]
      );

      await conn.execute(
        'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
        [
          userId,
          'Welcome to CareerPilot',
          'Complete your candidate profile and add your technical skills to unlock accurate eligibility analysis.',
          'system',
        ]
      );

      return { id: userId, email: normalizedEmail, role: 'candidate', fullName: fullName.trim() };
    });

    const token = signToken(createdUser);

    return sendCreated(
      res,
      {
        token,
        user: {
          id: createdUser.id,
          email: createdUser.email,
          role: createdUser.role,
          full_name: createdUser.fullName,
        },
      },
      'Account created successfully.'
    );
  } catch (error) {
    return next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.validatedBody;
    const normalizedEmail = email.trim().toLowerCase();

    const rows = await query(
      `SELECT u.id, u.email, u.password_hash, u.role, u.is_active, cp.full_name
       FROM users u
       LEFT JOIN candidate_profiles cp ON cp.user_id = u.id
       WHERE u.email = ?
       LIMIT 1`,
      [normalizedEmail]
    );

    if (rows.length === 0) {
      return sendError(res, 'Invalid email or password.', 401, {
        code: 'INVALID_CREDENTIALS',
      });
    }

    const user = rows[0];
    if (!user.is_active) {
      return sendError(res, 'This account is inactive. Please contact support.', 403, {
        code: 'ACCOUNT_INACTIVE',
      });
    }

    const passwordMatches = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatches) {
      return sendError(res, 'Invalid email or password.', 401, {
        code: 'INVALID_CREDENTIALS',
      });
    }

    const token = signToken(user);

    return sendSuccess(
      res,
      {
        token,
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          full_name: user.full_name || '',
        },
      },
      'Signed in successfully.'
    );
  } catch (error) {
    return next(error);
  }
}

export async function getMe(req, res, next) {
  try {
    const rows = await query(
      `SELECT u.id, u.email, u.role, u.created_at, cp.full_name, cp.is_fresher, cp.experience_months
       FROM users u
       LEFT JOIN candidate_profiles cp ON cp.user_id = u.id
       WHERE u.id = ?
       LIMIT 1`,
      [req.user.id]
    );

    if (!rows.length) {
      return sendError(res, 'User not found.', 404);
    }

    return sendSuccess(res, { user: rows[0] });
  } catch (error) {
    return next(error);
  }
}
