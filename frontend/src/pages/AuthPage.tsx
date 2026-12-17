import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  BrainCircuit,
  Briefcase,
  Building2,
  CheckCircle2,
  GraduationCap,
  Loader2,
  Sparkles,
  UserCheck,
  Zap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { UserRole } from '../types';

const ROLES: Array<{ value: UserRole; label: string; desc: string; icon: React.ElementType }> = [
  { value: 'student', label: 'Student', desc: 'Internships, resumes & skill gaps', icon: GraduationCap },
  { value: 'job_seeker', label: 'Job Seeker', desc: 'Full-time roles & ATS prep', icon: UserCheck },
  { value: 'freelancer', label: 'Freelancer', desc: 'Portfolios & client matches', icon: Zap },
  { value: 'client', label: 'Client', desc: 'Post briefs & hire freelancers', icon: Briefcase },
  { value: 'employer', label: 'Employer', desc: 'Search discoverable talent', icon: Building2 },
];

const DEMO_ACCOUNTS = [
  { label: 'Student (Demo A)', email: 'aarav.student@talentorbit.demo', badge: 'Aarav Sharma' },
  { label: 'Freelancer (Demo B)', email: 'kavya.freelance@talentorbit.demo', badge: 'Kavya Nair' },
  { label: 'Client (Demo B)', email: 'sara.client@talentorbit.demo', badge: 'Sara Deshmukh' },
  { label: 'Employer (Demo C)', email: 'vikram.employer@talentorbit.demo', badge: 'Vikram Mehta' },
];

export const AuthPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('student');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register(fullName, email, password, role);
      }
      navigate('/dashboard');
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Authentication failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (demoEmail: string) => {
    setError('');
    setSubmitting(true);
    try {
      await login(demoEmail, 'TalentOrbitDemo123!');
      navigate('/dashboard');
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Demo login failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy-950 text-white grid lg:grid-cols-12">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex lg:col-span-5 flex-col justify-between bg-grid-dark relative overflow-hidden border-r border-white/10 p-12">
        <div className="pointer-events-none absolute -top-32 -left-24 h-96 w-96 rounded-full bg-violet-600/25 blur-[130px]" />
        <div className="pointer-events-none absolute bottom-0 right-0 h-80 w-80 rounded-full bg-blue-600/20 blur-[120px]" />

        <div className="relative">
          <Link to="/" className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-white">
            <ArrowLeft className="h-4 w-4" /> Back to TalentOrbit AI
          </Link>
          <div className="mt-10 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-blue-500 shadow-lg shadow-violet-600/30">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="font-display text-xl font-extrabold">TalentOrbit AI</div>
              <div className="text-xs text-cyan-300">Where Talent Meets Opportunity</div>
            </div>
          </div>

          <h2 className="mt-10 font-display text-3xl font-extrabold leading-tight">
            One intelligent orbit for careers, freelancing, and hiring.
          </h2>
          <p className="mt-4 text-sm text-slate-300 leading-relaxed">
            Every account gets a dedicated role workspace, explainable AI matching, and an isolated
            Geniffy memory space that grows smarter over time.
          </p>

          <div className="mt-8 space-y-3 text-xs text-slate-200">
            {[
              'ATS Resume Builder with PDF upload & export',
              'Live + demo Job & Internship discovery with match scores',
              'Two-sided Freelancer–Client & Consent-First Talent Finder',
              'Geniffy Persistent Memory & Skill Gap Roadmaps',
            ].map((item) => (
              <div key={item} className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-md">
          <div className="flex items-center gap-2 text-xs font-semibold text-cyan-300">
            <BrainCircuit className="h-4 w-4" /> Geniffy Isolated User Spaces
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Your preferences, skill gaps, and goals stay server-side in your private Geniffy memory space.
          </p>
        </div>
      </div>

      {/* Right Auth Card */}
      <div className="lg:col-span-7 flex flex-col justify-center px-4 py-10 sm:px-8 lg:px-14 relative">
        <div className="mx-auto w-full max-w-lg">
          <Link to="/" className="mb-6 inline-flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-white lg:hidden">
            <ArrowLeft className="h-4 w-4" /> Back to TalentOrbit AI
          </Link>

          <div className="rounded-3xl border border-white/10 bg-navy-900/90 p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
            <h1 className="font-display text-2xl font-extrabold text-white">
              {mode === 'login' ? 'Sign in to your workspace' : 'Create your account'}
            </h1>
            <p className="mt-1 text-xs text-slate-400">
              {mode === 'login'
                ? 'Access your personalized dashboard, resumes, matches, and Geniffy memory.'
                : 'Select your role to launch a tailored TalentOrbit AI dashboard.'}
            </p>

            <div className="mt-6 grid grid-cols-2 rounded-xl bg-navy-950 p-1 border border-white/10">
              <button
                type="button"
                onClick={() => { setMode('login'); setError(''); }}
                className={`rounded-lg py-2 text-xs font-semibold transition-all ${
                  mode === 'login' ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => { setMode('register'); setError(''); }}
                className={`rounded-lg py-2 text-xs font-semibold transition-all ${
                  mode === 'register' ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                Create Account
              </button>
            </div>

            {error && (
              <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {mode === 'register' && (
                <>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">Full Name</label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Aarav Sharma"
                      className="w-full rounded-xl border border-white/15 bg-navy-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-violet-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-2">Select Your Role</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {ROLES.map((r) => {
                        const Icon = r.icon;
                        const active = role === r.value;
                        return (
                          <button
                            key={r.value}
                            type="button"
                            onClick={() => setRole(r.value)}
                            className={`flex items-start gap-2.5 rounded-xl border p-2.5 text-left transition-all ${
                              active
                                ? 'border-violet-500 bg-violet-500/15 text-white shadow-sm'
                                : 'border-white/10 bg-navy-950/60 text-slate-300 hover:border-white/25'
                            }`}
                          >
                            <Icon className={`h-4 w-4 mt-0.5 shrink-0 ${active ? 'text-cyan-300' : 'text-slate-400'}`} />
                            <div>
                              <div className="text-xs font-semibold">{r.label}</div>
                              <div className="text-[11px] text-slate-400">{r.desc}</div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-white/15 bg-navy-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-violet-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full rounded-xl border border-white/15 bg-navy-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-violet-500 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="gradient-btn w-full rounded-xl py-3 text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {mode === 'login' ? 'Sign In to Dashboard' : 'Create Account & Launch'}
              </button>
            </form>

            {/* Judge Quick-Access Demo Switcher */}
            <div className="mt-6 border-t border-white/10 pt-5">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-semibold text-slate-300">
                  1-Click Judge Demo Access
                </span>
                <span className="rounded-full bg-amber-500/15 border border-amber-400/20 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-300">
                  DEMO DATA
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    disabled={submitting}
                    onClick={() => handleDemoLogin(acc.email)}
                    className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-left hover:border-violet-400/50 hover:bg-violet-500/10 transition-all"
                  >
                    <div className="text-xs font-semibold text-white">{acc.label}</div>
                    <div className="text-[11px] text-slate-400 truncate">{acc.badge}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
