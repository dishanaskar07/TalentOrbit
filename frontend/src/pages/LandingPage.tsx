import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BrainCircuit,
  Briefcase,
  Building2,
  CheckCircle2,
  Compass,
  Cpu,
  Database,
  FileText,
  GraduationCap,
  Layers,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
  Zap,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Navbar } from '../components/Navbar';

const ANALYTICS_DATA = [
  { week: 'Week 1', matchPrecision: 74, skillReadiness: 52 },
  { week: 'Week 2', matchPrecision: 79, skillReadiness: 61 },
  { week: 'Week 3', matchPrecision: 84, skillReadiness: 70 },
  { week: 'Week 4', matchPrecision: 88, skillReadiness: 78 },
  { week: 'Week 5', matchPrecision: 92, skillReadiness: 86 },
  { week: 'Week 6', matchPrecision: 95, skillReadiness: 91 },
];

const MODULES = [
  {
    icon: FileText,
    title: 'AI Resume Builder',
    tag: '01 · Resumes',
    desc: 'Generate ATS-optimized resumes with live split-pane preview, bullet rewriting, PDF upload parsing, and crisp ReportLab PDF export.',
    accent: 'from-violet-600 to-indigo-600',
    highlights: ['3 Executive Templates', 'Live ATS Scoring', 'PDF Parse & Export'],
  },
  {
    icon: Briefcase,
    title: 'Job & Internship Finder',
    tag: '02 · Discovery',
    desc: 'Analyses your resume, builds smart search queries across live public APIs & top career portals, and ranks matches with transparent scoring.',
    accent: 'from-blue-600 to-cyan-500',
    highlights: ['Live Public API + Demo', 'Explainable Match %', 'Application Tracker'],
  },
  {
    icon: Layers,
    title: 'Freelancer–Client Matching',
    tag: '03 · Marketplace',
    desc: 'Two-sided marketplace matching freelancers and client briefs by technical stack, portfolio relevance, availability, and budget fit.',
    accent: 'from-fuchsia-600 to-violet-600',
    highlights: ['Portfolio Scoring', 'Proposal Workflow', 'Client Invitations'],
  },
  {
    icon: Users,
    title: 'AI Talent Finder',
    tag: '04 · Recruiting',
    desc: 'Startups and employers search explicitly discoverable candidates, inspect multi-factor rankings, and manage hiring pipelines.',
    accent: 'from-emerald-600 to-teal-500',
    highlights: ['Consent-First Search', 'Candidate Shortlisting', 'Stage Pipeline'],
  },
  {
    icon: Target,
    title: 'Smart Skill Gap Analyzer',
    tag: '05 · Upskilling',
    desc: 'Compares your stack against target roles, exposes missing skills, builds prioritized learning roadmaps, and remembers progress in Geniffy.',
    accent: 'from-amber-500 to-orange-500',
    highlights: ['Role Benchmarks', 'JD Skill Extraction', 'Progress Memory'],
  },
];

const ROLE_TABS = [
  {
    id: 'student',
    label: 'Students & Job Seekers',
    icon: GraduationCap,
    headline: 'Go from raw resume to ranked internships & a clear upskilling path.',
    bullets: [
      'Build or upload your PDF resume for instant ATS scoring and skill extraction',
      'Discover internships & roles ranked by skill overlap, semantics, and work mode',
      'Track missing skills in Geniffy memory and watch readiness rise as you learn',
    ],
    sampleBadge: 'Python Developer Intern — 94% Match',
  },
  {
    id: 'freelancer',
    label: 'Freelancers',
    icon: Zap,
    headline: 'Win projects aligned with your portfolio, rate, and weekly availability.',
    bullets: [
      'Showcase portfolio projects, hourly rate, and preferred project categories',
      'Automatically rank open client briefs by stack and budget compatibility',
      'Submit tailored proposals while Geniffy remembers your preferred project types',
    ],
    sampleBadge: 'AI Copilot MVP Brief — 91% Fit',
  },
  {
    id: 'client',
    label: 'Clients',
    icon: Briefcase,
    headline: 'Submit a project brief and immediately see top-ranked freelancers.',
    bullets: [
      'Define required stack, budget range (fixed or hourly), and timeline',
      'Get explainable freelancer rankings with matched vs. missing skill clarity',
      'Invite top matches directly with preferences saved in your Geniffy space',
    ],
    sampleBadge: '2 Vetted Builders Shortlisted',
  },
  {
    id: 'employer',
    label: 'Employers & Startups',
    icon: Building2,
    headline: 'Hire faster with consent-first, explainable candidate discovery.',
    bullets: [
      'Search only candidates who explicitly opted into profile discoverability',
      'Rank talent across skills, education, projects, certifications, and location',
      'Move candidates smoothly across Saved → Shortlisted → Interview → Offer',
    ],
    sampleBadge: '100% Consent-Verified Pipeline',
  },
];

const DEMO_TESTIMONIALS = [
  {
    name: 'Aarav Sharma',
    role: 'B.Tech CS Student · Demo Profile',
    initials: 'AS',
    quote:
      'TalentOrbit surfaced my missing Scikit-learn and Feature Engineering skills, stored my roadmap in Geniffy memory, and ranked my ML Internship matches at 91%.',
  },
  {
    name: 'Sara Deshmukh',
    role: 'Founder, NovaFlow · Demo Client',
    initials: 'SD',
    quote:
      'Instead of reading dozens of generic profiles, the AI matching engine surfaced vetted React + FastAPI freelancers with clear budget and portfolio breakdowns.',
  },
  {
    name: 'Vikram Mehta',
    role: 'VP Engineering, OrbitStack · Demo Employer',
    initials: 'VM',
    quote:
      'Consent-first candidate discovery combined with multi-factor scoring cut our initial shortlist review from days down to minutes.',
  },
];

export const LandingPage: React.FC = () => {
  const [activeRoleTab, setActiveRoleTab] = useState('student');
  const currentRole = ROLE_TABS.find((r) => r.id === activeRoleTab) || ROLE_TABS[0];

  return (
    <div className="min-h-screen bg-navy-950 text-white">
      <Navbar />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-grid-dark pt-16 pb-24 sm:pt-24 sm:pb-32">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-48 left-1/4 h-[500px] w-[500px] rounded-full bg-violet-600/20 blur-[140px]" />
          <div className="absolute top-12 right-1/5 h-[420px] w-[420px] rounded-full bg-blue-600/20 blur-[140px]" />
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-navy-950 to-transparent" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="lg:col-span-7"
            >
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-4 py-1.5 text-xs font-semibold text-violet-200 shadow-glow">
                <Sparkles className="h-3.5 w-3.5 text-violet-300" />
                Where Talent Meets Opportunity · Powered by Geniffy Memory
              </div>

              <h1 className="font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[58px] leading-[1.06]">
                Your Talent. Your Future.{' '}
                <span className="gradient-text">One Intelligent Platform.</span>
              </h1>

              <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                TalentOrbit AI connects students, job seekers, freelancers, clients, and startups
                through one explainable AI matching engine — backed by persistent Geniffy user
                memory spaces that remember your growth over time.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/auth?mode=register"
                  className="gradient-btn inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold"
                >
                  Get Started Free <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/auth?mode=login"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md hover:bg-white/[0.12] transition-all"
                >
                  Explore Opportunities <Compass className="h-4 w-4 text-cyan-300" />
                </Link>
              </div>

              <div className="mt-11 grid grid-cols-3 gap-6 border-t border-white/10 pt-7">
                <div>
                  <div className="font-display text-2xl font-extrabold text-white">5 Modules</div>
                  <div className="mt-0.5 text-xs text-slate-400">Unified AI Workspace</div>
                </div>
                <div>
                  <div className="font-display text-2xl font-extrabold text-white">2-Sided</div>
                  <div className="mt-0.5 text-xs text-slate-400">People &amp; Organizations</div>
                </div>
                <div>
                  <div className="font-display text-2xl font-extrabold text-cyan-300">Geniffy</div>
                  <div className="mt-0.5 text-xs text-slate-400">Isolated Memory Spaces</div>
                </div>
              </div>
            </motion.div>

            {/* ANIMATED LIVE ECOSYSTEM VISUAL */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.1 }}
              className="lg:col-span-5"
            >
              <div className="relative mx-auto flex h-[410px] max-w-[440px] items-center justify-center rounded-3xl border border-white/10 bg-gradient-to-b from-navy-900/90 to-navy-950/95 p-6 shadow-glow">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
                  className="absolute h-80 w-80 rounded-full border border-dashed border-violet-400/25"
                />
                <motion.div
                  animate={{ rotate: -360 }}
                  transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
                  className="absolute h-52 w-52 rounded-full border border-blue-400/25"
                />

                {/* Central Core */}
                <div className="relative z-10 flex h-32 w-32 flex-col items-center justify-center rounded-3xl bg-gradient-to-br from-violet-600 via-indigo-600 to-blue-600 p-3 text-center shadow-2xl shadow-violet-600/40 ring-4 ring-white/10">
                  <Cpu className="h-7 w-7 text-white mb-1.5" />
                  <span className="font-display text-xs font-extrabold leading-tight">Central AI</span>
                  <span className="text-[10px] text-violet-100 mt-0.5">TF-IDF + Skills</span>
                  <span className="mt-1.5 rounded-full bg-black/25 px-2 py-0.5 text-[9px] font-semibold text-cyan-200">
                    Geniffy Synced
                  </span>
                </div>

                {/* Floating Cards */}
                <motion.div
                  animate={{ y: [-4, 5, -4] }}
                  transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
                  className="glass-dark absolute top-5 left-5 rounded-2xl px-3.5 py-2.5 shadow-xl"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-500/20 text-cyan-300">
                      <GraduationCap className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">ML Intern</div>
                      <div className="text-[10px] font-semibold text-emerald-400">94% Match Score</div>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  animate={{ y: [5, -4, 5] }}
                  transition={{ duration: 4.1, repeat: Infinity, ease: 'easeInOut' }}
                  className="glass-dark absolute top-5 right-5 rounded-2xl px-3.5 py-2.5 shadow-xl"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-500/20 text-violet-300">
                      <Building2 className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">Employers</div>
                      <div className="text-[10px] font-semibold text-violet-300">Consent-Verified</div>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  animate={{ y: [-3, 5, -3] }}
                  transition={{ duration: 3.9, repeat: Infinity, ease: 'easeInOut' }}
                  className="glass-dark absolute bottom-5 left-5 rounded-2xl px-3.5 py-2.5 shadow-xl"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/20 text-amber-300">
                      <Zap className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">Freelancers</div>
                      <div className="text-[10px] font-semibold text-amber-300">Portfolio Ranked</div>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  animate={{ y: [4, -4, 4] }}
                  transition={{ duration: 4.3, repeat: Infinity, ease: 'easeInOut' }}
                  className="glass-dark absolute bottom-5 right-5 rounded-2xl px-3.5 py-2.5 shadow-xl"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-500/20 text-blue-300">
                      <BrainCircuit className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">Geniffy Space</div>
                      <div className="text-[10px] font-semibold text-cyan-300">Tracks Progress</div>
                    </div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* FIVE MODULES BENTO SECTION */}
      <section id="features" className="bg-white bg-grid-light py-24 text-slate-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center rounded-full bg-violet-50 border border-violet-200 px-3 py-1 text-xs font-bold uppercase tracking-wider text-violet-700">
              Five Integrated AI Modules
            </span>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
              Everything talent and organizations need, powered by one matching brain.
            </h2>
            <p className="mt-3 text-slate-600 leading-relaxed">
              Every resume update, job search, proposal, and completed skill feeds your PostgreSQL
              profile and isolated Geniffy memory space.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {MODULES.map((m, idx) => {
              const Icon = m.icon;
              return (
                <motion.div
                  key={m.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                  className="premium-card group flex flex-col justify-between p-6"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div
                        className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${m.accent} text-white shadow-md transition-transform duration-200 group-hover:scale-105`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-600">
                        {m.tag}
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-lg font-bold text-navy-900">{m.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{m.desc}</p>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-1.5 border-t border-slate-100 pt-4">
                    {m.highlights.map((h) => (
                      <span
                        key={h}
                        className="rounded-md bg-slate-50 border border-slate-200/80 px-2 py-0.5 text-[11px] font-medium text-slate-600"
                      >
                        {h}
                      </span>
                    ))}
                  </div>
                </motion.div>
              );
            })}

            {/* Central Matching Engine Spotlight Card */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-navy-950 via-navy-900 to-violet-950 p-6 text-white shadow-2xl border border-violet-500/20"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-cyan-300 ring-1 ring-white/15">
                    <Cpu className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-violet-500/20 px-2.5 py-1 font-mono text-[11px] font-semibold text-violet-200 border border-violet-400/30">
                    Core Engine
                  </span>
                </div>
                <h3 className="mt-5 font-display text-lg font-bold">Explainable Multi-Factor Scoring</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  Combines normalized skills (42%), TF-IDF cosine similarity (23%), experience (15%),
                  education (10%), and location/budget fit (10%) — zero hardcoded scores.
                </p>
              </div>
              <Link
                to="/auth?mode=register"
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-300 hover:text-cyan-200"
              >
                Launch Matching Engine <ArrowRight className="h-4 w-4" />
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* INTERACTIVE TWO-SIDED ECOSYSTEM SWITCHER */}
      <section id="roles" className="bg-slate-50 py-20 text-slate-900 border-t border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-widest text-violet-600">
              Two-Sided Ecosystem
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-navy-900 sm:text-4xl">
              Tailored workspaces for every participant
            </h2>
          </div>

          <div className="mt-10 flex flex-wrap justify-center gap-2.5">
            {ROLE_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = tab.id === activeRoleTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveRoleTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all ${
                    active
                      ? 'bg-navy-900 text-white shadow-lg shadow-navy-900/15'
                      : 'border border-slate-200 bg-white text-slate-700 hover:border-violet-300'
                  }`}
                >
                  <Icon className={`h-4 w-4 ${active ? 'text-cyan-300' : 'text-violet-600'}`} />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-8 shadow-card grid gap-8 items-center lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-4">
              <span className="inline-flex rounded-full bg-violet-50 border border-violet-200 px-3 py-1 text-xs font-semibold text-violet-700">
                {currentRole.label}
              </span>
              <h3 className="font-display text-2xl font-bold text-navy-900">{currentRole.headline}</h3>
              <ul className="space-y-3 text-sm text-slate-600">
                {currentRole.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="lg:col-span-5 rounded-2xl bg-gradient-to-br from-navy-950 to-navy-800 p-6 text-white">
              <div className="text-[11px] font-mono uppercase tracking-wider text-cyan-300">
                Live Workspace Preview
              </div>
              <div className="mt-3 text-lg font-bold">{currentRole.sampleBadge}</div>
              <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                Dedicated dashboard route, persistent PostgreSQL records, and isolated Geniffy
                memory context tailored to {currentRole.label}.
              </p>
              <Link
                to="/auth?mode=login"
                className="gradient-btn mt-5 inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold"
              >
                Try Demo Account <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* GENIFFY MEMORY SECTION */}
      <section id="geniffy" className="bg-navy-950 py-24 text-white border-y border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-cyan-500/10 border border-cyan-400/30 px-3.5 py-1 text-xs font-semibold text-cyan-300">
                <BrainCircuit className="h-3.5 w-3.5" /> Geniffy Persistent Memory SDK
              </div>
              <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                Memory that persists, corrects, and respects user privacy.
              </h2>
              <p className="mt-4 text-slate-300 leading-relaxed">
                Built with the official <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-cyan-300">geniffy</code> Python SDK.
                Each user owns an isolated space (<code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-violet-300">client.space(user_id)</code>)
                that powers AI context, tracks resolved skill gaps, and supports instant erasure.
              </p>

              <ul className="mt-6 space-y-3 text-sm text-slate-200">
                {[
                  'Server-side only — GENIFFY_API_KEY never exposed to client code',
                  'Honest status tracking (synced, unconfigured, or failed) in Memory Activity Log',
                  'Automatic memory correction when users complete skill gaps or update target roles',
                  'Full "What TalentOrbit Remembers" viewer + one-click "Forget My Information"',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-3xl border border-white/10 bg-navy-900/90 p-6 shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  <span className="ml-2 font-mono text-xs text-slate-400">backend/app/memory.py</span>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                  <ShieldCheck className="h-4 w-4" /> Official SDK
                </span>
              </div>
              <div className="mt-4 space-y-3 font-mono text-xs">
                <div className="rounded-xl bg-navy-950/90 p-3.5 border border-white/10">
                  <span className="text-violet-400">space_for(user_id)</span>
                  <div className="mt-1 text-slate-300">client.space("talentorbit_user_42")</div>
                </div>
                <div className="rounded-xl bg-navy-950/90 p-3.5 border border-white/10">
                  <span className="text-blue-400">remember(db, user_id, info)</span>
                  <div className="mt-1 text-slate-300">mem.memories.add("Target: ML Intern. Gaps: Scikit-learn")</div>
                </div>
                <div className="rounded-xl bg-navy-950/90 p-3.5 border border-white/10">
                  <span className="text-cyan-400">recall(db, user_id, topic)</span>
                  <div className="mt-1 text-slate-300">mem.context_full(...) · mem.briefing_full(...) · mem.ask(...)</div>
                </div>
                <div className="rounded-xl bg-navy-950/90 p-3.5 border border-white/10">
                  <span className="text-emerald-400">correct / forget(db, user_id)</span>
                  <div className="mt-1 text-slate-300">mem.memories.correct(...) · client.forget_space(...)</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ANALYTICS & DEMO TESTIMONIALS */}
      <section id="analytics" className="bg-white py-20 text-slate-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="grid items-center gap-8 rounded-3xl border border-slate-200 bg-slate-50/80 p-8 shadow-card lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-2 rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-700">
                <Database className="h-3.5 w-3.5" /> Illustrative Progression Analytics
              </div>
              <h3 className="mt-3 font-display text-2xl font-bold text-navy-900">
                Readiness &amp; match precision climb across sessions
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                As users complete roadmap skills and refine preferences, Geniffy updates context so
                the Central Matching Engine surfaces sharper matches.
              </p>
              <div className="mt-6 grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-white p-4 border border-slate-200">
                  <div className="font-display text-2xl font-extrabold text-violet-600">5-Factor</div>
                  <div className="text-xs text-slate-500">Transparent Scoring</div>
                </div>
                <div className="rounded-xl bg-white p-4 border border-slate-200">
                  <div className="font-display text-2xl font-extrabold text-blue-600">100%</div>
                  <div className="text-xs text-slate-500">Consent-First Talent</div>
                </div>
              </div>
            </div>

            <div className="h-64 lg:col-span-7">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={ANALYTICS_DATA}>
                  <defs>
                    <linearGradient id="colorMatch" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorSkill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="week" stroke="#64748B" fontSize={12} />
                  <YAxis stroke="#64748B" fontSize={12} domain={[40, 100]} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #E2E8F0',
                      boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)',
                      fontSize: '12px',
                    }}
                  />
                  <Area type="monotone" dataKey="matchPrecision" name="Match Precision %" stroke="#7C3AED" strokeWidth={2.5} fill="url(#colorMatch)" />
                  <Area type="monotone" dataKey="skillReadiness" name="Skill Readiness %" stroke="#3B82F6" strokeWidth={2.5} fill="url(#colorSkill)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Demo Testimonials */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-violet-600">
                  Demo Walkthrough Voices
                </span>
                <h2 className="mt-1 font-display text-3xl font-extrabold text-navy-900">
                  Built for real-world career &amp; hiring workflows
                </h2>
              </div>
              <span className="inline-flex items-center rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-semibold text-amber-800">
                Labeled Demo Content
              </span>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {DEMO_TESTIMONIALS.map((t) => (
                <div key={t.name} className="premium-card p-6 flex flex-col justify-between">
                  <p className="text-sm leading-relaxed text-slate-700">&ldquo;{t.quote}&rdquo;</p>
                  <div className="mt-6 flex items-center gap-3 border-t border-slate-100 pt-4">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-blue-600 text-xs font-bold text-white">
                      {t.initials}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-navy-900">{t.name}</div>
                      <div className="text-xs text-slate-500">{t.role}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-navy-950 border-t border-white/10 py-12 text-slate-400">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-blue-500 text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <div className="font-display text-sm font-bold text-white">TalentOrbit AI</div>
              <div className="text-xs text-slate-400">Where Talent Meets Opportunity</div>
            </div>
          </div>
          <div className="font-mono text-xs text-slate-500">
            React · TypeScript · FastAPI · PostgreSQL · Geniffy Memory SDK
          </div>
        </div>
      </footer>
    </div>
  );
};
