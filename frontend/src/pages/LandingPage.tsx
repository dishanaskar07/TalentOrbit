import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Navbar } from '../components/Navbar';

interface InspectorScenario {
  id: string;
  tab: string;
  subject: string;
  target: string;
  totalScore: number;
  factors: Array<{ name: string; weight: string; score: number }>;
  matchedSkills: string[];
  missingSkills: string[];
  memoryRecord: string;
}

const SCENARIOS: InspectorScenario[] = [
  {
    id: 'student',
    tab: 'Student → Internship',
    subject: 'Aarav Sharma (B.Tech CS, 2027)',
    target: 'Machine Learning Intern · NeuralGrid Labs',
    totalScore: 84.2,
    factors: [
      { name: 'Skill overlap', weight: '42%', score: 57 },
      { name: 'TF-IDF semantic fit', weight: '23%', score: 88 },
      { name: 'Experience', weight: '15%', score: 100 },
      { name: 'Education', weight: '10%', score: 92 },
      { name: 'Location / mode', weight: '10%', score: 100 },
    ],
    matchedSkills: ['Python', 'SQL', 'Pandas', 'NumPy'],
    missingSkills: ['Scikit-learn', 'Feature Engineering', 'Model Evaluation'],
    memoryRecord:
      'Geniffy space talentorbit_user_1: Target role "Machine Learning Intern". Identified 3 missing skills; roadmap saved.',
  },
  {
    id: 'freelancer',
    tab: 'Freelancer → Project',
    subject: 'Kavya Nair ($45/hr, 30 hrs/wk)',
    target: 'AI Screening Copilot MVP · $35–$55/hr',
    totalScore: 93.4,
    factors: [
      { name: 'Skill overlap', weight: '38%', score: 100 },
      { name: 'Portfolio & text fit', weight: '22%', score: 84 },
      { name: 'Category & portfolio', weight: '15%', score: 100 },
      { name: 'Experience', weight: '13%', score: 100 },
      { name: 'Rate & availability', weight: '12%', score: 100 },
    ],
    matchedSkills: ['React', 'TypeScript', 'Python', 'FastAPI', 'PostgreSQL', 'LLM'],
    missingSkills: [],
    memoryRecord:
      'Geniffy space talentorbit_user_4: Prefers Full-Stack & AI MVPs. Completed 2 RAG & analytics builds.',
  },
  {
    id: 'employer',
    tab: 'Employer → Candidate',
    subject: 'OrbitStack AI · Applied AI & Backend',
    target: 'Meera Krishnan (Discoverable = true)',
    totalScore: 91.6,
    factors: [
      { name: 'Required + pref skills', weight: '40%', score: 96 },
      { name: 'TF-IDF semantic fit', weight: '22%', score: 82 },
      { name: 'Experience (2.5 yrs)', weight: '15%', score: 100 },
      { name: 'Education (M.Tech AI)', weight: '13%', score: 95 },
      { name: 'Location / mode', weight: '10%', score: 100 },
    ],
    matchedSkills: ['Python', 'FastAPI', 'PostgreSQL', 'Scikit-learn', 'LLM', 'React', 'Docker'],
    missingSkills: [],
    memoryRecord:
      'Geniffy space talentorbit_user_7: Hiring spec "Applied AI & Backend Engineer". Only consent-opted profiles queried.',
  },
];

const MODULES = [
  {
    title: 'Resume Builder & PDF Parser',
    detail:
      'Edit structured sections, run ATS completeness checks, extract skills from uploaded PDFs with pypdf, and export clean PDFs via ReportLab.',
    action: '/dashboard/resume',
    linkLabel: 'Open Resume Builder',
  },
  {
    title: 'Job & Internship Discovery',
    detail:
      'Generates role queries from your profile, fetches live listings from the Remotive public API alongside labeled demo listings, and tracks application status.',
    action: '/dashboard/jobs',
    linkLabel: 'Search Opportunities',
  },
  {
    title: 'Freelancer–Client Marketplace',
    detail:
      'Clients publish scoped briefs with hourly or fixed budgets; freelancers apply or get invited based on stack overlap, portfolio history, and rate fit.',
    action: '/dashboard/freelance',
    linkLabel: 'Browse Marketplace',
  },
  {
    title: 'Consent-First Talent Finder',
    detail:
      'Employers write hiring specs and search only profiles where is_discoverable is explicitly enabled, then track candidates across pipeline stages.',
    action: '/dashboard/talent-finder',
    linkLabel: 'Open Talent Finder',
  },
  {
    title: 'Skill Gap Roadmap',
    detail:
      'Compares your current skills against target role benchmarks or a pasted job description, estimates study hours, and promotes completed skills to your profile.',
    action: '/dashboard/skill-gap',
    linkLabel: 'Check Skill Gaps',
  },
  {
    title: 'Geniffy Memory Controls',
    detail:
      'Isolates each account in its own Geniffy space, logs every remember, recall, and correction call honestly, and lets users inspect or wipe stored memory.',
    action: '/dashboard/memory',
    linkLabel: 'Inspect Memory Log',
  },
];

export const LandingPage: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('student');
  const active = SCENARIOS.find((s) => s.id === selectedId) || SCENARIOS[0];

  return (
    <div className="min-h-screen bg-linen-100 text-obsidian-950">
      <Navbar />

      {/* HERO ON DEEP OBSIDIAN + LIVE MATCH INSPECTOR */}
      <section className="bg-obsidian-950 text-linen-50 border-b border-obsidian-700">
        <div className="mx-auto max-w-6xl px-4 pt-16 pb-20 sm:px-6">
          <div className="grid items-start gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6 pt-2">
              <div className="h-0.5 w-12 bg-brass-500 mb-6" />
              <h1 className="font-display text-4xl font-bold tracking-tight text-linen-50 sm:text-5xl leading-[1.1]">
                Match resumes, freelance briefs, and hiring specs with inspectable scores.
              </h1>

              <p className="mt-6 text-base leading-relaxed text-linen-300 max-w-xl">
                TalentOrbit connects candidates, freelancers, clients, and employers through one
                TF-IDF and skill-normalization scoring engine, backed by per-user Geniffy memory
                you can read, correct, or erase.
              </p>

              <div className="mt-8 flex items-center gap-6">
                <Link
                  to="/auth?mode=register"
                  className="inline-flex items-center gap-2 rounded-md bg-pine-700 px-5 py-3 text-sm font-medium text-linen-50 hover:bg-pine-600 transition-colors"
                >
                  Create Account <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/auth?mode=login"
                  className="text-sm font-medium text-brass-500 underline underline-offset-4 hover:text-linen-50 transition-colors"
                >
                  Try demo accounts
                </Link>
              </div>
            </div>

            {/* ONE FOCAL ARTIFACT: INTERACTIVE MATCH INSPECTOR */}
            <div id="inspector" className="lg:col-span-6 rounded-lg border border-obsidian-700 bg-obsidian-900">
              <div className="flex flex-wrap border-b border-obsidian-700 bg-obsidian-950">
                {SCENARIOS.map((sc) => {
                  const isSelected = sc.id === selectedId;
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => setSelectedId(sc.id)}
                      className={`px-4 py-3 text-xs font-medium border-b-2 transition-colors ${
                        isSelected
                          ? 'border-brass-500 bg-obsidian-900 text-linen-50'
                          : 'border-transparent text-linen-300/70 hover:text-linen-50'
                      }`}
                    >
                      {sc.tab}
                    </button>
                  );
                })}
              </div>

              <div className="p-6 space-y-6">
                <div className="flex items-start justify-between gap-4 border-b border-obsidian-700 pb-4">
                  <div>
                    <div className="text-xs text-linen-300">{active.subject}</div>
                    <div className="mt-1 font-display text-lg font-semibold text-linen-50">
                      {active.target}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono text-2xl font-semibold text-brass-500">
                      {active.totalScore}%
                    </div>
                    <div className="text-xs text-linen-300/80">Computed match</div>
                  </div>
                </div>

                <div className="space-y-3">
                  {active.factors.map((f) => (
                    <div key={f.name} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-linen-200">
                          {f.name} <span className="font-mono text-linen-300/60">({f.weight})</span>
                        </span>
                        <span className="font-mono font-medium text-linen-50">{f.score}%</span>
                      </div>
                      <div className="h-1.5 w-full rounded-sm bg-obsidian-800 overflow-hidden">
                        <div
                          className="h-full bg-pine-500 transition-all duration-300"
                          style={{ width: `${f.score}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid gap-4 sm:grid-cols-2 border-t border-obsidian-700 pt-4 text-xs">
                  <div>
                    <div className="font-medium text-linen-200 mb-2">Matched skills</div>
                    <div className="flex flex-wrap gap-1.5">
                      {active.matchedSkills.map((s) => (
                        <span
                          key={s}
                          className="rounded border border-obsidian-700 bg-obsidian-800 px-2 py-0.5 font-mono text-xs text-linen-100"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="font-medium text-linen-200 mb-2">Missing skills</div>
                    {active.missingSkills.length === 0 ? (
                      <span className="text-linen-300/70">None for this requirement</span>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {active.missingSkills.map((s) => (
                          <span
                            key={s}
                            className="rounded border border-brass-600/60 bg-brass-600/15 px-2 py-0.5 font-mono text-xs text-brass-500"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="rounded-md border border-obsidian-700 bg-obsidian-950 p-3 font-mono text-xs text-linen-300">
                  {active.memoryRecord}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MODULES GRID — WARM LINEN & IVORY */}
      <section id="modules" className="bg-linen-100 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold text-obsidian-950 sm:text-3xl">
              Six connected tools in one workspace
            </h2>
            <p className="mt-2 text-sm text-obsidian-700">
              Every module reads from the same profile record and writes auditable updates to your
              memory space.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {MODULES.map((m) => (
              <div
                key={m.title}
                className="flex flex-col justify-between rounded-lg border border-linen-300 bg-linen-50 p-6 hover:border-brass-600 transition-colors"
              >
                <div>
                  <h3 className="font-display text-base font-semibold text-obsidian-950">{m.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-obsidian-700">{m.detail}</p>
                </div>
                <div className="mt-6 pt-4 border-t border-linen-200">
                  <Link
                    to={m.action}
                    className="text-xs font-semibold text-pine-700 hover:underline"
                  >
                    {m.linkLabel} →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MEMORY & PRIVACY SECTION — WARM IVORY CONTRAST */}
      <section id="memory" className="border-t border-linen-300 bg-linen-200/70 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-12 lg:grid-cols-12 items-start">
            <div className="lg:col-span-5">
              <h2 className="font-display text-2xl font-bold text-obsidian-950 sm:text-3xl">
                Server-side Geniffy memory with an audit trail
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-obsidian-700">
                API keys stay strictly on the backend. Every write, recall, correction, and erasure
                records its real status—synced, unconfigured, or failed—so you always know what is
                persisted.
              </p>
            </div>

            <div className="lg:col-span-7 rounded-lg border border-linen-300 bg-linen-50 overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-linen-300 bg-linen-100 text-obsidian-800">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Function</th>
                    <th className="px-4 py-3 font-semibold">SDK Call</th>
                    <th className="px-4 py-3 font-semibold">When It Runs</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-linen-200 font-mono text-obsidian-900">
                  <tr>
                    <td className="px-4 py-3">space_for(user_id)</td>
                    <td className="px-4 py-3">client.space(...)</td>
                    <td className="px-4 py-3 font-sans text-obsidian-700">Isolates each account space</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3">remember(...)</td>
                    <td className="px-4 py-3">mem.memories.add(...)</td>
                    <td className="px-4 py-3 font-sans text-obsidian-700">Profile edits, resumes, searches</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3">recall(...)</td>
                    <td className="px-4 py-3">context_full / briefing_full</td>
                    <td className="px-4 py-3 font-sans text-obsidian-700">Session return &amp; resume/gap analysis</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3">correct_memory(...)</td>
                    <td className="px-4 py-3">mem.memories.correct(...)</td>
                    <td className="px-4 py-3 font-sans text-obsidian-700">Target role change or completed skill</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3">forget(...)</td>
                    <td className="px-4 py-3">client.forget_space(...)</td>
                    <td className="px-4 py-3 font-sans text-obsidian-700">User clicks Forget My Information</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* GROUNDED DARK FOOTER */}
      <footer className="border-t border-obsidian-700 bg-obsidian-950 py-8 text-linen-300">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-4 px-4 text-xs sm:flex-row sm:px-6">
          <span>TalentOrbit — Career, Freelance &amp; Hiring Workspace</span>
          <div className="flex gap-6">
            <Link to="/auth?mode=login" className="hover:text-linen-50">Sign In</Link>
            <Link to="/auth?mode=register" className="hover:text-linen-50">Register</Link>
            <Link to="/dashboard" className="hover:text-linen-50">Dashboard</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
