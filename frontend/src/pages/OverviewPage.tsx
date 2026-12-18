import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Loader2 } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const OverviewPage: React.FC = () => {
  const { user, profile } = useAuth();
  const [overview, setOverview] = useState<any>(null);
  const [memoryOverview, setMemoryOverview] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [ovRes, memRes] = await Promise.all([
          api.get('/api/dashboard/overview'),
          api.get('/api/memory/overview'),
        ]);
        setOverview(ovRes.data);
        setMemoryOverview(memRes.data);
      } catch {
        // handled cleanly
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-6 w-6 animate-spin text-pine-700" />
      </div>
    );
  }

  const role = user?.role || 'student';
  const rm = overview?.role_metrics || {};

  const kpis =
    role === 'employer'
      ? [
          { label: 'Active hiring specs', value: rm.active_requirements ?? 0, sub: 'Open requirements' },
          { label: 'Discoverable talent', value: rm.discoverable_candidates ?? 0, sub: 'Consent-opted profiles' },
          { label: 'Pipeline candidates', value: rm.pipeline_candidates ?? 0, sub: 'Shortlisted / Interview / Offer' },
          { label: 'Hiring stack skills', value: overview?.skills_count ?? 0, sub: `${overview?.memory_events_count ?? 0} memory log(s)` },
        ]
      : role === 'client'
      ? [
          { label: 'Published projects', value: rm.my_projects ?? 0, sub: 'Active client briefs' },
          { label: 'Proposals received', value: rm.proposals_received ?? 0, sub: 'Freelancer responses' },
          { label: 'Available freelancers', value: rm.available_freelancers ?? 0, sub: 'Verified marketplace profiles' },
          { label: 'Target stack skills', value: overview?.skills_count ?? 0, sub: `${overview?.memory_events_count ?? 0} memory log(s)` },
        ]
      : role === 'freelancer'
      ? [
          { label: 'Technical skills', value: overview?.skills_count ?? 0, sub: `$${rm.hourly_rate ?? 0}/hr rate` },
          { label: 'Top resume ATS', value: `${overview?.top_ats_score ?? 0}%`, sub: `${overview?.resumes_count ?? 0} saved resume(s)` },
          { label: 'Open client projects', value: rm.open_projects ?? 0, sub: 'Ready to match' },
          { label: 'Submitted proposals', value: rm.submitted_proposals ?? 0, sub: `${overview?.memory_events_count ?? 0} memory log(s)` },
        ]
      : [
          { label: 'Technical skills', value: overview?.skills_count ?? 0, sub: 'Indexed for matching' },
          { label: 'Top resume ATS', value: `${overview?.top_ats_score ?? 0}%`, sub: `${overview?.resumes_count ?? 0} saved resume(s)` },
          { label: 'Role readiness', value: `${overview?.readiness_score ?? 0}%`, sub: `${overview?.missing_skills_count ?? 0} missing skill(s)` },
          { label: 'Tracked applications', value: overview?.applications_count ?? 0, sub: `${overview?.saved_opportunities_count ?? 0} saved · ${overview?.memory_events_count ?? 0} memory log(s)` },
        ];

  const chartData =
    role === 'employer'
      ? [
          { name: 'Hiring Specs', value: Math.min(100, (rm.active_requirements || 0) * 35) },
          { name: 'Discoverable', value: Math.min(100, (rm.discoverable_candidates || 0) * 12) },
          { name: 'Pipeline', value: Math.min(100, (rm.pipeline_candidates || 0) * 25) },
          { name: 'Stack Terms', value: Math.min(100, (overview?.skills_count || 0) * 10) },
        ]
      : role === 'client'
      ? [
          { name: 'Projects', value: Math.min(100, (rm.my_projects || 0) * 40) },
          { name: 'Proposals', value: Math.min(100, (rm.proposals_received || 0) * 35) },
          { name: 'Freelancers', value: Math.min(100, (rm.available_freelancers || 0) * 30) },
          { name: 'Stack Terms', value: Math.min(100, (overview?.skills_count || 0) * 10) },
        ]
      : [
          { name: 'Skills', value: Math.min(100, (overview?.skills_count || 0) * 10) },
          { name: 'ATS Score', value: overview?.top_ats_score || 0 },
          { name: 'Readiness', value: overview?.readiness_score || 0 },
          { name: 'Apps', value: Math.min(100, ((overview?.applications_count || rm.submitted_proposals || 0)) * 25) },
        ];

  const roleActions =
    role === 'freelancer'
      ? [
          { title: 'Browse matched client projects', to: '/dashboard/freelance', desc: 'Ranked by skill overlap, portfolio, and rate.' },
          { title: 'Update freelancer profile & portfolio', to: '/dashboard/profile', desc: 'Edit hourly rate, availability, and project history.' },
          { title: 'Inspect Geniffy memory log', to: '/dashboard/memory', desc: 'See stored preferences and sync status.' },
        ]
      : role === 'client'
      ? [
          { title: 'Post project & rank freelancers', to: '/dashboard/freelance', desc: 'Submit a project brief and inspect ranked freelancers.' },
          { title: 'Inspect Geniffy memory log', to: '/dashboard/memory', desc: 'Review stored project requirements and sync status.' },
          { title: 'Update client profile', to: '/dashboard/profile', desc: 'Set company details and budget preferences.' },
        ]
      : role === 'employer'
      ? [
          { title: 'Talent Finder & recruitment pipeline', to: '/dashboard/talent-finder', desc: 'Search discoverable candidates and manage interview stages.' },
          { title: 'Update company profile', to: '/dashboard/profile', desc: 'Manage organization details and hiring stack.' },
          { title: 'Inspect Geniffy memory log', to: '/dashboard/memory', desc: 'Review stored candidate searches and preferences.' },
        ]
      : [
          { title: 'Build or analyze a resume', to: '/dashboard/resume', desc: 'Edit sections, run ATS checks, upload or export PDFs.' },
          { title: 'Search jobs & internships', to: '/dashboard/jobs', desc: 'Rank live public API and sample listings against your resume.' },
          { title: 'Run skill gap analysis', to: '/dashboard/skill-gap', desc: 'Compare your current stack to a target role and track progress.' },
        ];

  return (
    <div className="space-y-8">
      {/* Executive Header Strip */}
      <div className="rounded-lg border border-obsidian-700 bg-obsidian-950 p-6 text-linen-50 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="h-0.5 w-10 bg-brass-500 mb-3" />
          <h1 className="font-display text-2xl font-bold text-linen-50 sm:text-3xl">
            {user?.full_name}
          </h1>
          <p className="mt-1 text-sm text-linen-300 max-w-2xl">
            {profile?.headline || 'Add a headline and skills in My Profile to calibrate matching.'}
          </p>
        </div>
        <div className="rounded-md border border-obsidian-700 bg-obsidian-900 px-3 py-2 text-xs font-mono text-brass-500 self-start sm:self-auto">
          Geniffy: {memoryOverview?.geniffy_configured ? 'Connected' : 'Local snapshot (key unset)'}
        </div>
      </div>

      {/* Role-Specific Metrics Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="rounded-lg border border-linen-300 bg-linen-50 p-5">
            <div className="text-xs font-medium text-obsidian-700">{kpi.label}</div>
            <div className="mt-2 font-mono text-2xl font-semibold text-obsidian-950">{kpi.value}</div>
            <div className="mt-1 text-xs text-slate-600">{kpi.sub}</div>
          </div>
        ))}
      </div>

      {/* Skills / Target Stack Preview */}
      {profile?.technical_skills?.length ? (
        <div className="rounded-lg border border-linen-300 bg-linen-50 p-5">
          <div className="text-xs font-semibold text-obsidian-800 mb-2.5">
            {role === 'employer' || role === 'client' ? 'Target Hiring / Project Stack' : 'Indexed Technical Skills'}
          </div>
          <div className="flex flex-wrap gap-2">
            {profile.technical_skills.map((sk) => (
              <span
                key={sk}
                className="rounded border border-linen-300 bg-linen-100 px-2.5 py-1 font-mono text-xs text-obsidian-900"
              >
                {sk}
              </span>
            ))}
          </div>
        </div>
      ) : null}

      {/* Actions + Chart */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-7">
          <h2 className="font-display text-base font-semibold text-obsidian-950">Next steps</h2>
          <div className="divide-y divide-linen-200 rounded-lg border border-linen-300 bg-linen-50">
            {roleActions.map((act) => (
              <Link
                key={act.title}
                to={act.to}
                className="flex items-center justify-between p-4 hover:bg-linen-100 transition-colors"
              >
                <div>
                  <div className="text-sm font-semibold text-obsidian-950">{act.title}</div>
                  <div className="mt-0.5 text-xs text-slate-600">{act.desc}</div>
                </div>
                <ArrowRight className="h-4 w-4 text-pine-700 shrink-0" />
              </Link>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-linen-300 bg-linen-50 p-6 lg:col-span-5">
          <h2 className="font-display text-base font-semibold text-obsidian-950">Workspace snapshot</h2>
          <p className="text-xs text-slate-600 mb-4">Live counts from your database records</p>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DDD6C7" />
                <XAxis dataKey="name" fontSize={12} stroke="#334155" />
                <YAxis fontSize={12} stroke="#334155" domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FAF8F3',
                    borderRadius: '6px',
                    border: '1px solid #CFC7B6',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="value" fill="#114B3B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 border-t border-linen-200 pt-3 text-xs text-slate-700">
            {role === 'employer' || role === 'client' ? (
              <span>
                Organization: <strong className="text-obsidian-950">{profile?.company_name || 'Not set'}</strong>
              </span>
            ) : (
              <span>
                Employer discoverability:{' '}
                <strong className="text-obsidian-950">
                  {profile?.is_discoverable ? 'Enabled' : 'Private (opt in via My Profile)'}
                </strong>
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
