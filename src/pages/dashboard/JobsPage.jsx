import {
  Bookmark,
  ExternalLink,
  Plus,
  Scale,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ConfirmDialog, EmptyState, LoadingRows } from '../../components/common/UI.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import api from '../../services/api.js';

const EMPTY_JOB_FORM = {
  title: '',
  company_name: '',
  company_website: '',
  recruiter_info: '',
  location: '',
  min_experience_months: '0',
  max_experience_months: '12',
  experience_text: '',
  education_requirement: '',
  graduation_year_min: '',
  graduation_year_max: '',
  employment_type: 'Full-time',
  work_mode: 'Unspecified',
  salary_min: '',
  salary_max: '',
  description: '',
  apply_url: '',
  job_source: 'manual',
  posted_date: '',
  application_deadline: '',
  fresher_friendly: true,
  asks_for_payment: false,
  asks_sensitive_info: false,
  requiredSkillsText: '',
  preferredSkillsText: '',
};

export default function JobsPage() {
  const { showToast } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState([]);
  const [filters, setFilters] = useState({
    keyword: '',
    title: '',
    company: '',
    location: '',
    technology: '',
    maxExperienceMonths: '',
    minSalary: '',
    workMode: '',
    employmentType: '',
    datePosted: '',
    fresherFriendly: false,
  });

  // Add / Import Job Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [rawJdText, setRawJdText] = useState('');
  const [parsingJd, setParsingJd] = useState(false);
  const [jobForm, setJobForm] = useState(EMPTY_JOB_FORM);
  const [savingJob, setSavingJob] = useState(false);
  const [duplicatePrompt, setDuplicatePrompt] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      Object.entries(filters).forEach(([key, val]) => {
        if (val !== '' && val !== false && val !== null) {
          params[key] = val;
        }
      });
      const res = await api.get('/jobs', { params });
      setJobs(res.data.data.jobs || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [filters, showToast]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const handleParseJd = async () => {
    if (!rawJdText.trim() || rawJdText.trim().length < 20) {
      showToast('Paste at least 20 characters of job description text.', 'warning');
      return;
    }
    setParsingJd(true);
    try {
      const res = await api.post('/jobs/parse-jd', { rawText: rawJdText });
      const parsed = res.data.data.parsed;
      setJobForm((prev) => ({
        ...prev,
        title: parsed.title || prev.title,
        company_name: parsed.company_name || prev.company_name,
        location: parsed.location || prev.location,
        work_mode: parsed.work_mode || prev.work_mode,
        employment_type: parsed.employment_type || prev.employment_type,
        min_experience_months:
          parsed.min_experience_months !== null ? String(parsed.min_experience_months) : '',
        max_experience_months:
          parsed.max_experience_months !== null ? String(parsed.max_experience_months) : '',
        experience_text: parsed.experience_text || prev.experience_text,
        fresher_friendly:
          parsed.fresher_friendly !== null ? parsed.fresher_friendly : prev.fresher_friendly,
        description: parsed.description || prev.description,
        job_source: 'imported',
        requiredSkillsText: (parsed.detected_skills || []).map((s) => s.name).join(', '),
      }));
      showToast('Extracted fields from pasted job description. Review and save.');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setParsingJd(false);
    }
  };

  const submitJobRecord = async (allowDuplicate = false) => {
    setSavingJob(true);
    try {
      const reqSkills = jobForm.requiredSkillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((name) => ({ name, requirement_type: 'required' }));

      const prefSkills = jobForm.preferredSkillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((name) => ({ name, requirement_type: 'preferred' }));

      const payload = {
        title: jobForm.title,
        company_name: jobForm.company_name,
        company_website: jobForm.company_website || null,
        recruiter_info: jobForm.recruiter_info || null,
        location: jobForm.location || null,
        min_experience_months:
          jobForm.min_experience_months !== '' ? Number(jobForm.min_experience_months) : null,
        max_experience_months:
          jobForm.max_experience_months !== '' ? Number(jobForm.max_experience_months) : null,
        experience_text: jobForm.experience_text || null,
        education_requirement: jobForm.education_requirement || null,
        graduation_year_min: jobForm.graduation_year_min
          ? Number(jobForm.graduation_year_min)
          : null,
        graduation_year_max: jobForm.graduation_year_max
          ? Number(jobForm.graduation_year_max)
          : null,
        employment_type: jobForm.employment_type,
        work_mode: jobForm.work_mode,
        salary_min: jobForm.salary_min ? Number(jobForm.salary_min) : null,
        salary_max: jobForm.salary_max ? Number(jobForm.salary_max) : null,
        description: jobForm.description,
        apply_url: jobForm.apply_url || null,
        job_source: jobForm.job_source,
        posted_date: jobForm.posted_date || null,
        application_deadline: jobForm.application_deadline || null,
        fresher_friendly: jobForm.fresher_friendly,
        asks_for_payment: jobForm.asks_for_payment,
        asks_sensitive_info: jobForm.asks_sensitive_info,
        allowDuplicate,
        skills: [...reqSkills, ...prefSkills],
      };

      await api.post('/jobs', payload);
      showToast('Job record added.');
      setModalOpen(false);
      setDuplicatePrompt(null);
      setRawJdText('');
      setJobForm(EMPTY_JOB_FORM);
      await fetchJobs();
    } catch (err) {
      if (err.code === 'POSSIBLE_DUPLICATE') {
        setDuplicatePrompt(err.message);
      } else {
        showToast(err.message, 'error');
      }
    } finally {
      setSavingJob(false);
    }
  };

  const toggleSaveJob = async (job) => {
    try {
      if (job.is_saved) {
        await api.delete(`/saved-jobs/${job.id}`);
        showToast('Removed from saved jobs.');
      } else {
        await api.post('/saved-jobs', { job_id: job.id });
        showToast('Job saved.');
      }
      await fetchJobs();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const trackApplicationFromJob = async (job) => {
    try {
      await api.post('/applications', {
        job_id: job.id,
        company_name: job.company_name,
        position_title: job.title,
        application_date: new Date().toISOString().slice(0, 10),
        status: 'Interested',
        job_source: job.job_source,
      });
      showToast('Added to My Applications.');
      navigate('/dashboard/applications');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/jobs/${deleteTarget.id}`);
      showToast('Job record deleted.');
      setDeleteTarget(null);
      await fetchJobs();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#17243A]">Discover Jobs</h1>
          <p className="mt-1 text-sm text-[#17243A]/70">
            Search your imported and manual job records, paste new job descriptions, or inspect
            demonstration roles.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-[#17243A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#233554] whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" /> Add / Import Job
        </button>
      </div>

      {/* Filters Panel */}
      <div className="rounded-xl border border-[#E8E8E5] bg-white p-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#17243A]/45" />
            <input
              type="text"
              value={filters.keyword}
              onChange={(e) => setFilters((f) => ({ ...f, keyword: e.target.value }))}
              placeholder="Keyword search across title, company, description..."
              className="w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] py-2 pl-9 pr-3 text-sm"
            />
          </div>
          <input
            type="text"
            value={filters.title}
            onChange={(e) => setFilters((f) => ({ ...f, title: e.target.value }))}
            placeholder="Job title filter"
            className="rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={filters.company}
            onChange={(e) => setFilters((f) => ({ ...f, company: e.target.value }))}
            placeholder="Company filter"
            className="rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={filters.location}
            onChange={(e) => setFilters((f) => ({ ...f, location: e.target.value }))}
            placeholder="Location filter"
            className="rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={filters.technology}
            onChange={(e) => setFilters((f) => ({ ...f, technology: e.target.value }))}
            placeholder="Technology (e.g., Java, React)"
            className="rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
          />
          <input
            type="number"
            min="0"
            value={filters.maxExperienceMonths}
            onChange={(e) => setFilters((f) => ({ ...f, maxExperienceMonths: e.target.value }))}
            placeholder="Max min-exp (months)"
            className="rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
          />
          <input
            type="number"
            min="0"
            value={filters.minSalary}
            onChange={(e) => setFilters((f) => ({ ...f, minSalary: e.target.value }))}
            placeholder="Min disclosed salary"
            className="rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
          />
          <select
            value={filters.workMode}
            onChange={(e) => setFilters((f) => ({ ...f, workMode: e.target.value }))}
            className="rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
          >
            <option value="">All Work Modes</option>
            <option value="On-site">On-site</option>
            <option value="Hybrid">Hybrid</option>
            <option value="Remote">Remote</option>
          </select>
          <select
            value={filters.employmentType}
            onChange={(e) => setFilters((f) => ({ ...f, employmentType: e.target.value }))}
            className="rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
          >
            <option value="">All Employment Types</option>
            <option value="Full-time">Full-time</option>
            <option value="Internship">Internship</option>
            <option value="Part-time">Part-time</option>
            <option value="Contract">Contract</option>
          </select>
          <select
            value={filters.datePosted}
            onChange={(e) => setFilters((f) => ({ ...f, datePosted: e.target.value }))}
            className="rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
          >
            <option value="">Any Posted Date</option>
            <option value="7d">Last 7 days</option>
            <option value="14d">Last 14 days</option>
            <option value="30d">Last 30 days</option>
          </select>
          <label className="flex items-center gap-2 text-sm text-[#17243A]">
            <input
              type="checkbox"
              checked={filters.fresherFriendly}
              onChange={(e) => setFilters((f) => ({ ...f, fresherFriendly: e.target.checked }))}
              className="h-4 w-4 rounded border-[#E8E8E5]"
            />
            <span>Fresher-friendly only</span>
          </label>
        </div>
      </div>

      {/* Job Cards */}
      {loading ? (
        <LoadingRows count={4} />
      ) : jobs.length === 0 ? (
        <EmptyState
          title="No matching job records"
          description="Try clearing filters or add a new opportunity manually or by pasting a job description."
          actionLabel="Add / Import Job"
          onAction={() => setModalOpen(true)}
        />
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => {
            const skillNames = (job.skills || []).map((s) => s.name);
            return (
              <article
                key={job.id}
                className="rounded-xl border border-[#E8E8E5] bg-white p-6"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="min-w-0">
                    <h2 className="font-display text-lg font-semibold text-[#17243A]">
                      {job.title}
                    </h2>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#17243A]/70">
                      <span className="font-medium text-[#17243A]">{job.company_name}</span>
                      {job.location && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{job.location}</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span>{job.employment_type}</span>
                      <span aria-hidden="true">·</span>
                      <span>{job.work_mode}</span>
                      <span aria-hidden="true">·</span>
                      <span>Source: {job.job_source}</span>
                      {Boolean(job.is_demo) && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-[#E58B52]">Demonstration Record</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleSaveJob(job)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        job.is_saved
                          ? 'border-[#E58B52] bg-[#E58B52]/10 text-[#17243A]'
                          : 'border-[#E8E8E5] bg-[#F8F7F4] text-[#17243A] hover:bg-[#E8E8E5]/50'
                      }`}
                    >
                      <Bookmark className="h-3.5 w-3.5" />
                      {job.is_saved ? 'Saved' : 'Save'}
                    </button>

                    <button
                      type="button"
                      onClick={() => navigate(`/dashboard/analyzer?jobId=${job.id}`)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#17243A] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#233554] whitespace-nowrap shrink-0"
                    >
                      <Scale className="h-3.5 w-3.5" />
                      Analyze
                    </button>

                    <button
                      type="button"
                      onClick={() => trackApplicationFromJob(job)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8E8E5] bg-white px-3 py-1.5 text-xs font-medium text-[#17243A] hover:bg-[#F8F7F4] whitespace-nowrap shrink-0"
                    >
                      Track App
                    </button>

                    {job.user_id !== null && (
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(job)}
                        aria-label={`Delete ${job.title}`}
                        className="rounded-lg p-1.5 text-[#C65C5C] hover:bg-[#C65C5C]/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>

                <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-[#17243A]/80">
                  {job.description}
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E8E8E5] pt-3 text-xs text-[#17243A]/70">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span>
                      <strong className="text-[#17243A]">Experience:</strong>{' '}
                      {job.experience_text ||
                        (job.min_experience_months !== null
                          ? `${job.min_experience_months}+ months`
                          : 'Not stated')}
                    </span>
                    {(job.salary_min || job.salary_max) && (
                      <span className="font-mono tabular-nums">
                        <strong className="font-sans text-[#17243A]">Salary:</strong>{' '}
                        {job.salary_currency} {job.salary_min || '?'} – {job.salary_max || '?'}
                      </span>
                    )}
                    {skillNames.length > 0 && (
                      <span>
                        <strong className="text-[#17243A]">Skills:</strong>{' '}
                        {skillNames.join(' · ')}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-4 font-mono tabular-nums">
                    {job.posted_date && <span>Posted: {String(job.posted_date).slice(0, 10)}</span>}
                    {job.application_deadline && (
                      <span>Deadline: {String(job.application_deadline).slice(0, 10)}</span>
                    )}
                    {job.apply_url && (
                      <a
                        href={job.apply_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-sans font-semibold text-[#17243A] underline underline-offset-2"
                      >
                        Apply Link <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Add / Import Job Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#17243A]/50 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-[#E8E8E5] bg-white p-6">
            <div className="flex items-center justify-between border-b border-[#E8E8E5] pb-4">
              <h2 className="font-display text-lg font-bold text-[#17243A]">
                Add or Import Job Record
              </h2>
              <button
                type="button"
                onClick={() => {
                  setModalOpen(false);
                  setDuplicatePrompt(null);
                }}
                className="rounded p-1 text-[#17243A]/60 hover:bg-[#F8F7F4]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Paste JD Section */}
            <div className="mt-4 rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] p-4">
              <label className="block text-xs font-semibold text-[#17243A]">
                Quick Import: Paste Raw Job Description
              </label>
              <textarea
                rows={4}
                value={rawJdText}
                onChange={(e) => setRawJdText(e.target.value)}
                placeholder="Paste a job posting here to auto-extract mentioned skills, work mode, and experience window..."
                className="mt-2 w-full rounded-lg border border-[#E8E8E5] bg-white p-3 text-xs"
              />
              <button
                type="button"
                disabled={parsingJd}
                onClick={handleParseJd}
                className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-[#17243A] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#233554]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {parsingJd ? 'Extracting...' : 'Extract Structured Fields'}
              </button>
            </div>

            {duplicatePrompt && (
              <div className="mt-4 rounded-lg border border-[#E58B52] bg-[#E58B52]/10 p-4 text-sm">
                <p className="font-medium text-[#17243A]">{duplicatePrompt}</p>
                <button
                  type="button"
                  onClick={() => submitJobRecord(true)}
                  className="mt-2 rounded-lg bg-[#17243A] px-3 py-1.5 text-xs font-semibold text-white"
                >
                  Save Anyway
                </button>
              </div>
            )}

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#17243A]">Job Title *</label>
                <input
                  type="text"
                  value={jobForm.title}
                  onChange={(e) => setJobForm((f) => ({ ...f, title: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#17243A]">Company Name *</label>
                <input
                  type="text"
                  value={jobForm.company_name}
                  onChange={(e) => setJobForm((f) => ({ ...f, company_name: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#17243A]">Company Website</label>
                <input
                  type="url"
                  value={jobForm.company_website}
                  onChange={(e) => setJobForm((f) => ({ ...f, company_website: e.target.value }))}
                  placeholder="https://..."
                  className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#17243A]">Location</label>
                <input
                  type="text"
                  value={jobForm.location}
                  onChange={(e) => setJobForm((f) => ({ ...f, location: e.target.value }))}
                  placeholder="Bengaluru / Remote"
                  className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#17243A]">Employment Type</label>
                <select
                  value={jobForm.employment_type}
                  onChange={(e) => setJobForm((f) => ({ ...f, employment_type: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                >
                  <option value="Full-time">Full-time</option>
                  <option value="Internship">Internship</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Contract">Contract</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#17243A]">Work Mode</label>
                <select
                  value={jobForm.work_mode}
                  onChange={(e) => setJobForm((f) => ({ ...f, work_mode: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                >
                  <option value="Unspecified">Unspecified</option>
                  <option value="On-site">On-site</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="Remote">Remote</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#17243A]">
                  Min Experience (Months)
                </label>
                <input
                  type="number"
                  min="0"
                  value={jobForm.min_experience_months}
                  onChange={(e) =>
                    setJobForm((f) => ({ ...f, min_experience_months: e.target.value }))
                  }
                  className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 font-mono text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#17243A]">Job Source</label>
                <select
                  value={jobForm.job_source}
                  onChange={(e) => setJobForm((f) => ({ ...f, job_source: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                >
                  <option value="manual">Manual Entry</option>
                  <option value="imported">Imported JD</option>
                  <option value="external_link">External Job Link</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#17243A]">Apply Link</label>
                <input
                  type="url"
                  value={jobForm.apply_url}
                  onChange={(e) => setJobForm((f) => ({ ...f, apply_url: e.target.value }))}
                  placeholder="https://..."
                  className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#17243A]">Recruiter Info</label>
                <input
                  type="text"
                  value={jobForm.recruiter_info}
                  onChange={(e) => setJobForm((f) => ({ ...f, recruiter_info: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#17243A]">Salary Min</label>
                <input
                  type="number"
                  value={jobForm.salary_min}
                  onChange={(e) => setJobForm((f) => ({ ...f, salary_min: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 font-mono text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#17243A]">Salary Max</label>
                <input
                  type="number"
                  value={jobForm.salary_max}
                  onChange={(e) => setJobForm((f) => ({ ...f, salary_max: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 font-mono text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#17243A]">Posted Date</label>
                <input
                  type="date"
                  value={jobForm.posted_date}
                  onChange={(e) => setJobForm((f) => ({ ...f, posted_date: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 font-mono text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#17243A]">
                  Application Deadline
                </label>
                <input
                  type="date"
                  value={jobForm.application_deadline}
                  onChange={(e) =>
                    setJobForm((f) => ({ ...f, application_deadline: e.target.value }))
                  }
                  className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 font-mono text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#17243A]">
                  Required Skills (comma-separated)
                </label>
                <input
                  type="text"
                  value={jobForm.requiredSkillsText}
                  onChange={(e) =>
                    setJobForm((f) => ({ ...f, requiredSkillsText: e.target.value }))
                  }
                  placeholder="Java, MySQL, REST APIs, Git"
                  className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#17243A]">
                  Preferred Skills (comma-separated)
                </label>
                <input
                  type="text"
                  value={jobForm.preferredSkillsText}
                  onChange={(e) =>
                    setJobForm((f) => ({ ...f, preferredSkillsText: e.target.value }))
                  }
                  placeholder="Spring Boot, Docker"
                  className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#17243A]">
                  Job Description *
                </label>
                <textarea
                  rows={4}
                  value={jobForm.description}
                  onChange={(e) => setJobForm((f) => ({ ...f, description: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
                />
              </div>
              <div className="flex flex-wrap gap-6 sm:col-span-2 text-xs text-[#17243A]">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={jobForm.fresher_friendly}
                    onChange={(e) =>
                      setJobForm((f) => ({ ...f, fresher_friendly: e.target.checked }))
                    }
                  />
                  Fresher-friendly
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={jobForm.asks_for_payment}
                    onChange={(e) =>
                      setJobForm((f) => ({ ...f, asks_for_payment: e.target.checked }))
                    }
                  />
                  Posting mentions fee/payment
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={jobForm.asks_sensitive_info}
                    onChange={(e) =>
                      setJobForm((f) => ({ ...f, asks_sensitive_info: e.target.checked }))
                    }
                  />
                  Requests sensitive PII upfront
                </label>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3 border-t border-[#E8E8E5] pt-4">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg border border-[#E8E8E5] px-4 py-2 text-sm font-medium text-[#17243A]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={savingJob || !jobForm.title.trim() || !jobForm.company_name.trim() || !jobForm.description.trim()}
                onClick={() => submitJobRecord(false)}
                className="rounded-lg bg-[#17243A] px-5 py-2 text-sm font-semibold text-white hover:bg-[#233554] disabled:opacity-60"
              >
                {savingJob ? 'Saving...' : 'Save Job Record'}
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Job Record"
        description={`Delete "${deleteTarget?.title}" at ${deleteTarget?.company_name}?`}
        confirmLabel="Delete"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
