import { Download, FileText, Star, Trash2, Upload } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { ConfirmDialog, EmptyState, LoadingRows } from '../../components/common/UI.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import api from '../../services/api.js';

const ROLE_CATEGORIES = [
  'Java Developer Resume',
  'Frontend Developer Resume',
  'Full Stack Developer Resume',
  'QA Automation Resume',
  'Data Analyst Resume',
  'General Software Engineering',
];

function formatBytes(bytes) {
  if (!bytes) return '0 KB';
  const kb = bytes / 1024;
  return kb >= 1024 ? `${(kb / 1024).toFixed(2)} MB` : `${Math.round(kb)} KB`;
}

export default function ResumesPage() {
  const { showToast } = useAuth();
  const [loading, setLoading] = useState(true);
  const [resumes, setResumes] = useState([]);
  const [uploading, setUploading] = useState(false);

  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [roleCategory, setRoleCategory] = useState(ROLE_CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [isDefault, setIsDefault] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadResumes = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/resumes');
      setResumes(res.data.data.resumes || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadResumes();
  }, [loadResumes]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      showToast('Select a PDF or DOCX file first.', 'warning');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('resume', file);
      formData.append('title', title || file.name.replace(/\.(pdf|docx)$/i, ''));
      formData.append('role_category', roleCategory);
      formData.append('description', description);
      formData.append('is_default', String(isDefault));

      await api.post('/resumes/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      showToast('Resume uploaded.');
      setFile(null);
      setTitle('');
      setDescription('');
      setIsDefault(false);
      await loadResumes();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSetDefault = async (resume) => {
    try {
      await api.put(`/resumes/${resume.id}`, { is_default: true });
      showToast(`"${resume.title}" marked as default resume.`);
      await loadResumes();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSaveEdit = async (id) => {
    try {
      await api.put(`/resumes/${id}`, {
        title: editTitle,
        role_category: editCategory,
        description: editDesc,
      });
      showToast('Resume metadata updated.');
      setEditingId(null);
      await loadResumes();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDownload = async (resume) => {
    try {
      const res = await api.get(`/resumes/${resume.id}/download`, { responseType: 'blob' });
      const blobUrl = URL.createObjectURL(res.data);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = resume.original_filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(blobUrl);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/resumes/${deleteTarget.id}`);
      showToast('Resume deleted.');
      setDeleteTarget(null);
      await loadResumes();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#17243A]">Resume Manager</h1>
        <p className="mt-1 text-sm text-[#17243A]/70">
          Store role-specific PDF and DOCX resumes privately (max 5 MB per file) and link them to
          applications.
        </p>
      </div>

      {/* Upload Form */}
      <form
        onSubmit={handleUpload}
        className="rounded-xl border border-[#E8E8E5] bg-white p-6 space-y-4"
      >
        <h2 className="font-display text-base font-semibold text-[#17243A]">Upload New Resume</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-[#17243A]">
              Resume File (.pdf or .docx) *
            </label>
            <input
              type="file"
              accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#17243A]">Display Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Backend Java Resume v2"
              className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#17243A]">Role Category</label>
            <select
              value={roleCategory}
              onChange={(e) => setRoleCategory(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
            >
              {ROLE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#17243A]">Description / Notes</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Highlights Java, Spring Boot, and MySQL projects..."
              className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
            />
          </div>
          <div className="flex items-end">
            <label className="flex items-center gap-2 text-sm text-[#17243A]">
              <input
                type="checkbox"
                checked={isDefault}
                onChange={(e) => setIsDefault(e.target.checked)}
              />
              Mark as default resume
            </label>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E8E8E5] pt-4">
          <p className="text-xs text-[#17243A]/60">
            Note: CareerPilot stores and organizes your resume files securely; it does not claim
            automated PDF parsing unless explicitly run via your AI prompt workflow.
          </p>
          <button
            type="submit"
            disabled={uploading}
            className="inline-flex items-center gap-2 rounded-lg bg-[#17243A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#233554] disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            <Upload className="h-4 w-4" />
            {uploading ? 'Uploading...' : 'Upload Resume'}
          </button>
        </div>
      </form>

      {/* Resumes List */}
      {loading ? (
        <LoadingRows count={3} />
      ) : resumes.length === 0 ? (
        <EmptyState
          title="No resumes uploaded yet"
          description="Upload tailored resumes for different engineering roles so you can link the right version to each application."
        />
      ) : (
        <div className="space-y-4">
          {resumes.map((resItem) => (
            <div key={resItem.id} className="rounded-xl border border-[#E8E8E5] bg-white p-5">
              {editingId === resItem.id ? (
                <div className="grid gap-3 sm:grid-cols-3">
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                  />
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    className="rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                  >
                    {ROLE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                    placeholder="Description"
                    className="rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                  />
                  <div className="flex gap-2 sm:col-span-3">
                    <button
                      type="button"
                      onClick={() => handleSaveEdit(resItem.id)}
                      className="rounded-lg bg-[#17243A] px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="rounded-lg border border-[#E8E8E5] px-3 py-1.5 text-xs font-medium"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-3">
                    <FileText className="mt-1 h-5 w-5 shrink-0 text-[#17243A]" />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-base font-semibold text-[#17243A]">
                          {resItem.title}
                        </h3>
                        {Boolean(resItem.is_default) && (
                          <span className="text-xs font-semibold text-[#3F8F72]">
                            · Default Resume
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-[#17243A]/70">
                        {resItem.role_category} · {resItem.original_filename} ·{' '}
                        <span className="font-mono tabular-nums">
                          {formatBytes(resItem.file_size_bytes)}
                        </span>{' '}
                        · Uploaded {String(resItem.created_at).slice(0, 10)}
                      </p>
                      {resItem.description && (
                        <p className="mt-1.5 text-xs text-[#17243A]/80">{resItem.description}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {!resItem.is_default && (
                      <button
                        type="button"
                        onClick={() => handleSetDefault(resItem)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E8E8E5] px-3 py-1.5 text-xs font-medium text-[#17243A] hover:bg-[#F8F7F4]"
                      >
                        <Star className="h-3.5 w-3.5" /> Set Default
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(resItem.id);
                        setEditTitle(resItem.title);
                        setEditCategory(resItem.role_category);
                        setEditDesc(resItem.description || '');
                      }}
                      className="rounded-lg border border-[#E8E8E5] px-3 py-1.5 text-xs font-medium text-[#17243A] hover:bg-[#F8F7F4]"
                    >
                      Rename / Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownload(resItem)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E8E8E5] px-3 py-1.5 text-xs font-medium text-[#17243A] hover:bg-[#F8F7F4]"
                    >
                      <Download className="h-3.5 w-3.5" /> Download
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(resItem)}
                      aria-label="Delete resume"
                      className="rounded-lg p-1.5 text-[#C65C5C] hover:bg-[#C65C5C]/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Resume"
        description={`Delete "${deleteTarget?.title}" (${deleteTarget?.original_filename})? Linked applications will remain intact.`}
        confirmLabel="Delete"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
