import { CheckCheck } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { EmptyState, LoadingRows } from '../../components/common/UI.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import api from '../../services/api.js';

export default function NotificationsPage() {
  const { showToast } = useAuth();
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data.data.notifications || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const markRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      await loadNotifications();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const markAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      showToast('All notifications marked as read.');
      await loadNotifications();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#17243A]">Notifications</h1>
          <p className="mt-1 text-sm text-[#17243A]/70">
            In-dashboard activity updates for reminders, interviews, and account actions.
          </p>
        </div>
        {notifications.some((n) => !n.is_read) && (
          <button
            type="button"
            onClick={markAllRead}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8E8E5] bg-white px-4 py-2 text-xs font-semibold text-[#17243A] hover:bg-[#F8F7F4] whitespace-nowrap shrink-0"
          >
            <CheckCheck className="h-4 w-4" /> Mark All Read
          </button>
        )}
      </div>

      {loading ? (
        <LoadingRows count={4} />
      ) : notifications.length === 0 ? (
        <EmptyState
          title="No notifications yet"
          description="Notifications appear here when you schedule reminders, interviews, or register."
        />
      ) : (
        <div className="divide-y divide-[#E8E8E5] rounded-xl border border-[#E8E8E5] bg-white">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`flex items-start justify-between gap-4 p-4 ${
                n.is_read ? 'opacity-70' : ''
              }`}
            >
              <div>
                <p className="text-sm font-semibold text-[#17243A]">
                  {n.title}{' '}
                  {!n.is_read && (
                    <span className="ml-2 text-xs font-medium text-[#E58B52]">· Unread</span>
                  )}
                </p>
                <p className="mt-1 text-xs text-[#17243A]/75">{n.message}</p>
                <p className="mt-1 font-mono text-[11px] text-[#17243A]/50 tabular-nums">
                  {String(n.created_at).slice(0, 16).replace('T', ' ')}
                </p>
              </div>
              {!n.is_read && (
                <button
                  type="button"
                  onClick={() => markRead(n.id)}
                  className="rounded-lg border border-[#E8E8E5] px-3 py-1 text-xs font-medium text-[#17243A] hover:bg-[#F8F7F4] whitespace-nowrap shrink-0"
                >
                  Mark Read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
