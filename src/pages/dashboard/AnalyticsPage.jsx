import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { EmptyState, LoadingRows } from '../../components/common/UI.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import api from '../../services/api.js';

const CHART_COLORS = ['#17243A', '#E58B52', '#3F8F72', '#4F6D9A', '#C65C5C', '#8C96A5'];

export default function AnalyticsPage() {
  const { showToast } = useAuth();
  const [loading, setLoading] = useState(true);
  const [dash, setDash] = useState(null);
  const [appStats, setAppStats] = useState(null);
  const [skillStats, setSkillStats] = useState(null);

  useEffect(() => {
    let active = true;
    async function loadAnalytics() {
      setLoading(true);
      try {
        const [dRes, aRes, sRes] = await Promise.all([
          api.get('/analytics/dashboard'),
          api.get('/analytics/applications'),
          api.get('/analytics/skills'),
        ]);
        if (!active) return;
        setDash(dRes.data.data);
        setAppStats(aRes.data.data);
        setSkillStats(sRes.data.data);
      } catch (err) {
        if (active) showToast(err.message, 'error');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadAnalytics();
    return () => {
      active = false;
    };
  }, [showToast]);

  if (loading) return <LoadingRows count={5} />;

  const cards = dash?.cards || {};
  const byMonth = appStats?.byMonth || [];
  const byStatus = appStats?.byStatus || [];
  const byRole = appStats?.byRole || [];
  const rejectionReasons = appStats?.rejectionReasons || [];
  const conversion = appStats?.conversion || {};
  const skillsTracker = skillStats?.skillsTracker || [];

  const conversionData = [
    { stage: 'Applied', count: Number(conversion.total_applied || 0) },
    {
      stage: 'Assessment+',
      count: Number(conversion.reached_assessment_or_interview || 0),
    },
    { stage: 'Interview', count: Number(conversion.reached_interview || 0) },
    { stage: 'Offers', count: Number(conversion.offers || 0) },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#17243A]">
          Career Analytics &amp; Skill Demand Tracker
        </h1>
        <p className="mt-1 text-sm text-[#17243A]/70">
          Every chart and demand rating below is calculated directly from your database records.
        </p>
      </div>

      {/* Summary Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Saved Jobs', val: cards.totalJobsSaved ?? 0 },
          { label: 'Total Applications', val: cards.totalApplications ?? 0 },
          { label: 'Interviews Scheduled', val: cards.interviewsScheduled ?? 0 },
          { label: 'Offers / Rejections', val: `${cards.offersReceived ?? 0} / ${cards.rejections ?? 0}` },
        ].map((item) => (
          <div key={item.label} className="rounded-xl border border-[#E8E8E5] bg-white p-5">
            <p className="text-xs font-medium text-[#17243A]/65">{item.label}</p>
            <p className="mt-2 font-mono text-2xl font-semibold text-[#17243A] tabular-nums">
              {item.val}
            </p>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Applications by Month */}
        <div className="rounded-xl border border-[#E8E8E5] bg-white p-6">
          <h2 className="font-display text-base font-semibold text-[#17243A]">
            Applications by Month
          </h2>
          {byMonth.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                title="Not enough application data"
                description="Log applications to visualize your monthly submission cadence."
              />
            </div>
          ) : (
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byMonth}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8E8E5" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#17243A' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#17243A' }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#17243A" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Application Status Distribution */}
        <div className="rounded-xl border border-[#E8E8E5] bg-white p-6">
          <h2 className="font-display text-base font-semibold text-[#17243A]">
            Application Status Distribution
          </h2>
          {byStatus.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                title="No status breakdown yet"
                description="Track applications to view distribution across pipeline stages."
              />
            </div>
          ) : (
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={byStatus}
                    dataKey="count"
                    nameKey="status"
                    cx="50%"
                    cy="50%"
                    outerRadius={85}
                    label={({ status, count }) => `${status}: ${count}`}
                  >
                    {byStatus.map((entry, idx) => (
                      <Cell key={entry.status} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Interview Conversion */}
        <div className="rounded-xl border border-[#E8E8E5] bg-white p-6">
          <h2 className="font-display text-base font-semibold text-[#17243A]">
            Interview Conversion Pipeline
          </h2>
          {Number(conversion.total_applied || 0) === 0 ? (
            <div className="mt-4">
              <EmptyState
                title="No submitted applications yet"
                description="Once applications move to Applied or beyond, conversion stages will calculate here."
              />
            </div>
          ) : (
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={conversionData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8E8E5" />
                  <XAxis dataKey="stage" tick={{ fontSize: 12, fill: '#17243A' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#17243A' }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#3F8F72" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Applications by Role & Rejection Reasons */}
        <div className="rounded-xl border border-[#E8E8E5] bg-white p-6 space-y-5">
          <div>
            <h2 className="font-display text-base font-semibold text-[#17243A]">
              Applications by Job Role
            </h2>
            {byRole.length === 0 ? (
              <p className="mt-2 text-xs text-[#17243A]/65">No applications recorded yet.</p>
            ) : (
              <div className="mt-3 divide-y divide-[#E8E8E5] text-sm">
                {byRole.map((r) => (
                  <div key={r.role} className="flex justify-between py-2">
                    <span className="text-[#17243A]">{r.role}</span>
                    <span className="font-mono font-semibold tabular-nums">{r.count}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-[#E8E8E5] pt-4">
            <h3 className="font-display text-sm font-semibold text-[#17243A]">
              Recorded Rejection Reasons
            </h3>
            {rejectionReasons.length === 0 ? (
              <p className="mt-1.5 text-xs text-[#17243A]/65">
                No rejection categories logged. Record reasons on rejected applications to reveal
                patterns.
              </p>
            ) : (
              <div className="mt-2 divide-y divide-[#E8E8E5] text-sm">
                {rejectionReasons.map((rej) => (
                  <div key={rej.category} className="flex justify-between py-1.5">
                    <span className="text-[#C65C5C]">{rej.category}</span>
                    <span className="font-mono font-semibold tabular-nums">{rej.count}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Skill Demand Tracker */}
      <div className="rounded-xl border border-[#E8E8E5] bg-white p-6">
        <h2 className="font-display text-lg font-bold text-[#17243A]">
          Skill Demand Tracker (Calculated From Stored Jobs)
        </h2>
        <p className="mt-1 text-xs text-[#17243A]/65">
          Compares technical skills requested across available job records against your current
          proficiency levels.
        </p>

        {skillsTracker.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              title="No job skill demand records yet"
              description="Add jobs with required or preferred skills in Discover Jobs to calculate skill demand."
            />
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#E8E8E5] text-xs font-semibold text-[#17243A]/60">
                  <th className="py-2.5 pr-4">Skill</th>
                  <th className="py-2.5 pr-4">Category</th>
                  <th className="py-2.5 pr-4">Jobs Requesting</th>
                  <th className="py-2.5 pr-4">Job Demand</th>
                  <th className="py-2.5 pr-4">Your Level</th>
                  <th className="py-2.5">Recommendation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E8E5]">
                {skillsTracker.map((row) => (
                  <tr key={row.skill_id} className="hover:bg-[#F8F7F4]/60">
                    <td className="py-2.5 pr-4 font-semibold text-[#17243A]">
                      {row.name}
                      {row.matches_preferred_role && (
                        <span className="ml-2 text-[11px] font-normal text-[#3F8F72]">
                          · Preferred Role
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 pr-4 text-xs text-[#17243A]/70">{row.category}</td>
                    <td className="py-2.5 pr-4 font-mono text-xs tabular-nums">{row.job_count}</td>
                    <td className="py-2.5 pr-4 text-xs font-medium text-[#17243A]">{row.demand}</td>
                    <td
                      className={`py-2.5 pr-4 text-xs font-medium ${
                        row.your_level === 'Missing' ? 'text-[#C65C5C]' : 'text-[#3F8F72]'
                      }`}
                    >
                      {row.your_level}
                    </td>
                    <td className="py-2.5 text-xs font-semibold text-[#E58B52]">
                      {row.recommendation}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
