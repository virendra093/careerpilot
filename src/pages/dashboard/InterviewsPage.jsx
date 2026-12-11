import { Plus, Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { ConfirmDialog, EmptyState, LoadingRows } from '../../components/common/UI.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import api from '../../services/api.js';

const ROUNDS = [
  'Aptitude',
  'Coding Assessment',
  'Technical Round',
  'Managerial Round',
  'HR Round',
  'Final Discussion',
];

const OUTCOMES = ['Scheduled', 'Completed', 'Passed', 'Rejected', 'Rescheduled', 'Cancelled'];

export default function InterviewsPage() {
  const { showToast } = useAuth();
  const [loading, setLoading] = useState(true);
  const [interviews, setInterviews] = useState([]);
  const [applications, setApplications] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [form, setForm] = useState({
    application_id: '',
    company_name: '',
    position_title: '',
    interview_round: 'Technical Round',
    interview_date: new Date().toISOString().slice(0, 10),
    interview_time: '11:00',
    interview_mode: 'Online',
    meeting_link_or_location: '',
    interviewer_details: '',
    preparation_notes: '',
    outcome: 'Scheduled',
    feedback: '',
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [intRes, appRes] = await Promise.all([
        api.get('/interviews'),
        api.get('/applications'),
      ]);
      setInterviews(intRes.data.data.interviews || []);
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

  const openNew = () => {
    setEditing(null);
    setForm({
      application_id: '',
      company_name: '',
      position_title: '',
      interview_round: 'Technical Round',
      interview_date: new Date().toISOString().slice(0, 10),
      interview_time: '11:00',
      interview_mode: 'Online',
      meeting_link_or_location: '',
      interviewer_details: '',
      preparation_notes: '',
      outcome: 'Scheduled',
      feedback: '',
    });
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      application_id: item.application_id ? String(item.application_id) : '',
      company_name: item.company_name || '',
      position_title: item.position_title || '',
      interview_round: item.interview_round || 'Technical Round',
      interview_date: String(item.interview_date || '').slice(0, 10),
      interview_time: item.interview_time ? String(item.interview_time).slice(0, 5) : '',
      interview_mode: item.interview_mode || 'Online',
      meeting_link_or_location: item.meeting_link_or_location || '',
      interviewer_details: item.interviewer_details || '',
      preparation_notes: item.preparation_notes || '',
      outcome: item.outcome || 'Scheduled',
      feedback: item.feedback || '',
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    try {
      const payload = {
        ...form,
        application_id: form.application_id ? Number(form.application_id) : null,
      };
      if (editing) {
        await api.put(`/interviews/${editing.id}`, payload);
        showToast('Interview updated.');
      } else {
        await api.post('/interviews', payload);
        showToast('Interview scheduled.');
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/interviews/${deleteTarget.id}`);
      showToast('Interview deleted.');
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#17243A]">Interviews</h1>
          <p className="mt-1 text-sm text-[#17243A]/70">
            Schedule assessment and interview rounds, record preparation notes, and log outcomes.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#17243A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#233554] whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" /> Schedule Interview
        </button>
      </div>

      {loading ? (
        <LoadingRows count={4} />
      ) : interviews.length === 0 ? (
        <EmptyState
          title="No interviews scheduled"
          description="Record your upcoming coding assessments, technical rounds, or HR discussions here."
          actionLabel="Schedule Interview"
          onAction={openNew}
        />
      ) : (
        <div className="space-y-4">
          {interviews.map((item) => (
            <div key={item.id} className="rounded-xl border border-[#E8E8E5] bg-white p-5">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div>
                  <h2 className="font-display text-base font-semibold text-[#17243A]">
                    {item.interview_round} — {item.position_title}
                  </h2>
                  <p className="mt-1 text-xs text-[#17243A]/70">
                    {item.company_name} · {item.interview_mode} · Outcome:{' '}
                    <strong className="text-[#17243A]">{item.outcome}</strong>
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono text-xs text-[#17243A]/75 tabular-nums">
                    {String(item.interview_date).slice(0, 10)}{' '}
                    {item.interview_time ? String(item.interview_time).slice(0, 5) : ''}
                  </span>
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="rounded-lg border border-[#E8E8E5] px-3 py-1 text-xs font-medium text-[#17243A] hover:bg-[#F8F7F4]"
                  >
                    Edit / Feedback
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    aria-label="Delete interview"
                    className="rounded p-1.5 text-[#C65C5C] hover:bg-[#C65C5C]/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {(item.meeting_link_or_location || item.preparation_notes || item.feedback) && (
                <div className="mt-3 space-y-1 border-t border-[#E8E8E5] pt-3 text-xs text-[#17243A]/80">
                  {item.meeting_link_or_location && (
                    <p>
                      <strong className="text-[#17243A]">Location / Link:</strong>{' '}
                      {item.meeting_link_or_location}
                    </p>
                  )}
                  {item.preparation_notes && (
                    <p>
                      <strong className="text-[#17243A]">Prep Notes:</strong>{' '}
                      {item.preparation_notes}
                    </p>
                  )}
                  {item.feedback && (
                    <p>
                      <strong className="text-[#17243A]">Post-Interview Feedback:</strong>{' '}
                      {item.feedback}
                    </p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#17243A]/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[#E8E8E5] bg-white p-6">
            <div className="flex items-center justify-between border-b border-[#E8E8E5] pb-3">
              <h2 className="font-display text-lg font-bold text-[#17243A]">
                {editing ? 'Update Interview' : 'Schedule Interview'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#17243A]">
                  Link to Application (Optional)
                </label>
                <select
                  value={form.application_id}
                  onChange={(e) => {
                    const appId = e.target.value;
                    const found = applications.find((a) => String(a.id) === appId);
                    setForm((f) => ({
                      ...f,
                      application_id: appId,
                      company_name: found ? found.company_name : f.company_name,
                      position_title: found ? found.position_title : f.position_title,
                    }));
                  }}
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
                <label className="block text-xs font-medium text-[#17243A]">Company *</label>
                <input
                  type="text"
                  value={form.company_name}
                  onChange={(e) => setForm((f) => ({ ...f, company_name: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#17243A]">Position *</label>
                <input
                  type="text"
                  value={form.position_title}
                  onChange={(e) => setForm((f) => ({ ...f, position_title: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#17243A]">Round</label>
                <select
                  value={form.interview_round}
                  onChange={(e) => setForm((f) => ({ ...f, interview_round: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                >
                  {ROUNDS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#17243A]">Outcome</label>
                <select
                  value={form.outcome}
                  onChange={(e) => setForm((f) => ({ ...f, outcome: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                >
                  {OUTCOMES.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#17243A]">Date *</label>
                <input
                  type="date"
                  value={form.interview_date}
                  onChange={(e) => setForm((f) => ({ ...f, interview_date: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 font-mono text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#17243A]">Time</label>
                <input
                  type="time"
                  value={form.interview_time}
                  onChange={(e) => setForm((f) => ({ ...f, interview_time: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 font-mono text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#17243A]">Mode</label>
                <select
                  value={form.interview_mode}
                  onChange={(e) => setForm((f) => ({ ...f, interview_mode: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                >
                  <option value="Online">Online</option>
                  <option value="In-Person">In-Person</option>
                  <option value="Phone">Phone</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#17243A]">
                  Meeting Link / Location
                </label>
                <input
                  type="text"
                  value={form.meeting_link_or_location}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, meeting_link_or_location: e.target.value }))
                  }
                  className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#17243A]">
                  Recruiter / Interviewer Details
                </label>
                <input
                  type="text"
                  value={form.interviewer_details}
                  onChange={(e) => setForm((f) => ({ ...f, interviewer_details: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#17243A]">
                  Preparation Notes
                </label>
                <textarea
                  rows={2}
                  value={form.preparation_notes}
                  onChange={(e) => setForm((f) => ({ ...f, preparation_notes: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#17243A]">
                  Post-Interview Feedback
                </label>
                <textarea
                  rows={2}
                  value={form.feedback}
                  onChange={(e) => setForm((f) => ({ ...f, feedback: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3 border-t border-[#E8E8E5] pt-4">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg border border-[#E8E8E5] px-4 py-2 text-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!form.company_name.trim() || !form.position_title.trim()}
                onClick={handleSave}
                className="rounded-lg bg-[#17243A] px-5 py-2 text-sm font-semibold text-white hover:bg-[#233554] disabled:opacity-60"
              >
                Save Interview
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Interview"
        description={`Remove ${deleteTarget?.interview_round} with ${deleteTarget?.company_name}?`}
        confirmLabel="Delete"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
