import { query } from '../config/db.js';
import { sendCreated, sendError, sendSuccess } from '../utils/response.js';

export async function listInterviews(req, res, next) {
  try {
    const interviews = await query(
      `SELECT i.*, a.status AS application_status
       FROM interview_details i
       LEFT JOIN applications a ON a.id = i.application_id AND a.user_id = i.user_id
       WHERE i.user_id = ?
       ORDER BY i.interview_date ASC, i.interview_time ASC`,
      [req.user.id]
    );
    return sendSuccess(res, { interviews });
  } catch (error) {
    return next(error);
  }
}

export async function createInterview(req, res, next) {
  try {
    const data = req.validatedBody;

    if (data.application_id) {
      const appRows = await query(
        'SELECT id FROM applications WHERE id = ? AND user_id = ? LIMIT 1',
        [data.application_id, req.user.id]
      );
      if (!appRows.length) {
        return sendError(res, 'Linked application not found.', 404);
      }
    }

    const result = await query(
      `INSERT INTO interview_details (
        user_id, application_id, company_name, position_title, interview_round,
        interview_date, interview_time, interview_mode, meeting_link_or_location,
        interviewer_details, preparation_notes, outcome, feedback
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        data.application_id || null,
        data.company_name.trim(),
        data.position_title.trim(),
        data.interview_round || 'Technical Round',
        data.interview_date,
        data.interview_time || null,
        data.interview_mode || 'Online',
        data.meeting_link_or_location || null,
        data.interviewer_details || null,
        data.preparation_notes || null,
        data.outcome || 'Scheduled',
        data.feedback || null,
      ]
    );

    await query(
      'INSERT INTO notifications (user_id, title, message, type, related_entity_type, related_entity_id) VALUES (?, ?, ?, ?, ?, ?)',
      [
        req.user.id,
        'Interview Scheduled',
        `${data.interview_round || 'Interview'} with ${data.company_name.trim()} on ${data.interview_date}`,
        'interview',
        'interview',
        result.insertId,
      ]
    );

    const rows = await query('SELECT * FROM interview_details WHERE id = ?', [result.insertId]);
    return sendCreated(res, { interview: rows[0] }, 'Interview scheduled.');
  } catch (error) {
    return next(error);
  }
}

export async function updateInterview(req, res, next) {
  try {
    const id = Number(req.params.id);
    const data = req.validatedBody;

    const existing = await query(
      'SELECT * FROM interview_details WHERE id = ? AND user_id = ? LIMIT 1',
      [id, req.user.id]
    );
    if (!existing.length) {
      return sendError(res, 'Interview record not found.', 404);
    }
    const prev = existing[0];

    await query(
      `UPDATE interview_details SET
        company_name = ?, position_title = ?, interview_round = ?, interview_date = ?,
        interview_time = ?, interview_mode = ?, meeting_link_or_location = ?,
        interviewer_details = ?, preparation_notes = ?, outcome = ?, feedback = ?
       WHERE id = ? AND user_id = ?`,
      [
        data.company_name ? data.company_name.trim() : prev.company_name,
        data.position_title ? data.position_title.trim() : prev.position_title,
        data.interview_round || prev.interview_round,
        data.interview_date || prev.interview_date,
        data.interview_time === undefined ? prev.interview_time : data.interview_time || null,
        data.interview_mode || prev.interview_mode,
        data.meeting_link_or_location === undefined
          ? prev.meeting_link_or_location
          : data.meeting_link_or_location || null,
        data.interviewer_details === undefined ? prev.interviewer_details : data.interviewer_details || null,
        data.preparation_notes === undefined ? prev.preparation_notes : data.preparation_notes || null,
        data.outcome || prev.outcome,
        data.feedback === undefined ? prev.feedback : data.feedback || null,
        id,
        req.user.id,
      ]
    );

    const rows = await query('SELECT * FROM interview_details WHERE id = ?', [id]);
    return sendSuccess(res, { interview: rows[0] }, 'Interview updated.');
  } catch (error) {
    return next(error);
  }
}

export async function deleteInterview(req, res, next) {
  try {
    const id = Number(req.params.id);
    const result = await query(
      'DELETE FROM interview_details WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );
    if (result.affectedRows === 0) {
      return sendError(res, 'Interview record not found.', 404);
    }
    return sendSuccess(res, {}, 'Interview record deleted.');
  } catch (error) {
    return next(error);
  }
}
