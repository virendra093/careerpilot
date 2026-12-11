import { ArrowRight, Check, ChevronDown, ChevronUp, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

const PROBLEMS = [
  {
    num: '01',
    title: 'Scattered Opportunities & Hidden Experience Gates',
    body: 'Listings spread across portals often carry "fresher" tags while buried paragraphs ask for 2+ years of prior work.',
  },
  {
    num: '02',
    title: 'Blind Applications & Generic Resumes',
    body: 'Submitting the same resume to every role without checking required versus preferred skills leads to silent rejections.',
  },
  {
    num: '03',
    title: 'Missed Follow-Ups & Unclear Skill Gaps',
    body: 'Without structured tracking, candidates forget assessment deadlines, lose interview context, and never spot recurring rejection patterns.',
  },
  {
    num: '04',
    title: 'Suspicious or Incomplete Postings',
    body: 'Missing company websites, absent salary ranges, outdated posting dates, or upfront fee requests waste valuable time.',
  },
];

const FAQS = [
  {
    q: 'Does CareerPilot require a paid AI API subscription?',
    a: 'No. CareerPilot includes a built-in Claude.ai Career Assistant workflow. It generates a grounded prompt from your profile and job record that you can copy into Claude.ai, then validates and stores the returned JSON analysis locally in your workspace.',
  },
  {
    q: 'How does the Fresher Eligibility Analyzer calculate scores?',
    a: 'It uses a transparent, inspectable weighting: Skills compatibility (50%), Experience eligibility (25%), Location compatibility (15%), and Technology compatibility (10%). Missing job fields are never penalized as mismatches, and the score is a requirement check—not a hiring probability.',
  },
  {
    q: 'Does CareerPilot scrape external job websites?',
    a: 'No. CareerPilot respects third-party terms of service. You can add opportunities manually, paste a job description to extract structured requirements, or attach external application links.',
  },
  {
    q: 'Can I keep different resumes for different engineering roles?',
    a: 'Yes. The Resume Manager lets you upload PDF and DOCX files, categorize them by role (for example Backend, Frontend, or QA Automation), mark a default resume, and link the exact version used for each application.',
  },
];

export default function HomePage() {
  const [previewTab, setPreviewTab] = useState('eligibility');
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div>
      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-6 pb-16 pt-12 lg:pt-20">
        <div className="grid items-stretch gap-12 lg:grid-cols-12">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-xs font-semibold tracking-wider text-[#E58B52]">
              Built for Engineering Graduates &amp; Freshers
            </p>
            <h1
              className="mt-3 font-display text-4xl font-bold tracking-tight text-[#17243A] sm:text-5xl"
              style={{ textWrap: 'balance', lineHeight: 1.1 }}
            >
              Stop Applying Randomly. Start Applying Strategically.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#17243A]/75 sm:text-lg">
              CareerPilot helps you discover relevant opportunities, understand your job readiness,
              organize applications, and prepare for your next career move.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-lg bg-[#17243A] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#233554] whitespace-nowrap shrink-0"
              >
                Start Your Career Journey
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/features"
                className="inline-flex items-center rounded-lg border border-[#E8E8E5] bg-white px-5 py-3 text-sm font-semibold text-[#17243A] transition-colors hover:border-[#17243A]/30 whitespace-nowrap shrink-0"
              >
                Explore Features
              </Link>
            </div>
          </div>

          {/* Realistic Interactive Product Preview */}
          <div className="lg:col-span-6">
            <div className="flex h-full flex-col rounded-xl border border-[#E8E8E5] bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8E8E5] pb-4">
                <div>
                  <p className="text-xs font-medium text-[#17243A]/60">Interactive Workspace Preview</p>
                  <p className="font-display text-sm font-semibold text-[#17243A]">
                    Junior Backend Engineer · Sample Evaluation
                  </p>
                </div>
                <div className="flex items-center gap-1 rounded-lg bg-[#F8F7F4] p-1">
                  {[
                    { id: 'eligibility', label: 'Eligibility' },
                    { id: 'pipeline', label: 'Pipeline' },
                    { id: 'risk', label: 'Risk Check' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setPreviewTab(tab.id)}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        previewTab === tab.id
                          ? 'bg-white text-[#17243A] shadow-sm'
                          : 'text-[#17243A]/65 hover:text-[#17243A]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {previewTab === 'eligibility' && (
                <div className="mt-5 flex-1 space-y-5">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-xs font-medium text-[#17243A]/60">
                        Transparent Requirement Alignment
                      </span>
                      <div className="mt-1 flex items-center gap-3">
                        <span className="font-mono text-3xl font-semibold text-[#17243A] tabular-nums">
                          84 / 100
                        </span>
                        <span className="text-xs font-semibold text-[#3F8F72]">
                          Eligible · Recommended: Apply
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 border-t border-[#E8E8E5] pt-4">
                    {[
                      { label: 'Skills Compatibility (50%)', score: '42 / 50', pct: 84 },
                      { label: 'Experience Eligibility (25%)', score: '25 / 25', pct: 100 },
                      { label: 'Location Compatibility (15%)', score: '10 / 15', pct: 67 },
                      { label: 'Technology Alignment (10%)', score: '7 / 10', pct: 70 },
                    ].map((row) => (
                      <div key={row.label}>
                        <div className="flex justify-between text-xs">
                          <span className="font-medium text-[#17243A]">{row.label}</span>
                          <span className="font-mono text-[#17243A]/75 tabular-nums">
                            {row.score}
                          </span>
                        </div>
                        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#F8F7F4]">
                          <div
                            className="h-full rounded-full bg-[#17243A]"
                            style={{ width: `${row.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-[#E8E8E5] pt-4 text-xs text-[#17243A]/75">
                    <p>
                      <strong className="text-[#17243A]">Matching:</strong> Java · MySQL · REST APIs · Git
                    </p>
                    <p className="mt-1">
                      <strong className="text-[#17243A]">Preferred Gap:</strong> Spring Boot
                    </p>
                  </div>
                </div>
              )}

              {previewTab === 'pipeline' && (
                <div className="mt-5 flex-1 space-y-3">
                  <p className="text-xs text-[#17243A]/65">
                    10-stage pipeline with transactional status history and linked resume versions.
                  </p>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {[
                      { stage: 'Ready to Apply', company: 'Northbridge Systems', role: 'Jr. Backend Engineer', meta: 'Resume v2 · Today' },
                      { stage: 'Assessment', company: 'Clearledger Tech', role: 'Associate Frontend', meta: 'Due in 2 days' },
                      { stage: 'Technical Interview', company: 'Gridline Cloud', role: 'QA Automation', meta: 'Round 2 · Online' },
                    ].map((card) => (
                      <div
                        key={card.stage}
                        className="rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] p-3"
                      >
                        <p className="text-xs font-semibold text-[#E58B52]">{card.stage}</p>
                        <p className="mt-1.5 text-sm font-semibold text-[#17243A]">{card.role}</p>
                        <p className="text-xs text-[#17243A]/70">{card.company}</p>
                        <p className="mt-2 font-mono text-[11px] text-[#17243A]/60">{card.meta}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {previewTab === 'risk' && (
                <div className="mt-5 flex-1 space-y-4">
                  <div className="flex items-start gap-3 rounded-lg border border-[#E8E8E5] bg-[#F8F7F4] p-4">
                    <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#E58B52]" />
                    <div className="text-xs leading-relaxed text-[#17243A]/85">
                      <p className="font-semibold text-[#17243A]">Needs Verification</p>
                      <ul className="mt-1.5 list-disc space-y-1 pl-4">
                        <li>Salary range is not disclosed on the listing.</li>
                        <li>Recruiter contact details are missing.</li>
                        <li>Company HTTPS website and 0–1 yr requirement verified present.</li>
                      </ul>
                    </div>
                  </div>
                  <p className="text-xs text-[#17243A]/60">
                    CareerPilot provides informational risk indicators. It does not guarantee that a
                    job or employer is genuine.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Problem & Solution Band */}
      <section className="border-y border-[#E8E8E5] bg-white py-16">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#17243A] sm:text-3xl">
              Why Freshers Lose Momentum in Job Searching
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#17243A]/70">
              Applying to dozens of unverified listings without checking eligibility or organizing
              follow-ups burns energy without building signal.
            </p>
          </div>

          <div className="mt-10 grid gap-8 sm:grid-cols-2">
            {PROBLEMS.map((item) => (
              <div key={item.num} className="border-t border-[#E8E8E5] pt-5">
                <span className="font-mono text-xs font-semibold text-[#E58B52]">{item.num}.</span>
                <h3 className="mt-2 font-display text-lg font-semibold text-[#17243A]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#17243A]/75">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Asymmetric Feature Bento */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#17243A] sm:text-3xl">
              One Structured System From Discovery to Offer
            </h2>
            <p className="mt-2 text-base text-[#17243A]/70">
              Every module connects directly to your MySQL-backed candidate profile and skill matrix.
            </p>
          </div>
          <Link
            to="/features"
            className="text-sm font-semibold text-[#17243A] underline underline-offset-4 hover:text-[#E58B52] whitespace-nowrap shrink-0"
          >
            View all 12 modules
          </Link>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <div className="rounded-xl border border-[#E8E8E5] bg-white p-6 md:col-span-2">
            <p className="text-xs font-semibold text-[#3F8F72]">Core Decision Engine</p>
            <h3 className="mt-2 font-display text-xl font-semibold text-[#17243A]">
              Fresher Eligibility &amp; Risk Analyzer
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#17243A]/75">
              Compare your profile, graduation year, experience in months, and technical skills
              against any pasted or saved job description. Inspect the exact 50/25/15/10 breakdown
              alongside completeness and risk flags before spending time applying.
            </p>
          </div>

          <div className="rounded-xl border border-[#E8E8E5] bg-white p-6">
            <p className="text-xs font-semibold text-[#E58B52]">No API Key Required</p>
            <h3 className="mt-2 font-display text-xl font-semibold text-[#17243A]">
              Claude.ai Prompt Workflow
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#17243A]/75">
              Generate grounded prompts from your verified profile, paste Claude&apos;s JSON output,
              and save interview prep and learning roadmaps.
            </p>
          </div>

          <div className="rounded-xl border border-[#E8E8E5] bg-white p-6">
            <p className="text-xs font-semibold text-[#17243A]/60">Workflow &amp; History</p>
            <h3 className="mt-2 font-display text-xl font-semibold text-[#17243A]">
              Table &amp; Kanban Tracking
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#17243A]/75">
              Move applications across 10 stages with drag-and-drop, link exact resume versions, and
              retain an audit timeline of every status change.
            </p>
          </div>

          <div className="rounded-xl border border-[#E8E8E5] bg-white p-6 md:col-span-2">
            <p className="text-xs font-semibold text-[#17243A]/60">Data-Backed Insights</p>
            <h3 className="mt-2 font-display text-xl font-semibold text-[#17243A]">
              Career Analytics, Skill Demand &amp; Follow-Up Reminders
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#17243A]/75">
              See which skills appear most across your saved jobs, track rejection patterns, and
              manage interview rounds and follow-up deadlines from one calm workspace.
            </p>
          </div>
        </div>
      </section>

      {/* Three-Step Process */}
      <section className="border-y border-[#E8E8E5] bg-white py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#17243A] sm:text-3xl">
            How CareerPilot Works in Three Steps
          </h2>

          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {[
              {
                step: '01. Build Your Profile & Skill Matrix',
                text: 'Record your degree, graduation year, experience in months, preferred roles, and honest skill proficiency levels.',
              },
              {
                step: '02. Add Jobs & Check Eligibility',
                text: 'Paste job descriptions or add external job links. Run the transparent 50/25/15/10 eligibility and risk verification check.',
              },
              {
                step: '03. Track, Prepare & Follow Up',
                text: 'Link the right resume, track every stage on the Kanban board, log interview rounds, and never miss a follow-up.',
              },
            ].map((item) => (
              <div key={item.step} className="rounded-xl border border-[#E8E8E5] bg-[#F8F7F4] p-6">
                <h3 className="font-display text-base font-semibold text-[#17243A]">{item.step}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#17243A]/75">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits for Freshers */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#17243A] sm:text-3xl">
              Designed Specifically for Entry-Level Candidates
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#17243A]/75">
              Most job trackers are built for experienced sales pipelines. CareerPilot focuses on
              fresher eligibility, graduation-year windows, skill gaps, and structured learning.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-[#17243A]/85">
              {[
                'Distinguishes required skills from preferred skills honestly',
                'Flags missing salary, old posting dates, or payment requests',
                'Tracks rejection reasons to reveal actionable patterns',
                'Ranks skill demand directly from the jobs you save and analyze',
              ].map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#3F8F72]" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="overflow-hidden rounded-xl border border-[#E8E8E5] bg-white">
            <img
              src="/src/assets/images/careerpilot_strategy_desk_1796834313667.jpg"
              alt="Software engineering graduate organizing job applications and technical notes"
              referrerPolicy="no-referrer"
              className="h-72 w-full object-cover sm:h-80"
            />
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="border-t border-[#E8E8E5] bg-white py-16">
        <div className="mx-auto max-w-4xl px-6">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#17243A] sm:text-3xl">
            Frequently Asked Questions
          </h2>
          <div className="mt-8 divide-y divide-[#E8E8E5] border-y border-[#E8E8E5]">
            {FAQS.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <div key={faq.q} className="py-4">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : index)}
                    className="flex w-full items-center justify-between gap-4 text-left"
                  >
                    <span className="font-display text-base font-semibold text-[#17243A]">
                      {faq.q}
                    </span>
                    {isOpen ? (
                      <ChevronUp className="h-5 w-5 shrink-0 text-[#17243A]/60" />
                    ) : (
                      <ChevronDown className="h-5 w-5 shrink-0 text-[#17243A]/60" />
                    )}
                  </button>
                  {isOpen && (
                    <p className="mt-3 text-sm leading-relaxed text-[#17243A]/75">{faq.a}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="flex flex-col items-start justify-between gap-6 rounded-xl bg-[#17243A] px-8 py-10 text-white md:flex-row md:items-center">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight">
              Bring Structure to Your Next Opportunity
            </h2>
            <p className="mt-2 max-w-xl text-sm text-white/80">
              Create your candidate workspace, map your skills, and evaluate your next role with
              clarity.
            </p>
          </div>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 rounded-lg bg-[#E58B52] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#d87c42] whitespace-nowrap shrink-0"
          >
            Start Your Career Journey
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
