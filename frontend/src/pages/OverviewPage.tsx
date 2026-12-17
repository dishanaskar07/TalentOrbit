import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BrainCircuit,
  Briefcase,
  CheckCircle2,
  Cpu,
  FileText,
  Layers,
  Loader2,
  Target,
  TrendingUp,
  Users,
} from 'lucide-react';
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
        <Loader2 className="h-7 w-7 animate-spin text-violet-600" />
      </div>
    );
  }

  const role = user?.role || 'student';

  const chartData = [
    { name: 'Skills', value: Math.min(100, (overview?.skills_count || 0) * 10) },
    { name: 'ATS Score', value: overview?.top_ats_score || 0 },
    { name: 'Readiness', value: overview?.readiness_score || 0 },
    { name: 'Apps', value: Math.min(100, (overview?.applications_count || 0) * 20) },
  ];

  const roleActions =
    role === 'freelancer'
      ? [
          { title: 'Browse AI-Matched Client Projects', to: '/dashboard/freelance', icon: Layers, desc: 'Projects ranked by stack, budget & portfolio relevance.' },
          { title: 'Update Freelancer Profile & Portfolio', to: '/dashboard/profile', icon: Users, desc: 'Configure hourly rate, availability & showcases.' },
          { title: 'Inspect Geniffy Memory', to: '/dashboard/memory', icon: BrainCircuit, desc: 'Review remembered project preferences & client history.' },
        ]
      : role === 'client'
      ? [
          { title: 'Post Project & Rank Freelancers', to: '/dashboard/freelance', icon: Layers, desc: 'Submit your project brief and inspect top AI matches.' },
          { title: 'Inspect Geniffy Memory', to: '/dashboard/memory', icon: BrainCircuit, desc: 'Review remembered project specs & tech preferences.' },
          { title: 'Update Client Organization Profile', to: '/dashboard/profile', icon: Briefcase, desc: 'Set budget & industry preferences.' },
        ]
      : role === 'employer'
      ? [
          { title: 'AI Talent Finder & Pipeline', to: '/dashboard/talent-finder', icon: Users, desc: 'Create hiring specs & rank discoverable candidates.' },
          { title: 'Company & Recruitment Profile', to: '/dashboard/profile', icon: Briefcase, desc: 'Manage organization details and hiring criteria.' },
          { title: 'Inspect Geniffy Memory', to: '/dashboard/memory', icon: BrainCircuit, desc: 'Review remembered candidate searches & preferences.' },
        ]
      : [
          { title: 'Build or Analyze AI Resume', to: '/dashboard/resume', icon: FileText, desc: 'Generate ATS-ready PDFs or upload an existing resume.' },
          { title: 'Discover Ranked Jobs & Internships', to: '/dashboard/jobs', icon: Briefcase, desc: 'Match against live public APIs and demo roles.' },
          { title: 'Analyze Skill Gaps & Roadmap', to: '/dashboard/skill-gap', icon: Target, desc: 'Identify missing skills and track learning progress.' },
        ];

  const kpis = [
    {
      label: 'Technical Skills',
      value: overview?.skills_count ?? 0,
      sub: 'Indexed for matching',
      icon: Cpu,
      tone: 'bg-violet-50 text-violet-600',
    },
    {
      label: 'Top ATS Score',
      value: `${overview?.top_ats_score ?? 0}%`,
      sub: `${overview?.resumes_count ?? 0} saved resume(s)`,
      icon: Award,
      tone: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Role Readiness',
      value: `${overview?.readiness_score ?? 0}%`,
      sub: `${overview?.missing_skills_count ?? 0} skill gap(s) left`,
      icon: TrendingUp,
      tone: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Geniffy Memory Events',
      value: overview?.memory_events_count ?? 0,
      sub: `${overview?.geniffy_synced_count ?? 0} cloud-synced`,
      icon: BrainCircuit,
      tone: 'bg-cyan-50 text-cyan-700',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Executive Welcome Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-950 via-navy-900 to-violet-950 p-6 sm:p-8 text-white shadow-2xl border border-white/10">
        <div className="pointer-events-none absolute -top-24 right-0 h-64 w-64 rounded-full bg-violet-500/20 blur-[90px]" />
        <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 font-mono text-[11px] font-semibold text-cyan-300">
              {role.replace('_', ' ').toUpperCase()} WORKSPACE
            </span>
            <h1 className="mt-3 font-display text-2xl font-extrabold sm:text-3xl">
              Welcome back, {user?.full_name}
            </h1>
            <p className="mt-1.5 text-sm text-slate-300 max-w-2xl">
              {profile?.headline || 'Complete your profile so TalentOrbit AI + Geniffy can personalize every match and roadmap.'}
            </p>
          </div>
          <Link
            to="/dashboard/memory"
            className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-xs font-semibold text-white backdrop-blur-md hover:bg-white/20 transition-all self-start"
          >
            <BrainCircuit className="h-4 w-4 text-cyan-300" />
            <span>
              Geniffy:{' '}
              <strong className={memoryOverview?.geniffy_configured ? 'text-emerald-300' : 'text-amber-300'}>
                {memoryOverview?.geniffy_configured ? 'Connected' : 'API Key Needed'}
              </strong>
            </span>
          </Link>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="premium-card p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">{kpi.label}</span>
                <div className={`flex h-8 w-8 items-center justify-center rounded-xl ${kpi.tone}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-3 font-display text-2xl font-extrabold text-navy-900">{kpi.value}</div>
              <div className="mt-1 text-xs text-slate-500">{kpi.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Role-specific Telemetry */}
      {overview?.role_metrics && Object.keys(overview.role_metrics).length > 0 && (
        <div className="rounded-2xl border border-violet-200/80 bg-gradient-to-r from-violet-50/80 to-blue-50/60 p-5">
          <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-violet-700 mb-3">
            Role Telemetry · {role}
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {Object.entries(overview.role_metrics).map(([k, v]) => (
              <div key={k} className="rounded-xl bg-white p-4 border border-violet-100 shadow-sm">
                <div className="text-xs text-slate-500 capitalize">{k.replace(/_/g, ' ')}</div>
                <div className="mt-1 font-display text-xl font-extrabold text-navy-900">{String(v)}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Next Actions + Chart */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3.5 lg:col-span-7">
          <h3 className="font-display text-base font-bold text-navy-900">Recommended Next Actions</h3>
          <div className="grid gap-3.5">
            {roleActions.map((act) => {
              const Icon = act.icon;
              return (
                <Link
                  key={act.title}
                  to={act.to}
                  className="premium-card group flex items-center justify-between p-5"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-50 to-blue-50 text-violet-600 border border-violet-100 group-hover:scale-105 transition-transform">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="font-display text-sm font-bold text-navy-900">{act.title}</div>
                      <div className="mt-0.5 text-xs text-slate-600">{act.desc}</div>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-400 group-hover:translate-x-1 group-hover:text-violet-600 transition-all shrink-0" />
                </Link>
              );
            })}
          </div>
        </div>

        <div className="premium-card p-6 lg:col-span-5">
          <h3 className="font-display text-base font-bold text-navy-900">Profile &amp; Readiness Snapshot</h3>
          <p className="text-xs text-slate-500 mb-4">Live metrics synced from PostgreSQL</p>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" fontSize={12} stroke="#64748B" />
                <YAxis fontSize={12} stroke="#64748B" domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="value" fill="#7C3AED" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 rounded-xl bg-slate-50 p-3 text-xs text-slate-600 flex items-start gap-2 border border-slate-200/70">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>
              Discoverability:{' '}
              <strong className="text-navy-900">
                {profile?.is_discoverable ? 'Visible to authorized employers' : 'Private (Opt-in via Profile)'}
              </strong>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
