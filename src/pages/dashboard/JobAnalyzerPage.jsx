import { AlertTriangle, CheckCircle2, Info, ShieldAlert } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { EmptyState, LoadingRows } from '../../components/common/UI.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import api from '../../services/api.js';

export default function JobAnalyzerPage() {
  const { showToast } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState(searchParams.get('jobId') || '');
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);

  const runAnalysis = useCallback(
    async (jobId) => {
      if (!jobId) return;
      setAnalyzing(true);
      try {
        const res = await api.post(`/jobs/${jobId}/analyze`);
        setResult(res.data.data);
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        setAnalyzing(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    let active = true;
    async function load() {
      setLoadingJobs(true);
      try {
        const res = await api.get('/jobs');
        if (!active) return;
        const list = res.data.data.jobs || [];
        setJobs(list);
        const initialId = searchParams.get('jobId') || (list[0] ? String(list[0].id) : '');
        if (initialId) {
          setSelectedJobId(initialId);
          runAnalysis(initialId);
        }
      } catch (err) {
        if (active) showToast(err.message, 'error');
      } finally {
        if (active) setLoadingJobs(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [runAnalysis, searchParams, showToast]);

  const handleSelectJob = (jobId) => {
    setSelectedJobId(jobId);
    setSearchParams(jobId ? { jobId } : {});
    runAnalysis(jobId);
  };

  if (loadingJobs) return <LoadingRows count={4} />;

  if (jobs.length === 0) {
    return (
      <EmptyState
        title="No job records available to analyze"
        description="Add or import a job record first to run the Fresher Eligibility & Risk Analyzer."
        actionLabel="Go to Discover Jobs"
        onAction={() => navigate('/dashboard/jobs')}
      />
    );
  }

  const eligibility = result?.eligibility;
  const risk = result?.riskIndicators;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#17243A]">
            Fresher Eligibility &amp; Risk Analyzer
          </h1>
          <p className="mt-1 text-sm text-[#17243A]/70">
            Transparent requirement alignment (50% Skills · 25% Experience · 15% Location · 10%
            Technology) plus posting quality checks.
          </p>
        </div>

        <div className="w-full sm:w-80">
          <label className="block text-xs font-medium text-[#17243A]">Select Job Record</label>
          <select
            value={selectedJobId}
            onChange={(e) => handleSelectJob(e.target.value)}
            className="mt-1 w-full rounded-lg border border-[#E8E8E5] bg-white px-3 py-2 text-sm"
          >
            {jobs.map((j) => (
              <option key={j.id} value={j.id}>
                {j.title} — {j.company_name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {analyzing ? (
        <LoadingRows count={4} />
      ) : (
        eligibility &&
        risk && (
          <div className="space-y-6">
            {/* Summary Banner */}
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="rounded-xl border border-[#E8E8E5] bg-white p-6 lg:col-span-7">
                <div className="flex flex-wrap items-baseline justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium text-[#17243A]/60">Eligibility Result</p>
                    <h2 className="mt-1 font-display text-2xl font-bold text-[#17243A]">
                      {eligibility.eligibilityResult}
                    </h2>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-medium text-[#17243A]/60">Alignment Score</p>
                    <p className="mt-1 font-mono text-3xl font-semibold text-[#17243A] tabular-nums">
                      {eligibility.overallScore} / 100
                    </p>
                  </div>
                </div>

                <div className="mt-4 rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] p-4 text-sm">
                  <p className="font-semibold text-[#17243A]">
                    Recommendation: <span className="text-[#E58B52]">{eligibility.recommendation}</span>
                  </p>
                  <p className="mt-1 text-xs text-[#17243A]/70">{eligibility.formulaDisclaimer}</p>
                </div>

                <div className="mt-5 space-y-4">
                  {[
                    { label: 'Skills Compatibility (50%)', data: eligibility.components.skills },
                    { label: 'Experience Eligibility (25%)', data: eligibility.components.experience },
                    { label: 'Location Compatibility (15%)', data: eligibility.components.location },
                    { label: 'Technology Alignment (10%)', data: eligibility.components.technology },
                  ].map((comp) => (
                    <div key={comp.label} className="border-t border-[#E8E8E5] pt-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium text-[#17243A]">{comp.label}</span>
                        <span className="font-mono font-semibold text-[#17243A] tabular-nums">
                          {comp.data.score} / {comp.data.weight}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#17243A]/70">{comp.data.explanation}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Risk Verification Panel */}
              <div className="rounded-xl border border-[#E8E8E5] bg-white p-6 lg:col-span-5">
                <div className="flex items-center gap-2">
                  {risk.status === 'Potential Risk Indicators' ? (
                    <ShieldAlert className="h-5 w-5 text-[#C65C5C]" />
                  ) : risk.status === 'Information Complete' ? (
                    <CheckCircle2 className="h-5 w-5 text-[#3F8F72]" />
                  ) : (
                    <AlertTriangle className="h-5 w-5 text-[#E58B52]" />
                  )}
                  <h2 className="font-display text-lg font-bold text-[#17243A]">
                    Job Verification: {risk.status}
                  </h2>
                </div>

                {risk.warnings.length > 0 && (
                  <div className="mt-4">
                    <h3 className="text-xs font-semibold text-[#C65C5C]">Risk &amp; Warning Reasons</h3>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-[#17243A]/80">
                      {risk.warnings.map((w) => (
                        <li key={w}>{w}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {risk.missingFields.length > 0 && (
                  <div className="mt-4">
                    <h3 className="text-xs font-semibold text-[#E58B52]">Missing Information</h3>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-[#17243A]/80">
                      {risk.missingFields.map((m) => (
                        <li key={m}>{m}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {risk.presentSignals.length > 0 && (
                  <div className="mt-4">
                    <h3 className="text-xs font-semibold text-[#3F8F72]">Verified Signals Present</h3>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-[#17243A]/80">
                      {risk.presentSignals.map((p) => (
                        <li key={p}>{p}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-5 flex items-start gap-2 rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] p-3 text-xs text-[#17243A]/75">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#17243A]/60" />
                  <p>{risk.disclaimer}</p>
                </div>
              </div>
            </div>

            {/* Skill Breakdown & Education Checks */}
            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-xl border border-[#E8E8E5] bg-white p-6">
                <h3 className="font-display text-base font-semibold text-[#17243A]">
                  Skill Match Breakdown
                </h3>
                <div className="mt-4 space-y-4 text-sm">
                  <div>
                    <p className="text-xs font-semibold text-[#3F8F72]">
                      Matching Skills ({eligibility.skillMatch.matching.length})
                    </p>
                    <p className="mt-1 text-xs text-[#17243A]/80">
                      {eligibility.skillMatch.matching.length > 0
                        ? eligibility.skillMatch.matching
                            .map((s) => `${s.name} (${s.candidateLevel})`)
                            .join(' · ')
                        : 'None matched yet'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#E58B52]">
                      Partially Matching ({eligibility.skillMatch.partial.length})
                    </p>
                    <p className="mt-1 text-xs text-[#17243A]/80">
                      {eligibility.skillMatch.partial.length > 0
                        ? eligibility.skillMatch.partial
                            .map((s) => `${s.name} (${s.candidateLevel})`)
                            .join(' · ')
                        : 'None'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#C65C5C]">
                      Missing Required Skills ({eligibility.skillMatch.missingRequired.length})
                    </p>
                    <p className="mt-1 text-xs text-[#17243A]/80">
                      {eligibility.skillMatch.missingRequired.length > 0
                        ? eligibility.skillMatch.missingRequired.map((s) => s.name).join(' · ')
                        : 'None missing'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#17243A]/65">
                      Missing Preferred Skills ({eligibility.skillMatch.missingPreferred.length})
                    </p>
                    <p className="mt-1 text-xs text-[#17243A]/80">
                      {eligibility.skillMatch.missingPreferred.length > 0
                        ? eligibility.skillMatch.missingPreferred.map((s) => s.name).join(' · ')
                        : 'None missing'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#E8E8E5] bg-white p-6">
                <h3 className="font-display text-base font-semibold text-[#17243A]">
                  Qualification &amp; Policy Checks
                </h3>
                <dl className="mt-4 divide-y divide-[#E8E8E5] text-sm">
                  <div className="py-3">
                    <dt className="text-xs font-medium text-[#17243A]/60">Education Requirement</dt>
                    <dd className="mt-1 text-[#17243A]">
                      {eligibility.additionalChecks.educationRequirement}
                    </dd>
                  </div>
                  <div className="py-3">
                    <dt className="text-xs font-medium text-[#17243A]/60">
                      Graduation Year Window ({eligibility.additionalChecks.graduationYear.status})
                    </dt>
                    <dd className="mt-1 text-[#17243A]">
                      {eligibility.additionalChecks.graduationYear.detail}
                    </dd>
                  </div>
                  <div className="py-3">
                    <dt className="text-xs font-medium text-[#17243A]/60">
                      Employment Type ({eligibility.additionalChecks.employmentType.status})
                    </dt>
                    <dd className="mt-1 text-[#17243A]">
                      {eligibility.additionalChecks.employmentType.detail}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        )
      )}
    </div>
  );
}
