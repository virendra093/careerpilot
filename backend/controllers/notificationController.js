import { query } from '../config/db.js';
import { sendCreated, sendError, sendSuccess } from '../utils/response.js';

export async function listNotifications(req, res, next) {
  try {
    const notifications = await query(
      'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 60',
      [req.user.id]
    );
    const unreadCount = notifications.filter((n) => !n.is_read).length;
    return sendSuccess(res, { notifications, unreadCount });
  } catch (error) {
    return next(error);
  }
}

export async function markNotificationRead(req, res, next) {
  try {
    const id = Number(req.params.id);
    const result = await query(
      'UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );
    if (result.affectedRows === 0) {
      return sendError(res, 'Notification not found.', 404);
    }
    return sendSuccess(res, {}, 'Notification marked as read.');
  } catch (error) {
    return next(error);
  }
}

export async function markAllNotificationsRead(req, res, next) {
  try {
    await query('UPDATE notifications SET is_read = 1 WHERE user_id = ? AND is_read = 0', [
      req.user.id,
    ]);
    return sendSuccess(res, {}, 'All notifications marked as read.');
  } catch (error) {
    return next(error);
  }
}

export async function submitContactMessage(req, res, next) {
  try {
    const { name, email, subject, message } = req.validatedBody;
    await query(
      'INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)',
      [name.trim(), email.trim().toLowerCase(), subject.trim(), message.trim()]
    );
    return sendCreated(res, {}, 'Message recorded. Thank you for reaching out.');
  } catch (error) {
    return next(error);
  }
}
