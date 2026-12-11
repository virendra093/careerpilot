import { query, withTransaction } from '../config/db.js';
import { sendCreated, sendError, sendSuccess } from '../utils/response.js';

export async function getSkillCatalog(req, res, next) {
  try {
    const search = String(req.query.q || '').trim();
    const category = String(req.query.category || '').trim();

    let sql = 'SELECT id, name, category, is_custom FROM skills WHERE 1=1';
    const params = [];

    if (search) {
      sql += ' AND name LIKE ?';
      params.push(`%${search}%`);
    }
    if (category) {
      sql += ' AND category = ?';
      params.push(category);
    }
    sql += ' ORDER BY name ASC LIMIT 200';

    const skills = await query(sql, params);
    return sendSuccess(res, { skills });
  } catch (error) {
    return next(error);
  }
}

export async function getCandidateSkills(req, res, next) {
  try {
    const skills = await query(
      `SELECT cs.id, cs.skill_id, s.name, s.category, cs.proficiency_level, cs.years_experience, cs.updated_at
       FROM candidate_skills cs
       JOIN skills s ON s.id = cs.skill_id
       WHERE cs.user_id = ?
       ORDER BY s.category ASC, s.name ASC`,
      [req.user.id]
    );

    return sendSuccess(res, { skills });
  } catch (error) {
    return next(error);
  }
}

export async function addCandidateSkill(req, res, next) {
  try {
    const { skill_id, name, category, proficiency_level, years_experience } = req.validatedBody;

    const saved = await withTransaction(async (conn) => {
      let targetSkillId = skill_id || null;

      if (!targetSkillId) {
        const cleanName = String(name || '').trim();
        if (!cleanName) {
          const err = new Error('Please select a skill or enter a skill name.');
          err.statusCode = 400;
          throw err;
        }

        const [existingSkill] = await conn.execute(
          'SELECT id FROM skills WHERE LOWER(name) = LOWER(?) LIMIT 1',
          [cleanName]
        );

        if (existingSkill.length > 0) {
          targetSkillId = existingSkill[0].id;
        } else {
          const [insertedSkill] = await conn.execute(
            'INSERT INTO skills (name, category, is_custom) VALUES (?, ?, 1)',
            [cleanName, category || 'Tools']
          );
          targetSkillId = insertedSkill.insertId;
        }
      }

      const [existingLink] = await conn.execute(
        'SELECT id FROM candidate_skills WHERE user_id = ? AND skill_id = ? LIMIT 1',
        [req.user.id, targetSkillId]
      );

      if (existingLink.length > 0) {
        const err = new Error('This skill is already in your profile. You can update its proficiency instead.');
        err.statusCode = 409;
        throw err;
      }

      const [insertLink] = await conn.execute(
        'INSERT INTO candidate_skills (user_id, skill_id, proficiency_level, years_experience) VALUES (?, ?, ?, ?)',
        [req.user.id, targetSkillId, proficiency_level || 'Beginner', Number(years_experience ?? 0)]
      );

      const [rows] = await conn.execute(
        `SELECT cs.id, cs.skill_id, s.name, s.category, cs.proficiency_level, cs.years_experience, cs.updated_at
         FROM candidate_skills cs
         JOIN skills s ON s.id = cs.skill_id
         WHERE cs.id = ?`,
        [insertLink.insertId]
      );
      return rows[0];
    });

    return sendCreated(res, { skill: saved }, 'Skill added to profile.');
  } catch (error) {
    return next(error);
  }
}

export async function updateCandidateSkill(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { proficiency_level, years_experience } = req.validatedBody;

    const existing = await query(
      'SELECT id FROM candidate_skills WHERE id = ? AND user_id = ? LIMIT 1',
      [id, req.user.id]
    );
    if (!existing.length) {
      return sendError(res, 'Skill record not found.', 404);
    }

    await query(
      'UPDATE candidate_skills SET proficiency_level = ?, years_experience = ? WHERE id = ? AND user_id = ?',
      [proficiency_level, Number(years_experience ?? 0), id, req.user.id]
    );

    const updated = await query(
      `SELECT cs.id, cs.skill_id, s.name, s.category, cs.proficiency_level, cs.years_experience, cs.updated_at
       FROM candidate_skills cs
       JOIN skills s ON s.id = cs.skill_id
       WHERE cs.id = ? AND cs.user_id = ?`,
      [id, req.user.id]
    );

    return sendSuccess(res, { skill: updated[0] }, 'Skill updated.');
  } catch (error) {
    return next(error);
  }
}

export async function deleteCandidateSkill(req, res, next) {
  try {
    const id = Number(req.params.id);
    const result = await query(
      'DELETE FROM candidate_skills WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );
    if (result.affectedRows === 0) {
      return sendError(res, 'Skill record not found.', 404);
    }
    return sendSuccess(res, {}, 'Skill removed from profile.');
  } catch (error) {
    return next(error);
  }
}
