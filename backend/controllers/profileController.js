import { query } from '../config/db.js';
import { sendError, sendSuccess } from '../utils/response.js';

const COMPLETION_FIELDS = [
  'full_name',
  'phone',
  'city',
  'country',
  'preferred_locations',
  'graduation_degree',
  'branch',
  'college_name',
  'graduation_year',
  'cgpa_percentage',
  'preferred_roles',
  'preferred_employment_type',
  'work_mode',
  'expected_salary',
  'linkedin_url',
  'summary',
];

export function computeProfileCompletion(profile) {
  if (!profile) return 0;
  let filled = 0;
  for (const field of COMPLETION_FIELDS) {
    const val = profile[field];
    if (val !== null && val !== undefined && String(val).trim() !== '') {
      filled += 1;
    }
  }
  return Math.round((filled / COMPLETION_FIELDS.length) * 100);
}

export async function getProfile(req, res, next) {
  try {
    const rows = await query(
      `SELECT u.email, cp.*
       FROM users u
       LEFT JOIN candidate_profiles cp ON cp.user_id = u.id
       WHERE u.id = ?
       LIMIT 1`,
      [req.user.id]
    );

    if (!rows.length) {
      return sendError(res, 'Candidate profile not found.', 404);
    }

    const profile = rows[0];
    return sendSuccess(res, {
      profile,
      completionPercentage: computeProfileCompletion(profile),
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const data = req.validatedBody;
    const existing = await query(
      'SELECT id FROM candidate_profiles WHERE user_id = ? LIMIT 1',
      [req.user.id]
    );

    const params = [
      data.full_name ?? '',
      data.phone || null,
      data.city || null,
      data.state || null,
      data.country || null,
      data.preferred_locations || null,
      data.graduation_degree || null,
      data.branch || null,
      data.college_name || null,
      data.graduation_year ? Number(data.graduation_year) : null,
      data.cgpa_percentage || null,
      Number(data.experience_months ?? 0),
      data.is_fresher ? 1 : 0,
      data.preferred_roles || null,
      data.preferred_employment_type || null,
      data.work_mode || null,
      data.expected_salary || null,
      data.linkedin_url || null,
      data.github_url || null,
      data.portfolio_url || null,
      data.summary || null,
      req.user.id,
    ];

    if (existing.length === 0) {
      await query(
        `INSERT INTO candidate_profiles (
          full_name, phone, city, state, country, preferred_locations,
          graduation_degree, branch, college_name, graduation_year, cgpa_percentage,
          experience_months, is_fresher, preferred_roles, preferred_employment_type,
          work_mode, expected_salary, linkedin_url, github_url, portfolio_url, summary, user_id
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        params
      );
    } else {
      await query(
        `UPDATE candidate_profiles SET
          full_name = ?, phone = ?, city = ?, state = ?, country = ?, preferred_locations = ?,
          graduation_degree = ?, branch = ?, college_name = ?, graduation_year = ?, cgpa_percentage = ?,
          experience_months = ?, is_fresher = ?, preferred_roles = ?, preferred_employment_type = ?,
          work_mode = ?, expected_salary = ?, linkedin_url = ?, github_url = ?, portfolio_url = ?, summary = ?
         WHERE user_id = ?`,
        params
      );
    }

    const updatedRows = await query(
      `SELECT u.email, cp.*
       FROM users u
       LEFT JOIN candidate_profiles cp ON cp.user_id = u.id
       WHERE u.id = ?
       LIMIT 1`,
      [req.user.id]
    );

    return sendSuccess(
      res,
      {
        profile: updatedRows[0],
        completionPercentage: computeProfileCompletion(updatedRows[0]),
      },
      'Profile updated successfully.'
    );
  } catch (error) {
    return next(error);
  }
}
