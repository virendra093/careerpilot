import { Link } from 'react-router-dom';

const MODULES = [
  {
    category: 'Candidate Readiness',
    title: 'Profile & Skill Proficiency Matrix',
    description:
      'Maintain graduation details, experience in months, work mode preferences, and a searchable skill inventory across 9 technical and soft-skill categories.',
  },
  {
    category: 'Job Discovery & Entry',
    title: 'Manual Job Entry & JD Text Parser',
    description:
      'Paste a job description to extract skills, work mode, experience window, and employment type automatically, with built-in duplicate checks.',
  },
  {
    category: 'Decision Intelligence',
    title: 'Fresher Eligibility Analyzer',
    description:
      'Evaluate every role with a transparent 50/25/15/10 scoring model that separates required skills from preferred skills and avoids false rejections.',
  },
  {
    category: 'Safety & Verification',
    title: 'Job Completeness & Risk Indicators',
    description:
      'Inspect missing recruiter info, undisclosed salaries, stale posting dates, or payment/PII flags with clear explanations behind every indicator.',
  },
  {
    category: 'Application Pipeline',
    title: '10-Stage Table & Kanban Tracker',
    description:
      'Move applications from Interested through Offer or Rejected using searchable tables or drag-and-drop columns backed by an event history log.',
  },
  {
    category: 'Document Control',
    title: 'Role-Based Resume Manager',
    description:
      'Upload private PDF and DOCX resumes, organize them by engineering role, set a default version, and link the exact resume submitted per application.',
  },
  {
    category: 'Guided Preparation',
    title: 'Claude.ai Prompt & JSON Importer',
    description:
      'Generate structured preparation prompts from real profile and job data without an API subscription, then validate and store Claude’s JSON analysis.',
  },
  {
    category: 'Execution & Insights',
    title: 'Follow-Ups, Interviews & Analytics',
    description:
      'Schedule reminders, record interview round feedback, and inspect skill demand and rejection patterns from your real application history.',
  },
];

export default function FeaturesPage() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-14">
      <div className="grid items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="text-xs font-semibold tracking-wider text-[#E58B52]">Platform Capabilities</p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#17243A] sm:text-4xl">
            Every Tool Needed for a Disciplined Job Search
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#17243A]/75">
            CareerPilot replaces scattered spreadsheets, forgotten tabs, and guesswork with one
            relational workspace built on Node.js, Express, React, and MySQL 8.
          </p>
        </div>
        <div className="overflow-hidden rounded-xl border border-[#E8E8E5] bg-white lg:col-span-5">
          <img
            src="/src/assets/images/careerpilot_interview_prep_1796834312886.jpg"
            alt="Organized project timelines and study notebook on desk"
            referrerPolicy="no-referrer"
            className="h-56 w-full object-cover"
          />
        </div>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {MODULES.map((mod) => (
          <div key={mod.title} className="rounded-xl border border-[#E8E8E5] bg-white p-6">
            <p className="text-xs font-semibold text-[#3F8F72]">{mod.category}</p>
            <h2 className="mt-1.5 font-display text-lg font-semibold text-[#17243A]">{mod.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#17243A]/75">{mod.description}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E8E8E5] bg-white p-6">
        <div>
          <h3 className="font-display text-lg font-semibold text-[#17243A]">
            Ready to organize your job search?
          </h3>
          <p className="mt-1 text-sm text-[#17243A]/70">
            Create a candidate account to access all dashboard modules.
          </p>
        </div>
        <Link
          to="/register"
          className="rounded-lg bg-[#17243A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#233554] whitespace-nowrap shrink-0"
        >
          Start Your Career Journey
        </Link>
      </div>
    </div>
  );
}
