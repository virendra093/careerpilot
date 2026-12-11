import { Check, Copy, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { EmptyState, LoadingRows } from '../../components/common/UI.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import api from '../../services/api.js';

export default function AiAssistantPage() {
  const { showToast } = useAuth();
  const [searchParams] = useSearchParams();

  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [analyses, setAnalyses] = useState([]);

  const [selectedJobId, setSelectedJobId] = useState(searchParams.get('jobId') || '');
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [generatedPrompt, setGeneratedPrompt] = useState('');
  const [sampleJson, setSampleJson] = useState(null);
  const [showSample, setShowSample] = useState(false);
  const [copied, setCopied] = useState(false);

  const [pastedJson, setPastedJson] = useState('');
  const [importing, setImporting] = useState(false);
  const [activeAnalysis, setActiveAnalysis] = useState(null);

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    try {
      const [jobsRes, resRes, histRes, sampleRes] = await Promise.all([
        api.get('/jobs'),
        api.get('/resumes'),
        api.get('/ai/analyses'),
        api.get('/ai/sample-format'),
      ]);
      const jobList = jobsRes.data.data.jobs || [];
      setJobs(jobList);
      setResumes(resRes.data.data.resumes || []);
      const historyList = histRes.data.data.analyses || [];
      setAnalyses(historyList);
      setSampleJson(sampleRes.data.data.sample);

      if (!selectedJobId && jobList[0]) {
        setSelectedJobId(String(jobList[0].id));
      }
      if (historyList[0] && !activeAnalysis) {
        setActiveAnalysis(historyList[0]);
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [activeAnalysis, selectedJobId, showToast]);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  const handleGeneratePrompt = async () => {
    if (!selectedJobId) {
      showToast('Select a job first.', 'warning');
      return;
    }
    try {
      const res = await api.post('/ai/generate-prompt', {
        job_id: Number(selectedJobId),
        resume_id: selectedResumeId ? Number(selectedResumeId) : null,
      });
      setGeneratedPrompt(res.data.data.prompt);
      showToast('Structured Claude.ai prompt generated.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCopyPrompt = async () => {
    if (!generatedPrompt) return;
    try {
      await navigator.clipboard.writeText(generatedPrompt);
      setCopied(true);
      showToast('Prompt copied to clipboard.');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Copy failed. Select and copy the prompt manually.', 'warning');
    }
  };

  const handleImportJson = async () => {
    if (!pastedJson.trim()) {
      showToast('Paste the JSON response returned by Claude.', 'warning');
      return;
    }
    setImporting(true);
    try {
      const res = await api.post('/ai/import-analysis', {
        job_id: selectedJobId ? Number(selectedJobId) : null,
        resume_id: selectedResumeId ? Number(selectedResumeId) : null,
        generated_prompt: generatedPrompt,
        raw_response_json: pastedJson,
      });
      const saved = res.data.data.analysis;
      setActiveAnalysis(saved);
      setPastedJson('');
      showToast('JSON validated and saved.');
      const histRes = await api.get('/ai/analyses');
      setAnalyses(histRes.data.data.analyses || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setImporting(false);
    }
  };

  if (loading) return <LoadingRows count={4} />;

  const parsed = activeAnalysis?.parsed_analysis_json
    ? typeof activeAnalysis.parsed_analysis_json === 'string'
      ? JSON.parse(activeAnalysis.parsed_analysis_json)
      : activeAnalysis.parsed_analysis_json
    : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#17243A]">
          AI Career Assistant (Claude.ai Workflow)
        </h1>
        <p className="mt-1 text-sm text-[#17243A]/70">
          Works without an API key: generate a grounded prompt from your profile and job record,
          paste into Claude.ai, and import the structured JSON analysis back into CareerPilot.
        </p>
      </div>

      {/* Step 1: Select Context & Generate Prompt */}
      <div className="rounded-xl border border-[#E8E8E5] bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-base font-semibold text-[#17243A]">
            Step 1: Generate Structured Prompt
          </h2>
          <button
            type="button"
            onClick={() => setShowSample((s) => !s)}
            className="text-xs font-semibold text-[#17243A] underline underline-offset-2"
          >
            {showSample ? 'Hide Example JSON Format' : 'View Example JSON Format'}
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#17243A]">Target Job *</label>
            <select
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
            >
              <option value="">Select a job record</option>
              {jobs.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.title} — {j.company_name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#17243A]">
              Selected Resume (Optional)
            </label>
            <select
              value={selectedResumeId}
              onChange={(e) => setSelectedResumeId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-2 text-sm"
            >
              <option value="">None selected</option>
              {resumes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="button"
          onClick={handleGeneratePrompt}
          className="inline-flex items-center gap-2 rounded-lg bg-[#17243A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#233554]"
        >
          <Sparkles className="h-4 w-4" />
          Generate Claude.ai Prompt
        </button>

        {showSample && sampleJson && (
          <div className="rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] p-4">
            <p className="text-xs font-semibold text-[#17243A]">Example Expected JSON Structure</p>
            <pre className="mt-2 max-h-64 overflow-auto font-mono text-xs text-[#17243A]/85">
              {JSON.stringify(sampleJson, null, 2)}
            </pre>
          </div>
        )}

        {generatedPrompt && (
          <div className="space-y-2 border-t border-[#E8E8E5] pt-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#17243A]">
                Copy this prompt and paste it into Claude.ai:
              </span>
              <button
                type="button"
                onClick={handleCopyPrompt}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] px-3 py-1.5 text-xs font-medium text-[#17243A]"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[#3F8F72]" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy Prompt'}
              </button>
            </div>
            <textarea
              readOnly
              rows={8}
              value={generatedPrompt}
              className="w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] p-3 font-mono text-xs text-[#17243A]"
            />
          </div>
        )}
      </div>

      {/* Step 2: Paste & Validate JSON */}
      <div className="rounded-xl border border-[#E8E8E5] bg-white p-6 space-y-4">
        <h2 className="font-display text-base font-semibold text-[#17243A]">
          Step 2: Paste &amp; Validate Claude JSON Response
        </h2>
        <textarea
          rows={6}
          value={pastedJson}
          onChange={(e) => setPastedJson(e.target.value)}
          placeholder='Paste the JSON returned by Claude.ai here (e.g., {"compatibility_analysis": ...})'
          className="w-full rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] p-3 font-mono text-xs"
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[#17243A]/65">
            Review generated interview prep and application messages carefully before using them.
          </p>
          <button
            type="button"
            disabled={importing}
            onClick={handleImportJson}
            className="rounded-lg bg-[#E58B52] px-4 py-2 text-sm font-semibold text-white hover:bg-[#d87c42] disabled:opacity-60"
          >
            {importing ? 'Validating...' : 'Validate & Import Analysis'}
          </button>
        </div>
      </div>

      {/* Step 3: View Previous & Current Imported Analyses */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-[#E8E8E5] bg-white p-5 lg:col-span-4">
          <h3 className="font-display text-base font-semibold text-[#17243A]">
            Saved Analyses ({analyses.length})
          </h3>
          {analyses.length === 0 ? (
            <p className="mt-3 text-xs text-[#17243A]/65">No imported analyses yet.</p>
          ) : (
            <div className="mt-3 space-y-2">
              {analyses.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveAnalysis(item)}
                  className={`w-full rounded-lg border p-3 text-left text-xs transition-colors ${
                    activeAnalysis?.id === item.id
                      ? 'border-[#17243A] bg-[#F8F7F4]'
                      : 'border-[#E8E8E5] bg-white hover:bg-[#F8F7F4]'
                  }`}
                >
                  <p className="font-semibold text-[#17243A]">
                    {item.job_title || 'General Job Analysis'}
                  </p>
                  <p className="mt-0.5 text-[#17243A]/65">
                    {item.company_name || 'Company'} · {item.eligibility_assessment}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-[#E8E8E5] bg-white p-6 lg:col-span-8">
          {!parsed ? (
            <EmptyState
              title="No analysis selected"
              description="Import a Claude JSON response above or select a previously saved analysis on the left."
            />
          ) : (
            <div className="space-y-5 text-sm">
              <div>
                <p className="text-xs font-semibold text-[#3F8F72]">
                  Verdict: {parsed.eligibility_assessment?.verdict}
                </p>
                <h3 className="mt-1 font-display text-lg font-bold text-[#17243A]">
                  Compatibility Analysis
                </h3>
                <p className="mt-1.5 text-[#17243A]/80">{parsed.compatibility_analysis?.summary}</p>
              </div>

              <div className="grid gap-4 border-t border-[#E8E8E5] pt-4 sm:grid-cols-2">
                <div>
                  <h4 className="text-xs font-semibold text-[#3F8F72]">Matching Skills</h4>
                  <p className="mt-1 text-xs text-[#17243A]/80">
                    {(parsed.matching_skills || []).join(' · ') || 'None listed'}
                  </p>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-[#C65C5C]">Missing Skills</h4>
                  <p className="mt-1 text-xs text-[#17243A]/80">
                    {(parsed.missing_skills || []).join(' · ') || 'None listed'}
                  </p>
                </div>
              </div>

              <div className="border-t border-[#E8E8E5] pt-4">
                <h4 className="font-display text-sm font-semibold text-[#17243A]">
                  Resume &amp; Project Suggestions
                </h4>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[#17243A]/80">
                  {[
                    ...(parsed.resume_improvement_suggestions || []),
                    ...(parsed.project_relevance_suggestions || []),
                  ].map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-[#E8E8E5] pt-4">
                <h4 className="font-display text-sm font-semibold text-[#17243A]">
                  Technical &amp; HR Preparation Questions
                </h4>
                <div className="mt-2 space-y-2">
                  {(parsed.technical_interview_questions || []).map((q, i) => (
                    <div key={i} className="rounded-lg bg-[#F8F7F4] p-3 text-xs">
                      <p className="font-semibold text-[#17243A]">
                        [{q.focus_area}] {q.question}
                      </p>
                      {q.what_interviewer_looks_for && (
                        <p className="mt-1 text-[#17243A]/70">{q.what_interviewer_looks_for}</p>
                      )}
                    </div>
                  ))}
                  {(parsed.hr_interview_questions || []).map((q, i) => (
                    <div key={`hr-${i}`} className="rounded-lg bg-[#F8F7F4] p-3 text-xs">
                      <p className="font-semibold text-[#17243A]">[HR] {q.question}</p>
                      {q.guidance && <p className="mt-1 text-[#17243A]/70">{q.guidance}</p>}
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-[#E8E8E5] pt-4">
                <h4 className="font-display text-sm font-semibold text-[#17243A]">
                  Draft Application Message (Review Before Sending)
                </h4>
                <p className="mt-2 rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] p-3 text-xs leading-relaxed text-[#17243A]/85">
                  {parsed.customized_application_message}
                </p>
              </div>

              {(parsed.learning_roadmap || []).length > 0 && (
                <div className="border-t border-[#E8E8E5] pt-4">
                  <h4 className="font-display text-sm font-semibold text-[#17243A]">
                    Learning Roadmap
                  </h4>
                  <div className="mt-2 space-y-2">
                    {parsed.learning_roadmap.map((step, i) => (
                      <div key={i} className="rounded-lg border border-[#E8E8E5] p-3 text-xs">
                        <p className="font-semibold text-[#17243A]">
                          {step.skill} · {step.priority} Priority
                        </p>
                        <ul className="mt-1 list-disc pl-4 text-[#17243A]/75">
                          {(step.action_steps || []).map((act, j) => (
                            <li key={j}>{act}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
