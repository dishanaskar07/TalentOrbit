import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { UserRole } from '../types';

const ROLES: Array<{ value: UserRole; label: string; desc: string }> = [
  { value: 'student', label: 'Student', desc: 'Internships, resumes & skill gaps' },
  { value: 'job_seeker', label: 'Job Seeker', desc: 'Full-time roles & ATS prep' },
  { value: 'freelancer', label: 'Freelancer', desc: 'Portfolios & client project briefs' },
  { value: 'client', label: 'Client', desc: 'Post briefs & hire freelancers' },
  { value: 'employer', label: 'Employer', desc: 'Search discoverable candidates' },
];

const DEMO_ACCOUNTS = [
  { label: 'Student · CS/ML', email: 'aarav.student@talentorbit.demo', name: 'Aarav Sharma' },
  { label: 'Student · Frontend', email: 'ananya.student@talentorbit.demo', name: 'Ananya Iyer' },
  { label: 'Job Seeker · AI', email: 'meera.ml@talentorbit.demo', name: 'Meera Krishnan' },
  { label: 'Job Seeker · Data', email: 'rohan.data@talentorbit.demo', name: 'Rohan Verma' },
  { label: 'Job Seeker · Cloud', email: 'siddharth.cloud@talentorbit.demo', name: 'Siddharth Rao' },
  { label: 'Freelancer · Full-Stack', email: 'kavya.freelance@talentorbit.demo', name: 'Kavya Nair' },
  { label: 'Freelancer · MLOps', email: 'dev.mlfreelance@talentorbit.demo', name: 'Devansh Patel' },
  { label: 'Freelancer · Design', email: 'ishita.design@talentorbit.demo', name: 'Ishita Sen' },
  { label: 'Client · SaaS', email: 'sara.client@talentorbit.demo', name: 'Sara Deshmukh' },
  { label: 'Client · HealthTech', email: 'kabir.client@talentorbit.demo', name: 'Kabir Malhotra' },
  { label: 'Employer · Enterprise', email: 'vikram.employer@talentorbit.demo', name: 'Vikram Mehta' },
  { label: 'Employer · FinTech', email: 'neha.employer@talentorbit.demo', name: 'Neha Kapoor' },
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
      setError(err?.response?.data?.detail || 'Authentication failed. Check your email and password.');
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
    <div className="min-h-screen bg-obsidian-950 text-linen-50 flex flex-col justify-center px-4 py-12 sm:px-6">
      <div className="mx-auto w-full max-w-2xl">
        <Link to="/" className="mb-6 inline-flex items-center gap-2 text-xs font-medium text-linen-300 hover:text-linen-50">
          <ArrowLeft className="h-4 w-4" /> Back to TalentOrbit
        </Link>

        <div className="rounded-lg border border-linen-300 bg-linen-50 p-6 sm:p-8 text-obsidian-950">
          <div className="h-0.5 w-10 bg-brass-500 mb-4" />
          <h1 className="font-display text-2xl font-bold text-obsidian-950">
            {mode === 'login' ? 'Sign in' : 'Create account'}
          </h1>
          <p className="mt-1 text-sm text-obsidian-700">
            {mode === 'login'
              ? 'Access your workspace, saved resumes, and matches.'
              : 'Pick your account role to set up your workspace.'}
          </p>

          <div className="mt-6 grid grid-cols-2 rounded-md border border-linen-300 bg-linen-100 p-1">
            <button
              type="button"
              onClick={() => { setMode('login'); setError(''); }}
              className={`rounded py-1.5 text-xs font-medium transition-colors ${
                mode === 'login' ? 'bg-obsidian-950 text-linen-50' : 'text-obsidian-700 hover:text-obsidian-950'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setMode('register'); setError(''); }}
              className={`rounded py-1.5 text-xs font-medium transition-colors ${
                mode === 'register' ? 'bg-obsidian-950 text-linen-50' : 'text-obsidian-700 hover:text-obsidian-950'
              }`}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div className="mt-4 rounded-md border border-rose-300 bg-rose-50 px-3 py-2.5 text-xs text-rose-900">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-medium text-obsidian-800 mb-1">Full name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Aarav Sharma"
                    className="w-full rounded-md border border-linen-300 bg-white px-3 py-2 text-sm text-obsidian-950 focus:border-pine-700 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-obsidian-800 mb-1.5">Role</label>
                  <div className="grid grid-cols-1 gap-2">
                    {ROLES.map((r) => {
                      const active = role === r.value;
                      return (
                        <button
                          key={r.value}
                          type="button"
                          onClick={() => setRole(r.value)}
                          className={`flex items-center justify-between rounded-md border px-3 py-2 text-left text-xs transition-colors ${
                            active
                              ? 'border-pine-700 bg-pine-700 text-linen-50'
                              : 'border-linen-300 bg-white text-obsidian-900 hover:border-obsidian-700'
                          }`}
                        >
                          <span className="font-medium">{r.label}</span>
                          <span className={active ? 'text-linen-200' : 'text-obsidian-700'}>{r.desc}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-medium text-obsidian-800 mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-md border border-linen-300 bg-white px-3 py-2 text-sm text-obsidian-950 focus:border-pine-700 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-obsidian-800 mb-1">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full rounded-md border border-linen-300 bg-white px-3 py-2 text-sm text-obsidian-950 focus:border-pine-700 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-md bg-pine-700 py-2.5 text-sm font-medium text-linen-50 hover:bg-pine-600 flex items-center justify-center gap-2 disabled:opacity-60 transition-colors"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <div className="mt-6 border-t border-linen-200 pt-5">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-semibold text-obsidian-900">Sample accounts (12 seeded profiles)</span>
              <span className="font-mono text-xs text-brass-600">Password: TalentOrbitDemo123!</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  disabled={submitting}
                  onClick={() => handleDemoLogin(acc.email)}
                  className="rounded-md border border-linen-300 bg-linen-100 px-3 py-2 text-left hover:border-pine-700 hover:bg-white transition-colors"
                >
                  <div className="text-xs font-semibold text-obsidian-950 truncate">{acc.name}</div>
                  <div className="text-[11px] text-pine-700 truncate">{acc.label}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
