import { query } from '../config/db.js';
import { sendCreated, sendError, sendSuccess } from '../utils/response.js';

export async function listReminders(req, res, next) {
  try {
    const reminders = await query(
      `SELECT r.*, a.company_name, a.position_title
       FROM reminders r
       LEFT JOIN applications a ON a.id = r.application_id AND a.user_id = r.user_id
       WHERE r.user_id = ?
       ORDER BY r.is_completed ASC, r.reminder_date ASC, r.reminder_time ASC`,
      [req.user.id]
    );
    return sendSuccess(res, { reminders });
  } catch (error) {
    return next(error);
  }
}

export async function createReminder(req, res, next) {
  try {
    const data = req.validatedBody;

    if (data.application_id) {
      const appRows = await query(
        'SELECT id FROM applications WHERE id = ? AND user_id = ? LIMIT 1',
        [data.application_id, req.user.id]
      );
      if (!appRows.length) {
        return sendError(res, 'Related application not found.', 404);
      }
    }

    const result = await query(
      `INSERT INTO reminders (
        user_id, application_id, job_id, title, description,
        reminder_type, reminder_date, reminder_time, priority
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        data.application_id || null,
        data.job_id || null,
        data.title.trim(),
        data.description || null,
        data.reminder_type || 'Application follow-up',
        data.reminder_date,
        data.reminder_time || null,
        data.priority || 'Medium',
      ]
    );

    await query(
      'INSERT INTO notifications (user_id, title, message, type, related_entity_type, related_entity_id) VALUES (?, ?, ?, ?, ?, ?)',
      [
        req.user.id,
        'Reminder Scheduled',
        `${data.title.trim()} (${data.reminder_date})`,
        'reminder',
        'reminder',
        result.insertId,
      ]
    );

    const rows = await query('SELECT * FROM reminders WHERE id = ?', [result.insertId]);
    return sendCreated(res, { reminder: rows[0] }, 'Reminder created.');
  } catch (error) {
    return next(error);
  }
}

export async function updateReminder(req, res, next) {
  try {
    const id = Number(req.params.id);
    const data = req.validatedBody;

    const existing = await query(
      'SELECT * FROM reminders WHERE id = ? AND user_id = ? LIMIT 1',
      [id, req.user.id]
    );
    if (!existing.length) {
      return sendError(res, 'Reminder not found.', 404);
    }
    const prev = existing[0];

    const isCompleted =
      data.is_completed === undefined ? prev.is_completed : data.is_completed ? 1 : 0;
    const completedAt = isCompleted && !prev.is_completed ? new Date() : isCompleted ? prev.completed_at : null;

    await query(
      `UPDATE reminders SET
        title = ?, description = ?, reminder_type = ?, reminder_date = ?,
        reminder_time = ?, priority = ?, is_completed = ?, completed_at = ?
       WHERE id = ? AND user_id = ?`,
      [
        data.title ? data.title.trim() : prev.title,
        data.description === undefined ? prev.description : data.description || null,
        data.reminder_type || prev.reminder_type,
        data.reminder_date || prev.reminder_date,
        data.reminder_time === undefined ? prev.reminder_time : data.reminder_time || null,
        data.priority || prev.priority,
        isCompleted,
        completedAt,
        id,
        req.user.id,
      ]
    );

    const rows = await query('SELECT * FROM reminders WHERE id = ?', [id]);
    return sendSuccess(res, { reminder: rows[0] }, 'Reminder updated.');
  } catch (error) {
    return next(error);
  }
}

export async function deleteReminder(req, res, next) {
  try {
    const id = Number(req.params.id);
    const result = await query('DELETE FROM reminders WHERE id = ? AND user_id = ?', [
      id,
      req.user.id,
    ]);
    if (result.affectedRows === 0) {
      return sendError(res, 'Reminder not found.', 404);
    }
    return sendSuccess(res, {}, 'Reminder deleted.');
  } catch (error) {
    return next(error);
  }
}
