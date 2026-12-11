import { ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState, LoadingRows } from '../../components/common/UI.jsx';
import api from '../../services/api.js';

export default function OverviewPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dashboard, setDashboard] = useState(null);
  const [profileCompletion, setProfileCompletion] = useState(0);
  const [recentApps, setRecentApps] = useState([]);
  const [upcomingReminders, setUpcomingReminders] = useState([]);

  useEffect(() => {
    let active = true;
    async function loadOverview() {
      setLoading(true);
      setError('');
      try {
        const [analyticsRes, profileRes, appsRes, remindersRes] = await Promise.all([
          api.get('/analytics/dashboard'),
          api.get('/profile'),
          api.get('/applications'),
          api.get('/reminders'),
        ]);
        if (!active) return;
        setDashboard(analyticsRes.data.data);
        setProfileCompletion(Number(profileRes.data.data?.completionPercentage ?? 0));
        setRecentApps((appsRes.data.data?.applications || []).slice(0, 5));
        setUpcomingReminders(
          (remindersRes.data.data?.reminders || []).filter((r) => !r.is_completed).slice(0, 5)
        );
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadOverview();
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <LoadingRows count={5} />;

  if (error) {
    return (
      <div className="rounded-xl border border-[#C65C5C]/40 bg-white p-6 text-sm text-[#C65C5C]">
        {error}
      </div>
    );
  }

  const cards = dashboard?.cards || {};
  const insights = dashboard?.insights || [];

  const metricGrid = [
    { label: 'Total Jobs Saved', value: cards.totalJobsSaved ?? 0 },
    { label: 'Total Applications', value: cards.totalApplications ?? 0 },
    { label: 'Applications This Month', value: cards.applicationsThisMonth ?? 0 },
    { label: 'Interviews Scheduled', value: cards.interviewsScheduled ?? 0 },
    { label: 'Offers Received', value: cards.offersReceived ?? 0 },
    { label: 'Rejections', value: cards.rejections ?? 0 },
    { label: 'Pending Follow-Ups', value: cards.pendingFollowUps ?? 0 },
    { label: 'Profile Completion', value: `${profileCompletion}%` },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#17243A]">Career Overview</h1>
          <p className="mt-1 text-sm text-[#17243A]/70">
            Live metrics calculated directly from your saved jobs, applications, and reminders.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/dashboard/jobs"
            className="rounded-lg bg-[#17243A] px-4 py-2 text-sm font-medium text-white hover:bg-[#233554] whitespace-nowrap shrink-0"
          >
            Add or Discover Jobs
          </Link>
          <Link
            to="/dashboard/analyzer"
            className="rounded-lg border border-[#E8E8E5] bg-white px-4 py-2 text-sm font-medium text-[#17243A] hover:bg-[#F8F7F4] whitespace-nowrap shrink-0"
          >
            Run Eligibility Check
          </Link>
        </div>
      </div>

      {/* Metrics Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metricGrid.map((m) => (
          <div key={m.label} className="rounded-xl border border-[#E8E8E5] bg-white p-5">
            <p className="text-xs font-medium text-[#17243A]/65">{m.label}</p>
            <p className="mt-2 font-mono text-2xl font-semibold text-[#17243A] tabular-nums">
              {m.value}
            </p>
          </div>
        ))}
      </div>

      {/* Data-Backed Insights */}
      <div className="rounded-xl border border-[#E8E8E5] bg-white p-6">
        <h2 className="font-display text-base font-semibold text-[#17243A]">
          Workspace Insights
        </h2>
        {insights.length > 0 ? (
          <ul className="mt-3 space-y-2 text-sm text-[#17243A]/80">
            {insights.map((line) => (
              <li key={line} className="border-t border-[#E8E8E5] pt-2 first:border-t-0 first:pt-0">
                {line}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-[#17243A]/65">
            Insights will appear automatically as you save jobs, log applications, and schedule
            follow-ups.
          </p>
        )}
      </div>

      {/* Recent Applications & Pending Follow-Ups */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-[#E8E8E5] bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-[#17243A]">
              Recent Applications
            </h2>
            <Link
              to="/dashboard/applications"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#17243A] hover:text-[#E58B52]"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentApps.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                title="No applications tracked yet"
                description="Create your first application record from a job or directly in My Applications."
              />
            </div>
          ) : (
            <div className="mt-4 divide-y divide-[#E8E8E5]">
              {recentApps.map((app) => (
                <div key={app.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#17243A]">{app.position_title}</p>
                    <p className="truncate text-xs text-[#17243A]/65">
                      {app.company_name} · {String(app.application_date).slice(0, 10)}
                    </p>
                  </div>
                  <span className="font-mono text-xs font-medium text-[#E58B52] whitespace-nowrap shrink-0">
                    {app.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-[#E8E8E5] bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-[#17243A]">
              Open Follow-Up Reminders
            </h2>
            <Link
              to="/dashboard/follow-ups"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#17243A] hover:text-[#E58B52]"
            >
              Manage <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {upcomingReminders.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                title="No open reminders"
                description="Add follow-up, assessment, or skill-learning reminders to stay on schedule."
              />
            </div>
          ) : (
            <div className="mt-4 divide-y divide-[#E8E8E5]">
              {upcomingReminders.map((rem) => (
                <div key={rem.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#17243A]">{rem.title}</p>
                    <p className="truncate text-xs text-[#17243A]/65">
                      {rem.reminder_type} · {rem.priority} Priority
                    </p>
                  </div>
                  <span className="font-mono text-xs text-[#17243A]/75 tabular-nums whitespace-nowrap shrink-0">
                    {String(rem.reminder_date).slice(0, 10)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
