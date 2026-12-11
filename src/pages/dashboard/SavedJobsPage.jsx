import { Bot, ExternalLink, Scale, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { EmptyState, LoadingRows } from '../../components/common/UI.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import api from '../../services/api.js';

export default function SavedJobsPage() {
  const { showToast } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [savedJobs, setSavedJobs] = useState([]);

  const loadSaved = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/saved-jobs');
      setSavedJobs(res.data.data.savedJobs || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadSaved();
  }, [loadSaved]);

  const removeSaved = async (jobId) => {
    try {
      await api.delete(`/saved-jobs/${jobId}`);
      showToast('Removed from saved jobs.');
      await loadSaved();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) return <LoadingRows count={4} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#17243A]">Saved Jobs</h1>
        <p className="mt-1 text-sm text-[#17243A]/70">
          Shortlisted opportunities ready for eligibility inspection or AI preparation.
        </p>
      </div>

      {savedJobs.length === 0 ? (
        <EmptyState
          title="No saved jobs yet"
          description="Save opportunities from Discover Jobs to compare eligibility and prepare applications."
          actionLabel="Browse Jobs"
          onAction={() => navigate('/dashboard/jobs')}
        />
      ) : (
        <div className="space-y-4">
          {savedJobs.map((job) => (
            <div key={job.id} className="rounded-xl border border-[#E8E8E5] bg-white p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#17243A]">{job.title}</h2>
                  <p className="mt-1 text-xs text-[#17243A]/70">
                    {job.company_name} · {job.location || 'Location not stated'} · {job.work_mode} ·{' '}
                    {job.employment_type}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => navigate(`/dashboard/analyzer?jobId=${job.id}`)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#17243A] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#233554]"
                  >
                    <Scale className="h-3.5 w-3.5" /> Analyze
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(`/dashboard/ai-assistant?jobId=${job.id}`)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-1.5 text-xs font-medium text-[#17243A] hover:bg-[#E8E8E5]/50"
                  >
                    <Bot className="h-3.5 w-3.5" /> Prepare with AI
                  </button>
                  {job.apply_url && (
                    <a
                      href={job.apply_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E8E8E5] px-3 py-1.5 text-xs font-medium text-[#17243A]"
                    >
                      Apply <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => removeSaved(job.id)}
                    aria-label="Remove saved job"
                    className="rounded-lg p-1.5 text-[#C65C5C] hover:bg-[#C65C5C]/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <p className="mt-3 line-clamp-2 text-sm text-[#17243A]/75">{job.description}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
