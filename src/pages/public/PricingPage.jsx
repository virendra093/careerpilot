import { Link } from 'react-router-dom';

const PLANS = [
  {
    audience: 'For Individual Candidates',
    name: 'Candidate Workspace',
    price: 'Free / Self-Hosted',
    cadence: 'Full access to all candidate modules',
    limits: [
      { label: 'Candidate Profile & Skill Matrix', value: 'Unlimited skills' },
      { label: 'Job Records & Eligibility Analyzer', value: 'Unlimited analyses' },
      { label: 'Application Pipeline (Table & Kanban)', value: '10 stages + history' },
      { label: 'Resume Manager (PDF & DOCX)', value: '5 MB per file' },
      { label: 'Claude.ai Prompt & JSON Workflow', value: 'Included (No API key required)' },
    ],
    cta: 'Start Your Career Journey',
    to: '/register',
    primary: true,
  },
  {
    audience: 'For Campus Placement Teams (Planned)',
    name: 'Placement Coordinator Edition',
    price: 'Roadmap',
    cadence: 'Role-ready architecture included in schema',
    limits: [
      { label: 'Role-Based Access Control', value: 'Coordinator & Admin roles' },
      { label: 'Curated Campus Job Drives', value: 'Shared verified job board' },
      { label: 'Batch Eligibility Audits', value: 'Graduation-year filters' },
      { label: 'Placement Cell Reporting', value: 'Cohort analytics' },
      { label: 'Deployment Model', value: 'Dedicated MySQL 8 instance' },
    ],
    cta: 'Contact Us',
    to: '/contact',
    primary: false,
  },
];

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-14">
      <p className="text-xs font-semibold tracking-wider text-[#E58B52]">Plans</p>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#17243A] sm:text-4xl">
        Transparent Access for Candidates
      </h1>
      <p className="mt-3 max-w-2xl text-base text-[#17243A]/75">
        CareerPilot gives candidates complete access to eligibility evaluation, tracking, and
        Claude.ai prompt workflows without hidden API fees.
      </p>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {PLANS.map((plan) => (
          <div key={plan.name} className="flex flex-col rounded-xl border border-[#E8E8E5] bg-white p-7">
            <p className="text-xs font-semibold text-[#3F8F72]">{plan.audience}</p>
            <h2 className="mt-1.5 font-display text-xl font-bold text-[#17243A]">{plan.name}</h2>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold text-[#17243A]">{plan.price}</span>
              <span className="text-xs text-[#17243A]/65">{plan.cadence}</span>
            </div>

            <dl className="mt-6 flex-1 divide-y divide-[#E8E8E5] border-y border-[#E8E8E5] text-sm">
              {plan.limits.map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-[#17243A]/75">{row.label}</dt>
                  <dd className="font-mono text-xs font-medium text-[#17243A] tabular-nums">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>

            <Link
              to={plan.to}
              className={`mt-6 inline-flex justify-center rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
                plan.primary
                  ? 'bg-[#17243A] text-white hover:bg-[#233554]'
                  : 'border border-[#E8E8E5] bg-[#F8F7F4] text-[#17243A] hover:bg-[#E8E8E5]/60'
              }`}
            >
              {plan.cta}
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
