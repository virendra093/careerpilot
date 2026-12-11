import { History, Plus, Search, Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { ConfirmDialog, EmptyState, LoadingRows } from '../../components/common/UI.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import api from '../../services/api.js';

const STATUSES = [
  'Interested',
  'Shortlisted',
  'Ready to Apply',
  'Applied',
  'Assessment',
  'Technical Interview',
  'HR Interview',
  'Offer',
  'Rejected',
  'Withdrawn',
];

const REJECTION_CATEGORIES = [
  'Skills Gap',
  'Experience Requirement',
  'Assessment Score',
  'Technical Interview',
  'HR / Culture Fit',
  'Position Closed / Freeze',
  'No Response',
  'Other',
];

export default function ApplicationsPage() {
  const { showToast } = useAuth();
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('table'); // 'table' | 'kanban'
  const [applications, setApplications] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Modal for create / edit
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingApp, setEditingApp] = useState(null);
  const [formState, setFormState] = useState({
    company_name: '',
    position_title: '',
    application_date: new Date().toISOString().slice(0, 10),
    status: 'Interested',
    resume_id: '',
    job_source: 'manual',
    recruiter_contact: '',
    expected_salary: '',
    follow_up_date: '',
    notes: '',
    rejection_category: 'Other',
    rejection_reason: '',
  });
  const [saving, setSaving] = useState(false);

  // History Drawer
  const [historyDrawer, setHistoryDrawer] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [draggedId, setDraggedId] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [appsRes, resRes] = await Promise.all([
        api.get('/applications', {
          params: {
            ...(search ? { search } : {}),
            ...(statusFilter ? { status: statusFilter } : {}),
          },
        }),
        api.get('/resumes'),
      ]);
      setApplications(appsRes.data.data.applications || []);
      setResumes(resRes.data.data.resumes || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreateModal = () => {
    const defaultResume = resumes.find((r) => r.is_default);
    setEditingApp(null);
    setFormState({
      company_name: '',
      position_title: '',
      application_date: new Date().toISOString().slice(0, 10),
      status: 'Interested',
      resume_id: defaultResume ? String(defaultResume.id) : '',
      job_source: 'manual',
      recruiter_contact: '',
      expected_salary: '',
      follow_up_date: '',
      notes: '',
      rejection_category: 'Other',
      rejection_reason: '',
    });
    setFormModalOpen(true);
  };

  const openEditModal = (app) => {
    setEditingApp(app);
    setFormState({
      company_name: app.company_name || '',
      position_title: app.position_title || '',
      application_date: String(app.application_date || '').slice(0, 10),
      status: app.status || 'Interested',
      resume_id: app.resume_id ? String(app.resume_id) : '',
      job_source: app.job_source || '',
      recruiter_contact: app.recruiter_contact || '',
      expected_salary: app.expected_salary || '',
      follow_up_date: app.follow_up_date ? String(app.follow_up_date).slice(0, 10) : '',
      notes: app.notes || '',
      rejection_category: 'Other',
      rejection_reason: app.rejection_reason || '',
    });
    setFormModalOpen(true);
  };

  const handleSaveApplication = async () => {
    setSaving(true);
    try {
      const payload = {
        ...formState,
        resume_id: formState.resume_id ? Number(formState.resume_id) : null,
        follow_up_date: formState.follow_up_date || null,
      };
      if (editingApp) {
        await api.put(`/applications/${editingApp.id}`, payload);
        showToast('Application updated.');
      } else {
        await api.post('/applications', payload);
        showToast('Application added.');
      }
      setFormModalOpen(false);
      await loadData();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (appId, newStatus) => {
    try {
      await api.put(`/applications/${appId}`, { status: newStatus });
      showToast(`Status updated to ${newStatus}.`);
      await loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const openHistory = async (appId) => {
    try {
      const res = await api.get(`/applications/${appId}`);
      setHistoryDrawer(res.data.data);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/applications/${deleteTarget.id}`);
      showToast('Application deleted.');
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
          <h1 className="font-display text-2xl font-bold text-[#17243A]">My Applications</h1>
          <p className="mt-1 text-sm text-[#17243A]/70">
            Track every stage from Interested to Offer using Table or Kanban view.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 rounded-lg bg-white p-1 border border-[#E8E8E5]">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                viewMode === 'table'
                  ? 'bg-[#17243A] text-white'
                  : 'text-[#17243A]/70 hover:text-[#17243A]'
              }`}
            >
              Table View
            </button>
            <button
              type="button"
              onClick={() => setViewMode('kanban')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                viewMode === 'kanban'
                  ? 'bg-[#17243A] text-white'
                  : 'text-[#17243A]/70 hover:text-[#17243A]'
              }`}
            >
              Kanban View
            </button>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#17243A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#233554] whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" /> Add Application
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#E8E8E5] bg-white p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#17243A]/45" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search company, position, or notes..."
            className="w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] py-2 pl-9 pr-3 text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
        >
          <option value="">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingRows count={4} />
      ) : applications.length === 0 ? (
        <EmptyState
          title="No applications recorded"
          description="Add your first application to track status history, resume links, and follow-ups."
          actionLabel="Add Application"
          onAction={openCreateModal}
        />
      ) : viewMode === 'table' ? (
        <div className="rounded-xl border border-[#E8E8E5] bg-white p-5">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#E8E8E5] text-xs font-semibold text-[#17243A]/60">
                  <th className="py-2.5 pr-4">Position &amp; Company</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 pr-4">Applied Date</th>
                  <th className="py-2.5 pr-4">Resume Used</th>
                  <th className="py-2.5 pr-4">Follow-Up</th>
                  <th className="py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E8E5]">
                {applications.map((app) => (
                  <tr key={app.id} className="hover:bg-[#F8F7F4]/60">
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-[#17243A]">{app.position_title}</p>
                      <p className="text-xs text-[#17243A]/65">{app.company_name}</p>
                    </td>
                    <td className="py-3 pr-4">
                      <select
                        value={app.status}
                        onChange={(e) => handleStatusChange(app.id, e.target.value)}
                        className="rounded border border-[#E8E8E5] bg-[#F8F7F4] px-2 py-1 text-xs font-medium"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs tabular-nums">
                      {String(app.application_date).slice(0, 10)}
                    </td>
                    <td className="py-3 pr-4 text-xs text-[#17243A]/75">
                      {app.resume_title || 'Not linked'}
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs tabular-nums">
                      {app.follow_up_date ? String(app.follow_up_date).slice(0, 10) : '—'}
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openHistory(app.id)}
                          title="Application History"
                          className="rounded border border-[#E8E8E5] px-2.5 py-1 text-xs font-medium text-[#17243A] hover:bg-[#F8F7F4]"
                        >
                          <History className="inline h-3.5 w-3.5 mr-1" />
                          History
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(app)}
                          className="rounded border border-[#E8E8E5] px-2.5 py-1 text-xs font-medium text-[#17243A] hover:bg-[#F8F7F4]"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(app)}
                          aria-label="Delete application"
                          className="rounded p-1.5 text-[#C65C5C] hover:bg-[#C65C5C]/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Kanban Drag-and-Drop View */
        <div className="flex gap-4 overflow-x-auto pb-4">
          {STATUSES.map((statusCol) => {
            const colApps = applications.filter((a) => a.status === statusCol);
            return (
              <div
                key={statusCol}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (draggedId) {
                    handleStatusChange(draggedId, statusCol);
                    setDraggedId(null);
                  }
                }}
                className="flex w-72 shrink-0 flex-col rounded-xl border border-[#E8E8E5] bg-white p-3"
              >
                <div className="flex items-center justify-between border-b border-[#E8E8E5] pb-2.5">
                  <h3 className="text-xs font-semibold text-[#17243A]">{statusCol}</h3>
                  <span className="font-mono text-xs text-[#17243A]/60 tabular-nums">
                    {colApps.length}
                  </span>
                </div>

                <div className="mt-3 flex-1 space-y-2.5">
                  {colApps.map((app) => (
                    <div
                      key={app.id}
                      draggable
                      onDragStart={() => setDraggedId(app.id)}
                      className="cursor-grab rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] p-3 active:cursor-grabbing"
                    >
                      <p className="text-sm font-semibold text-[#17243A]">{app.position_title}</p>
                      <p className="text-xs text-[#17243A]/70">{app.company_name}</p>
                      <p className="mt-2 font-mono text-[11px] text-[#17243A]/55 tabular-nums">
                        {String(app.application_date).slice(0, 10)}
                      </p>
                      <div className="mt-2.5 flex items-center justify-between border-t border-[#E8E8E5] pt-2 text-xs">
                        <button
                          type="button"
                          onClick={() => openEditModal(app)}
                          className="font-medium text-[#17243A] hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => openHistory(app.id)}
                          className="text-[#17243A]/70 hover:text-[#17243A]"
                        >
                          History
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create/Edit Application Modal */}
      {formModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#17243A]/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[#E8E8E5] bg-white p-6">
            <div className="flex items-center justify-between border-b border-[#E8E8E5] pb-4">
              <h2 className="font-display text-lg font-bold text-[#17243A]">
                {editingApp ? 'Edit Application' : 'Add New Application'}
              </h2>
              <button
                type="button"
                onClick={() => setFormModalOpen(false)}
                className="rounded p-1 text-[#17243A]/60"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#17243A]">Company *</label>
                <input
                  type="text"
                  value={formState.company_name}
                  onChange={(e) => setFormState((s) => ({ ...s, company_name: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#17243A]">Position *</label>
                <input
                  type="text"
                  value={formState.position_title}
                  onChange={(e) => setFormState((s) => ({ ...s, position_title: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#17243A]">
                  Application Date *
                </label>
                <input
                  type="date"
                  value={formState.application_date}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, application_date: e.target.value }))
                  }
                  className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 font-mono text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#17243A]">Status</label>
                <select
                  value={formState.status}
                  onChange={(e) => setFormState((s) => ({ ...s, status: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                >
                  {STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#17243A]">Linked Resume</label>
                <select
                  value={formState.resume_id}
                  onChange={(e) => setFormState((s) => ({ ...s, resume_id: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                >
                  <option value="">None selected</option>
                  {resumes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.title} ({r.role_category})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#17243A]">Follow-Up Date</label>
                <input
                  type="date"
                  value={formState.follow_up_date}
                  onChange={(e) => setFormState((s) => ({ ...s, follow_up_date: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 font-mono text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#17243A]">
                  Recruiter Contact
                </label>
                <input
                  type="text"
                  value={formState.recruiter_contact}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, recruiter_contact: e.target.value }))
                  }
                  className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#17243A]">Expected Salary</label>
                <input
                  type="text"
                  value={formState.expected_salary}
                  onChange={(e) => setFormState((s) => ({ ...s, expected_salary: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#17243A]">Notes</label>
                <textarea
                  rows={3}
                  value={formState.notes}
                  onChange={(e) => setFormState((s) => ({ ...s, notes: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                />
              </div>

              {formState.status === 'Rejected' && (
                <>
                  <div>
                    <label className="block text-xs font-medium text-[#C65C5C]">
                      Rejection Category
                    </label>
                    <select
                      value={formState.rejection_category}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, rejection_category: e.target.value }))
                      }
                      className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                    >
                      {REJECTION_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#C65C5C]">
                      Rejection Reason / Details
                    </label>
                    <input
                      type="text"
                      value={formState.rejection_reason}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, rejection_reason: e.target.value }))
                      }
                      className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                    />
                  </div>
                </>
              )}
            </div>

            <div className="mt-6 flex justify-end gap-3 border-t border-[#E8E8E5] pt-4">
              <button
                type="button"
                onClick={() => setFormModalOpen(false)}
                className="rounded-lg border border-[#E8E8E5] px-4 py-2 text-sm font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={
                  saving || !formState.company_name.trim() || !formState.position_title.trim()
                }
                onClick={handleSaveApplication}
                className="rounded-lg bg-[#17243A] px-5 py-2 text-sm font-semibold text-white hover:bg-[#233554] disabled:opacity-60"
              >
                {saving ? 'Saving...' : 'Save Application'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Application History Modal */}
      {historyDrawer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#17243A]/50 p-4">
          <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-xl border border-[#E8E8E5] bg-white p-6">
            <div className="flex items-center justify-between border-b border-[#E8E8E5] pb-3">
              <div>
                <h2 className="font-display text-base font-bold text-[#17243A]">
                  {historyDrawer.application.position_title}
                </h2>
                <p className="text-xs text-[#17243A]/65">
                  {historyDrawer.application.company_name} · Event History
                </p>
              </div>
              <button
                type="button"
                onClick={() => setHistoryDrawer(null)}
                className="rounded p-1 text-[#17243A]/60"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {(historyDrawer.events || []).map((ev) => (
                <div key={ev.id} className="rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] p-3 text-xs">
                  <div className="flex justify-between font-medium text-[#17243A]">
                    <span>
                      {ev.from_status ? `${ev.from_status} -> ${ev.to_status}` : ev.to_status}
                    </span>
                    <span className="font-mono text-[#17243A]/60 tabular-nums">
                      {String(ev.created_at).slice(0, 16).replace('T', ' ')}
                    </span>
                  </div>
                  {ev.note && <p className="mt-1 text-[#17243A]/75">{ev.note}</p>}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Application"
        description={`Delete your application for "${deleteTarget?.position_title}" at ${deleteTarget?.company_name}?`}
        confirmLabel="Delete"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
