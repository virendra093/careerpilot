import { Link } from 'react-router-dom';

const STEPS = [
  {
    number: '01',
    title: 'Establish Your Verified Candidate Baseline',
    details:
      'Register and complete your academic background, graduation year, experience in months, and technical skill proficiency levels. CareerPilot calculates profile completion honestly without assuming unlisted credentials.',
  },
  {
    number: '02',
    title: 'Capture Jobs Manually or Paste Descriptions',
    details:
      'Add roles you find across company career pages or paste a raw job description to auto-extract mentioned skills and requirements. Duplicate detection prevents accidentally tracking the same posting twice.',
  },
  {
    number: '03',
    title: 'Inspect Eligibility & Risk Signals Before Applying',
    details:
      'Run the transparent 50/25/15/10 Eligibility Analyzer to see matched skills, missing required vs preferred skills, and completeness/risk warnings before investing hours into an application.',
  },
  {
    number: '04',
    title: 'Track Statuses, Interviews & Follow-Ups',
    details:
      'Link a role-specific resume, move cards across the 10-stage Kanban board, log interview rounds with feedback, and review real analytics on what is converting or where rejections cluster.',
  },
];

export default function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-14">
      <p className="text-xs font-semibold tracking-wider text-[#E58B52]">Workflow</p>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#17243A] sm:text-4xl">
        From Scattered Applications to a Repeatable Strategy
      </h1>
      <p className="mt-4 text-base leading-relaxed text-[#17243A]/75">
        CareerPilot enforces a clear sequence so you spend effort on opportunities where your
        preparation and eligibility align.
      </p>

      <div className="mt-10 space-y-6">
        {STEPS.map((step) => (
          <div key={step.number} className="rounded-xl border border-[#E8E8E5] bg-white p-6">
            <div className="flex items-baseline gap-3">
              <span className="font-mono text-sm font-semibold text-[#E58B52]">{step.number}.</span>
              <h2 className="font-display text-lg font-semibold text-[#17243A]">{step.title}</h2>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#17243A]/75">{step.details}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 flex gap-4">
        <Link
          to="/register"
          className="rounded-lg bg-[#17243A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#233554]"
        >
          Create Candidate Account
        </Link>
        <Link
          to="/features"
          className="rounded-lg border border-[#E8E8E5] bg-white px-5 py-2.5 text-sm font-semibold text-[#17243A]"
        >
          Review Features
        </Link>
      </div>
    </div>
  );
}
