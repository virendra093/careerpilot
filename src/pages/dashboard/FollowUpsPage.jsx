import { CheckCircle2, Circle, Plus, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ConfirmDialog, EmptyState, LoadingRows } from '../../components/common/UI.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import api from '../../services/api.js';

const REMINDER_TYPES = [
  'Application follow-up',
  'Recruiter contact',
  'Assessment deadline',
  'Interview preparation',
  'Resume improvement',
  'Skill learning',
  'Job application deadline',
];

export default function FollowUpsPage() {
  const { showToast } = useAuth();
  const [loading, setLoading] = useState(true);
  const [reminders, setReminders] = useState([]);
  const [applications, setApplications] = useState([]);
  const [bucket, setBucket] = useState('all');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [reminderType, setReminderType] = useState(REMINDER_TYPES[0]);
  const [applicationId, setApplicationId] = useState('');
  const [reminderDate, setReminderDate] = useState(new Date().toISOString().slice(0, 10));
  const [reminderTime, setReminderTime] = useState('10:00');
  const [priority, setPriority] = useState('Medium');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [remRes, appRes] = await Promise.all([
        api.get('/reminders'),
        api.get('/applications'),
      ]);
      setReminders(remRes.data.data.reminders || []);
      setApplications(appRes.data.data.applications || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const todayIso = new Date().toISOString().slice(0, 10);

  const filteredReminders = useMemo(() => {
    return reminders.filter((r) => {
      const d = String(r.reminder_date).slice(0, 10);
      if (bucket === 'today') return !r.is_completed && d === todayIso;
      if (bucket === 'upcoming') return !r.is_completed && d > todayIso;
      if (bucket === 'overdue') return !r.is_completed && d < todayIso;
      if (bucket === 'completed') return Boolean(r.is_completed);
      return true;
    });
  }, [reminders, bucket, todayIso]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      await api.post('/reminders', {
        title: title.trim(),
        description: description.trim() || null,
        reminder_type: reminderType,
        application_id: applicationId ? Number(applicationId) : null,
        reminder_date: reminderDate,
        reminder_time: reminderTime || null,
        priority,
      });
      showToast('Reminder created.');
      setTitle('');
      setDescription('');
      await loadData();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleComplete = async (rem) => {
    try {
      await api.put(`/reminders/${rem.id}`, { is_completed: !rem.is_completed });
      showToast(rem.is_completed ? 'Marked as open.' : 'Reminder completed.');
      await loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/reminders/${deleteTarget.id}`);
      showToast('Reminder deleted.');
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#17243A]">Follow-Ups &amp; Reminders</h1>
        <p className="mt-1 text-sm text-[#17243A]/70">
          Track recruiter outreach, assessment deadlines, and skill learning milestones inside your
          dashboard notifications.
        </p>
      </div>

      {/* Create Reminder */}
      <form
        onSubmit={handleCreate}
        className="rounded-xl border border-[#E8E8E5] bg-white p-6 space-y-4"
      >
        <h2 className="font-display text-base font-semibold text-[#17243A]">Schedule Reminder</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#17243A]">Reminder Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Follow up with recruiter regarding Backend Engineer assessment"
              className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#17243A]">Reminder Type</label>
            <select
              value={reminderType}
              onChange={(e) => setReminderType(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
            >
              {REMINDER_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#17243A]">
              Related Application (Optional)
            </label>
            <select
              value={applicationId}
              onChange={(e) => setApplicationId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
            >
              <option value="">None</option>
              {applications.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.position_title} — {a.company_name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#17243A]">Date *</label>
            <input
              type="date"
              required
              value={reminderDate}
              onChange={(e) => setReminderDate(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 font-mono text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#17243A]">Time</label>
              <input
                type="time"
                value={reminderTime}
                onChange={(e) => setReminderTime(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#17243A]">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <label className="block text-xs font-medium text-[#17243A]">Description</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Notes or next step..."
              className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
            />
          </div>
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#17243A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#233554]"
          >
            <Plus className="h-4 w-4" />
            {saving ? 'Adding...' : 'Add Reminder'}
          </button>
        </div>
      </form>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[#E8E8E5] bg-white p-1 w-fit">
        {[
          { id: 'all', label: 'All' },
          { id: 'today', label: "Today's" },
          { id: 'upcoming', label: 'Upcoming' },
          { id: 'overdue', label: 'Overdue' },
          { id: 'completed', label: 'Completed' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setBucket(tab.id)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              bucket === tab.id
                ? 'bg-[#17243A] text-white'
                : 'text-[#17243A]/70 hover:text-[#17243A]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingRows count={4} />
      ) : filteredReminders.length === 0 ? (
        <EmptyState
          title="No reminders in this view"
          description="Schedule a follow-up or deadline above to keep your job search on track."
        />
      ) : (
        <div className="divide-y divide-[#E8E8E5] rounded-xl border border-[#E8E8E5] bg-white">
          {filteredReminders.map((rem) => {
            const d = String(rem.reminder_date).slice(0, 10);
            const isOverdue = !rem.is_completed && d < todayIso;
            return (
              <div key={rem.id} className="flex items-start justify-between gap-4 p-4">
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => toggleComplete(rem)}
                    aria-label="Toggle reminder completion"
                    className="mt-0.5 text-[#17243A]"
                  >
                    {rem.is_completed ? (
                      <CheckCircle2 className="h-5 w-5 text-[#3F8F72]" />
                    ) : (
                      <Circle className="h-5 w-5 text-[#17243A]/40" />
                    )}
                  </button>
                  <div>
                    <p
                      className={`text-sm font-semibold ${
                        rem.is_completed ? 'line-through text-[#17243A]/50' : 'text-[#17243A]'
                      }`}
                    >
                      {rem.title}
                    </p>
                    <p className="mt-0.5 text-xs text-[#17243A]/65">
                      {rem.reminder_type} · {rem.priority} Priority
                      {rem.company_name ? ` · ${rem.company_name}` : ''}
                      {isOverdue ? ' · Overdue' : ''}
                    </p>
                    {rem.description && (
                      <p className="mt-1 text-xs text-[#17243A]/75">{rem.description}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      isOverdue ? 'font-semibold text-[#C65C5C]' : 'text-[#17243A]/70'
                    }`}
                  >
                    {d} {rem.reminder_time ? String(rem.reminder_time).slice(0, 5) : ''}
                  </span>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(rem)}
                    aria-label="Delete reminder"
                    className="rounded p-1.5 text-[#C65C5C] hover:bg-[#C65C5C]/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Reminder"
        description={`Delete reminder "${deleteTarget?.title}"?`}
        confirmLabel="Delete"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
