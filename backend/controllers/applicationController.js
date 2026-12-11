import { query, withTransaction } from '../config/db.js';
import { sendCreated, sendError, sendSuccess } from '../utils/response.js';

export async function listApplications(req, res, next) {
  try {
    const { status, search } = req.query;
    let sql = `
      SELECT a.*, r.title AS resume_title, r.original_filename AS resume_filename
      FROM applications a
      LEFT JOIN resumes r ON r.id = a.resume_id AND r.user_id = a.user_id
      WHERE a.user_id = ?
    `;
    const params = [req.user.id];

    if (status) {
      sql += ' AND a.status = ?';
      params.push(String(status));
    }
    if (search) {
      sql += ' AND (a.company_name LIKE ? OR a.position_title LIKE ? OR a.notes LIKE ?)';
      const q = `%${String(search).trim()}%`;
      params.push(q, q, q);
    }

    sql += ' ORDER BY a.updated_at DESC';
    const applications = await query(sql, params);
    return sendSuccess(res, { applications });
  } catch (error) {
    return next(error);
  }
}

export async function getApplicationById(req, res, next) {
  try {
    const id = Number(req.params.id);
    const rows = await query(
      `SELECT a.*, r.title AS resume_title, r.original_filename AS resume_filename
       FROM applications a
       LEFT JOIN resumes r ON r.id = a.resume_id AND r.user_id = a.user_id
       WHERE a.id = ? AND a.user_id = ?
       LIMIT 1`,
      [id, req.user.id]
    );

    if (!rows.length) {
      return sendError(res, 'Application not found.', 404);
    }

    const [events, rejectionRows] = await Promise.all([
      query(
        'SELECT * FROM application_events WHERE application_id = ? AND user_id = ? ORDER BY created_at DESC',
        [id, req.user.id]
      ),
      query(
        'SELECT * FROM rejection_reasons WHERE application_id = ? AND user_id = ? LIMIT 1',
        [id, req.user.id]
      ),
    ]);

    return sendSuccess(res, {
      application: rows[0],
      events,
      rejectionDetail: rejectionRows[0] || null,
    });
  } catch (error) {
    return next(error);
  }
}

export async function createApplication(req, res, next) {
  try {
    const data = req.validatedBody;

    // Verify ownership of linked resume or job if supplied
    if (data.resume_id) {
      const resumeRows = await query(
        'SELECT id FROM resumes WHERE id = ? AND user_id = ? LIMIT 1',
        [data.resume_id, req.user.id]
      );
      if (!resumeRows.length) {
        return sendError(res, 'Selected resume was not found.', 404);
      }
    }

    if (data.job_id) {
      const jobRows = await query(
        'SELECT id FROM jobs WHERE id = ? AND (user_id = ? OR user_id IS NULL) LIMIT 1',
        [data.job_id, req.user.id]
      );
      if (!jobRows.length) {
        return sendError(res, 'Selected job was not found.', 404);
      }
    }

    const created = await withTransaction(async (conn) => {
      const [appRes] = await conn.execute(
        `INSERT INTO applications (
          user_id, job_id, resume_id, company_name, position_title, application_date,
          status, job_source, recruiter_contact, expected_salary, follow_up_date, notes, rejection_reason
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          req.user.id,
          data.job_id || null,
          data.resume_id || null,
          data.company_name.trim(),
          data.position_title.trim(),
          data.application_date,
          data.status || 'Interested',
          data.job_source || null,
          data.recruiter_contact || null,
          data.expected_salary || null,
          data.follow_up_date || null,
          data.notes || null,
          data.rejection_reason || null,
        ]
      );
      const appId = appRes.insertId;

      await conn.execute(
        'INSERT INTO application_events (application_id, user_id, from_status, to_status, note) VALUES (?, ?, ?, ?, ?)',
        [appId, req.user.id, null, data.status || 'Interested', 'Application record created.']
      );

      if (data.status === 'Rejected' && (data.rejection_category || data.rejection_reason)) {
        await conn.execute(
          'INSERT INTO rejection_reasons (application_id, user_id, category, details) VALUES (?, ?, ?, ?)',
          [
            appId,
            req.user.id,
            data.rejection_category || 'Other',
            data.rejection_reason || null,
          ]
        );
      }

      if (data.follow_up_date) {
        await conn.execute(
          `INSERT INTO reminders (
            user_id, application_id, job_id, title, description, reminder_type, reminder_date, priority
          ) VALUES (?, ?, ?, ?, ?, 'Application follow-up', ?, 'Medium')`,
          [
            req.user.id,
            appId,
            data.job_id || null,
            `Follow up: ${data.position_title.trim()} at ${data.company_name.trim()}`,
            `Scheduled follow-up for your ${data.status || 'Interested'} application.`,
            data.follow_up_date,
          ]
        );
      }

      const [rows] = await conn.execute('SELECT * FROM applications WHERE id = ?', [appId]);
      return rows[0];
    });

    return sendCreated(res, { application: created }, 'Application tracked successfully.');
  } catch (error) {
    return next(error);
  }
}

export async function updateApplication(req, res, next) {
  try {
    const id = Number(req.params.id);
    const data = req.validatedBody;

    const existingRows = await query(
      'SELECT * FROM applications WHERE id = ? AND user_id = ? LIMIT 1',
      [id, req.user.id]
    );
    if (!existingRows.length) {
      return sendError(res, 'Application not found.', 404);
    }
    const previous = existingRows[0];

    if (data.resume_id) {
      const resumeRows = await query(
        'SELECT id FROM resumes WHERE id = ? AND user_id = ? LIMIT 1',
        [data.resume_id, req.user.id]
      );
      if (!resumeRows.length) {
        return sendError(res, 'Selected resume was not found.', 404);
      }
    }

    const updated = await withTransaction(async (conn) => {
      const nextStatus = data.status || previous.status;

      await conn.execute(
        `UPDATE applications SET
          resume_id = ?, company_name = ?, position_title = ?, application_date = ?,
          status = ?, job_source = ?, recruiter_contact = ?, expected_salary = ?,
          follow_up_date = ?, notes = ?, rejection_reason = ?
         WHERE id = ? AND user_id = ?`,
        [
          data.resume_id === undefined ? previous.resume_id : data.resume_id || null,
          data.company_name ? data.company_name.trim() : previous.company_name,
          data.position_title ? data.position_title.trim() : previous.position_title,
          data.application_date || previous.application_date,
          nextStatus,
          data.job_source === undefined ? previous.job_source : data.job_source || null,
          data.recruiter_contact === undefined ? previous.recruiter_contact : data.recruiter_contact || null,
          data.expected_salary === undefined ? previous.expected_salary : data.expected_salary || null,
          data.follow_up_date === undefined ? previous.follow_up_date : data.follow_up_date || null,
          data.notes === undefined ? previous.notes : data.notes || null,
          data.rejection_reason === undefined ? previous.rejection_reason : data.rejection_reason || null,
          id,
          req.user.id,
        ]
      );

      if (nextStatus !== previous.status || data.status_note) {
        await conn.execute(
          'INSERT INTO application_events (application_id, user_id, from_status, to_status, note) VALUES (?, ?, ?, ?, ?)',
          [
            id,
            req.user.id,
            previous.status,
            nextStatus,
            data.status_note || `Status updated from ${previous.status} to ${nextStatus}.`,
          ]
        );
      }

      if (nextStatus === 'Rejected' && (data.rejection_category || data.rejection_reason)) {
        await conn.execute(
          `INSERT INTO rejection_reasons (application_id, user_id, category, details)
           VALUES (?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE category = VALUES(category), details = VALUES(details)`,
          [
            id,
            req.user.id,
            data.rejection_category || 'Other',
            data.rejection_reason || null,
          ]
        );
      }

      const [rows] = await conn.execute('SELECT * FROM applications WHERE id = ?', [id]);
      return rows[0];
    });

    return sendSuccess(res, { application: updated }, 'Application updated.');
  } catch (error) {
    return next(error);
  }
}

export async function deleteApplication(req, res, next) {
  try {
    const id = Number(req.params.id);
    const result = await query(
      'DELETE FROM applications WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );
    if (result.affectedRows === 0) {
      return sendError(res, 'Application not found.', 404);
    }
    return sendSuccess(res, {}, 'Application deleted.');
  } catch (error) {
    return next(error);
  }
}
