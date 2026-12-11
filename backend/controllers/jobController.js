import { query, withTransaction } from '../config/db.js';
import { evaluateEligibility, evaluateJobRiskIndicators } from '../services/eligibilityService.js';
import { parseJobDescriptionText } from '../services/jdParserService.js';
import { sendCreated, sendError, sendSuccess } from '../utils/response.js';

async function attachSkillsToJobs(jobs) {
  if (!jobs.length) return [];
  const jobIds = jobs.map((j) => j.id);
  const placeholders = jobIds.map(() => '?').join(',');
  const skillRows = await query(
    `SELECT js.job_id, js.skill_id, js.requirement_type, s.name, s.category
     FROM job_skills js
     JOIN skills s ON s.id = js.skill_id
     WHERE js.job_id IN (${placeholders})`,
    jobIds
  );

  const byJob = new Map();
  for (const row of skillRows) {
    if (!byJob.has(row.job_id)) byJob.set(row.job_id, []);
    byJob.get(row.job_id).push(row);
  }

  return jobs.map((job) => ({
    ...job,
    skills: byJob.get(job.id) || [],
  }));
}

export async function listJobs(req, res, next) {
  try {
    const {
      keyword,
      title,
      company,
      location,
      technology,
      maxExperienceMonths,
      minSalary,
      workMode,
      employmentType,
      datePosted,
      fresherFriendly,
    } = req.query;

    let sql = `
      SELECT j.*,
        CASE WHEN sj.id IS NOT NULL THEN 1 ELSE 0 END AS is_saved,
        sj.id AS saved_job_id
      FROM jobs j
      LEFT JOIN saved_jobs sj ON sj.job_id = j.id AND sj.user_id = ?
      WHERE (j.user_id = ? OR j.user_id IS NULL)
    `;
    const params = [req.user.id, req.user.id];

    if (keyword) {
      sql += ' AND (j.title LIKE ? OR j.company_name LIKE ? OR j.description LIKE ?)';
      const kw = `%${String(keyword).trim()}%`;
      params.push(kw, kw, kw);
    }
    if (title) {
      sql += ' AND j.title LIKE ?';
      params.push(`%${String(title).trim()}%`);
    }
    if (company) {
      sql += ' AND j.company_name LIKE ?';
      params.push(`%${String(company).trim()}%`);
    }
    if (location) {
      sql += ' AND j.location LIKE ?';
      params.push(`%${String(location).trim()}%`);
    }
    if (workMode) {
      sql += ' AND j.work_mode = ?';
      params.push(String(workMode));
    }
    if (employmentType) {
      sql += ' AND j.employment_type = ?';
      params.push(String(employmentType));
    }
    if (maxExperienceMonths !== undefined && maxExperienceMonths !== '') {
      sql += ' AND (j.min_experience_months IS NULL OR j.min_experience_months <= ?)';
      params.push(Number(maxExperienceMonths));
    }
    if (minSalary !== undefined && minSalary !== '') {
      sql += ' AND (j.salary_max >= ? OR j.salary_min >= ?)';
      params.push(Number(minSalary), Number(minSalary));
    }
    if (fresherFriendly === 'true' || fresherFriendly === '1') {
      sql += ' AND (j.fresher_friendly = 1 OR j.min_experience_months = 0)';
    }
    if (datePosted === '7d') {
      sql += ' AND j.posted_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)';
    } else if (datePosted === '14d') {
      sql += ' AND j.posted_date >= DATE_SUB(CURDATE(), INTERVAL 14 DAY)';
    } else if (datePosted === '30d') {
      sql += ' AND j.posted_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)';
    }
    if (technology) {
      sql += ` AND EXISTS (
        SELECT 1 FROM job_skills js
        JOIN skills s ON s.id = js.skill_id
        WHERE js.job_id = j.id AND s.name LIKE ?
      )`;
      params.push(`%${String(technology).trim()}%`);
    }

    sql += ' ORDER BY j.created_at DESC LIMIT 150';

    const jobs = await query(sql, params);
    const enriched = await attachSkillsToJobs(jobs);
    return sendSuccess(res, { jobs: enriched });
  } catch (error) {
    return next(error);
  }
}

export async function parseJobDescription(req, res, next) {
  try {
    const { rawText } = req.validatedBody;
    const catalog = await query('SELECT id, name, category FROM skills ORDER BY name ASC');
    const parsed = parseJobDescriptionText(rawText, catalog);
    return sendSuccess(res, { parsed });
  } catch (error) {
    return next(error);
  }
}

export async function createJob(req, res, next) {
  try {
    const data = req.validatedBody;
    const normalizedTitle = data.title.trim().toLowerCase();
    const normalizedCompany = data.company_name.trim().toLowerCase();

    if (!data.allowDuplicate) {
      const duplicates = await query(
        `SELECT id, title, company_name FROM jobs
         WHERE (user_id = ? OR user_id IS NULL)
           AND normalized_title = ?
           AND LOWER(company_name) = ?
         LIMIT 1`,
        [req.user.id, normalizedTitle, normalizedCompany]
      );
      if (duplicates.length > 0) {
        return sendError(
          res,
          `A similar job ("${duplicates[0].title}" at ${duplicates[0].company_name}) already exists. Confirm if you want to create a duplicate.`,
          409,
          { code: 'POSSIBLE_DUPLICATE', duplicateJob: duplicates[0] }
        );
      }
    }

    const createdJob = await withTransaction(async (conn) => {
      // Ensure company record exists
      let companyId = null;
      const [existingCompanies] = await conn.execute(
        'SELECT id FROM companies WHERE normalized_name = ? LIMIT 1',
        [normalizedCompany]
      );
      if (existingCompanies.length > 0) {
        companyId = existingCompanies[0].id;
      } else {
        const [compRes] = await conn.execute(
          'INSERT INTO companies (name, normalized_name, website, is_demo) VALUES (?, ?, ?, 0)',
          [data.company_name.trim(), normalizedCompany, data.company_website || null]
        );
        companyId = compRes.insertId;
      }

      const [jobRes] = await conn.execute(
        `INSERT INTO jobs (
          user_id, company_id, company_name, company_website, recruiter_info,
          title, normalized_title, location, min_experience_months, max_experience_months,
          experience_text, education_requirement, graduation_year_min, graduation_year_max,
          employment_type, work_mode, salary_min, salary_max, salary_currency, salary_disclosed,
          description, apply_url, job_source, posted_date, application_deadline,
          fresher_friendly, asks_for_payment, asks_sensitive_info, is_demo
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
        [
          req.user.id,
          companyId,
          data.company_name.trim(),
          data.company_website || null,
          data.recruiter_info || null,
          data.title.trim(),
          normalizedTitle,
          data.location || null,
          data.min_experience_months ?? null,
          data.max_experience_months ?? null,
          data.experience_text || null,
          data.education_requirement || null,
          data.graduation_year_min ?? null,
          data.graduation_year_max ?? null,
          data.employment_type || 'Full-time',
          data.work_mode || 'Unspecified',
          data.salary_min ?? null,
          data.salary_max ?? null,
          data.salary_currency || 'INR',
          data.salary_min || data.salary_max ? 1 : 0,
          data.description.trim(),
          data.apply_url || null,
          data.job_source || 'manual',
          data.posted_date || null,
          data.application_deadline || null,
          data.fresher_friendly === null || data.fresher_friendly === undefined
            ? null
            : data.fresher_friendly
              ? 1
              : 0,
          data.asks_for_payment ? 1 : 0,
          data.asks_sensitive_info ? 1 : 0,
        ]
      );
      const jobId = jobRes.insertId;

      if (Array.isArray(data.skills)) {
        for (const item of data.skills) {
          const cleanName = String(item.name || '').trim();
          if (!cleanName) continue;

          let skillId = item.skill_id || null;
          if (!skillId) {
            const [foundSkill] = await conn.execute(
              'SELECT id FROM skills WHERE LOWER(name) = LOWER(?) LIMIT 1',
              [cleanName]
            );
            if (foundSkill.length > 0) {
              skillId = foundSkill[0].id;
            } else {
              const [newSkill] = await conn.execute(
                'INSERT INTO skills (name, category, is_custom) VALUES (?, ?, 1)',
                [cleanName, item.category || 'Tools']
              );
              skillId = newSkill.insertId;
            }
          }

          await conn.execute(
            'INSERT IGNORE INTO job_skills (job_id, skill_id, requirement_type) VALUES (?, ?, ?)',
            [jobId, skillId, item.requirement_type === 'preferred' ? 'preferred' : 'required']
          );
        }
      }

      const [rows] = await conn.execute('SELECT * FROM jobs WHERE id = ?', [jobId]);
      return rows[0];
    });

    const [enriched] = await attachSkillsToJobs([createdJob]);
    return sendCreated(res, { job: enriched }, 'Job record created.');
  } catch (error) {
    return next(error);
  }
}

export async function getJobById(req, res, next) {
  try {
    const id = Number(req.params.id);
    const rows = await query(
      `SELECT j.*,
        CASE WHEN sj.id IS NOT NULL THEN 1 ELSE 0 END AS is_saved,
        sj.id AS saved_job_id
       FROM jobs j
       LEFT JOIN saved_jobs sj ON sj.job_id = j.id AND sj.user_id = ?
       WHERE j.id = ? AND (j.user_id = ? OR j.user_id IS NULL)
       LIMIT 1`,
      [req.user.id, id, req.user.id]
    );

    if (!rows.length) {
      return sendError(res, 'Job record not found.', 404);
    }

    const [enriched] = await attachSkillsToJobs(rows);
    return sendSuccess(res, { job: enriched });
  } catch (error) {
    return next(error);
  }
}

export async function updateJob(req, res, next) {
  try {
    const id = Number(req.params.id);
    const data = req.validatedBody;

    const existing = await query('SELECT id, user_id FROM jobs WHERE id = ? LIMIT 1', [id]);
    if (!existing.length) {
      return sendError(res, 'Job record not found.', 404);
    }
    if (existing[0].user_id !== req.user.id) {
      return sendError(res, 'You can only edit job records that you created.', 403);
    }

    await withTransaction(async (conn) => {
      await conn.execute(
        `UPDATE jobs SET
          company_name = ?, company_website = ?, recruiter_info = ?,
          title = ?, normalized_title = ?, location = ?,
          min_experience_months = ?, max_experience_months = ?, experience_text = ?,
          education_requirement = ?, graduation_year_min = ?, graduation_year_max = ?,
          employment_type = ?, work_mode = ?, salary_min = ?, salary_max = ?, salary_disclosed = ?,
          description = ?, apply_url = ?, job_source = ?, posted_date = ?, application_deadline = ?,
          fresher_friendly = ?, asks_for_payment = ?, asks_sensitive_info = ?
         WHERE id = ? AND user_id = ?`,
        [
          data.company_name.trim(),
          data.company_website || null,
          data.recruiter_info || null,
          data.title.trim(),
          data.title.trim().toLowerCase(),
          data.location || null,
          data.min_experience_months ?? null,
          data.max_experience_months ?? null,
          data.experience_text || null,
          data.education_requirement || null,
          data.graduation_year_min ?? null,
          data.graduation_year_max ?? null,
          data.employment_type || 'Full-time',
          data.work_mode || 'Unspecified',
          data.salary_min ?? null,
          data.salary_max ?? null,
          data.salary_min || data.salary_max ? 1 : 0,
          data.description.trim(),
          data.apply_url || null,
          data.job_source || 'manual',
          data.posted_date || null,
          data.application_deadline || null,
          data.fresher_friendly === null || data.fresher_friendly === undefined
            ? null
            : data.fresher_friendly
              ? 1
              : 0,
          data.asks_for_payment ? 1 : 0,
          data.asks_sensitive_info ? 1 : 0,
          id,
          req.user.id,
        ]
      );

      if (Array.isArray(data.skills)) {
        await conn.execute('DELETE FROM job_skills WHERE job_id = ?', [id]);
        for (const item of data.skills) {
          const cleanName = String(item.name || '').trim();
          if (!cleanName) continue;
          let skillId = item.skill_id || null;
          if (!skillId) {
            const [foundSkill] = await conn.execute(
              'SELECT id FROM skills WHERE LOWER(name) = LOWER(?) LIMIT 1',
              [cleanName]
            );
            if (foundSkill.length > 0) {
              skillId = foundSkill[0].id;
            } else {
              const [newSkill] = await conn.execute(
                'INSERT INTO skills (name, category, is_custom) VALUES (?, ?, 1)',
                [cleanName, item.category || 'Tools']
              );
              skillId = newSkill.insertId;
            }
          }
          await conn.execute(
            'INSERT IGNORE INTO job_skills (job_id, skill_id, requirement_type) VALUES (?, ?, ?)',
            [id, skillId, item.requirement_type === 'preferred' ? 'preferred' : 'required']
          );
        }
      }
    });

    const rows = await query('SELECT * FROM jobs WHERE id = ?', [id]);
    const [enriched] = await attachSkillsToJobs(rows);
    return sendSuccess(res, { job: enriched }, 'Job record updated.');
  } catch (error) {
    return next(error);
  }
}

export async function deleteJob(req, res, next) {
  try {
    const id = Number(req.params.id);
    const existing = await query('SELECT id, user_id FROM jobs WHERE id = ? LIMIT 1', [id]);
    if (!existing.length) {
      return sendError(res, 'Job record not found.', 404);
    }
    if (existing[0].user_id !== req.user.id) {
      return sendError(res, 'You can only delete job records that you created.', 403);
    }

    await query('DELETE FROM jobs WHERE id = ? AND user_id = ?', [id, req.user.id]);
    return sendSuccess(res, {}, 'Job record deleted.');
  } catch (error) {
    return next(error);
  }
}

export async function analyzeJob(req, res, next) {
  try {
    const id = Number(req.params.id);
    const jobRows = await query(
      'SELECT * FROM jobs WHERE id = ? AND (user_id = ? OR user_id IS NULL) LIMIT 1',
      [id, req.user.id]
    );
    if (!jobRows.length) {
      return sendError(res, 'Job record not found.', 404);
    }
    const job = jobRows[0];

    const [profileRows, candidateSkills, jobSkills, dupRows] = await Promise.all([
      query('SELECT * FROM candidate_profiles WHERE user_id = ? LIMIT 1', [req.user.id]),
      query(
        `SELECT cs.skill_id, s.name, s.category, cs.proficiency_level, cs.years_experience
         FROM candidate_skills cs
         JOIN skills s ON s.id = cs.skill_id
         WHERE cs.user_id = ?`,
        [req.user.id]
      ),
      query(
        `SELECT js.skill_id, js.requirement_type, s.name, s.category
         FROM job_skills js
         JOIN skills s ON s.id = js.skill_id
         WHERE js.job_id = ?`,
        [id]
      ),
      query(
        `SELECT COUNT(*) AS cnt FROM jobs
         WHERE id <> ? AND (user_id = ? OR user_id IS NULL)
           AND normalized_title = ? AND LOWER(company_name) = ?`,
        [id, req.user.id, job.normalized_title, job.company_name.toLowerCase()]
      ),
    ]);

    const eligibility = evaluateEligibility({
      profile: profileRows[0] || {},
      candidateSkills,
      job,
      jobSkills,
    });

    const riskIndicators = evaluateJobRiskIndicators({
      job,
      duplicateCount: Number(dupRows[0]?.cnt ?? 0),
    });

    return sendSuccess(res, {
      job: { ...job, skills: jobSkills },
      eligibility,
      riskIndicators,
    });
  } catch (error) {
    return next(error);
  }
}

export async function listSavedJobs(req, res, next) {
  try {
    const rows = await query(
      `SELECT sj.id AS saved_id, sj.notes AS saved_notes, sj.created_at AS saved_at, j.*
       FROM saved_jobs sj
       JOIN jobs j ON j.id = sj.job_id
       WHERE sj.user_id = ?
       ORDER BY sj.created_at DESC`,
      [req.user.id]
    );
    const enriched = await attachSkillsToJobs(rows);
    return sendSuccess(res, { savedJobs: enriched });
  } catch (error) {
    return next(error);
  }
}

export async function saveJob(req, res, next) {
  try {
    const { job_id, notes } = req.validatedBody;
    const jobRows = await query(
      'SELECT id FROM jobs WHERE id = ? AND (user_id = ? OR user_id IS NULL) LIMIT 1',
      [job_id, req.user.id]
    );
    if (!jobRows.length) {
      return sendError(res, 'Job record not found.', 404);
    }

    await query(
      'INSERT INTO saved_jobs (user_id, job_id, notes) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE notes = VALUES(notes)',
      [req.user.id, job_id, notes || null]
    );

    return sendCreated(res, { job_id }, 'Job saved.');
  } catch (error) {
    return next(error);
  }
}

export async function unsaveJob(req, res, next) {
  try {
    const idOrJobId = Number(req.params.id);
    const result = await query(
      'DELETE FROM saved_jobs WHERE user_id = ? AND (id = ? OR job_id = ?)',
      [req.user.id, idOrJobId, idOrJobId]
    );
    if (result.affectedRows === 0) {
      return sendError(res, 'Saved job record not found.', 404);
    }
    return sendSuccess(res, {}, 'Removed from saved jobs.');
  } catch (error) {
    return next(error);
  }
}
