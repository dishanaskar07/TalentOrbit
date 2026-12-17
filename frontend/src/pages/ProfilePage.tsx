import React, { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, Plus, Save, Shield, Trash2 } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import type { PortfolioProject } from '../types';

export const ProfilePage: React.FC = () => {
  const { user, profile, refreshMe } = useAuth();
  const [form, setForm] = useState<any>({});
  const [skillInput, setSkillInput] = useState('');
  const [softSkillInput, setSoftSkillInput] = useState('');
  const [certInput, setCertInput] = useState('');
  const [achInput, setAchInput] = useState('');
  const [newProject, setNewProject] = useState<PortfolioProject>({ title: '', description: '', tech_stack: [] });
  const [projTechInput, setProjTechInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (profile) {
      setForm({ ...profile });
    }
  }, [profile]);

  const addTag = (field: string, val: string, clearFn: (s: string) => void) => {
    const trimmed = val.trim();
    if (!trimmed) return;
    const current = Array.isArray(form[field]) ? form[field] : [];
    if (!current.includes(trimmed)) {
      setForm({ ...form, [field]: [...current, trimmed] });
    }
    clearFn('');
  };

  const removeTag = (field: string, idx: number) => {
    const current = [...(form[field] || [])];
    current.splice(idx, 1);
    setForm({ ...form, [field]: current });
  };

  const addPortfolioProject = () => {
    if (!newProject.title.trim()) return;
    const stack = projTechInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const list = [...(form.portfolio_projects || []), { ...newProject, tech_stack: stack }];
    setForm({ ...form, portfolio_projects: list });
    setNewProject({ title: '', description: '', tech_stack: [] });
    setProjTechInput('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const res = await api.put('/api/profile', form);
      await refreshMe();
      const syncStatus = res.data?.geniffy_sync?.status;
      setMessage({
        type: 'success',
        text:
          syncStatus === 'synced'
            ? 'Profile saved to PostgreSQL and synced to your Geniffy memory space.'
            : `Profile saved to PostgreSQL. (Geniffy status: ${syncStatus || 'not configured'})`,
      });
    } catch (err: any) {
      setMessage({ type: 'error', text: err?.response?.data?.detail || 'Failed to save profile.' });
    } finally {
      setSaving(false);
    }
  };

  if (!form.user_id && !profile) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-violet-600" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">My Profile &amp; Preferences</h1>
          <p className="text-sm text-slate-500">
            Information saved here powers the Central AI Matching Engine and syncs to Geniffy memory.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="gradient-btn inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save &amp; Sync Memory
        </button>
      </div>

      {message && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm flex items-center gap-2 ${
            message.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-rose-200 bg-rose-50 text-rose-800'
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {message.text}
        </div>
      )}

      {/* Privacy & Discoverability Banner */}
      <div className="rounded-2xl border border-violet-200 bg-violet-50/70 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-start gap-3">
          <Shield className="h-5 w-5 text-violet-600 mt-0.5 shrink-0" />
          <div>
            <div className="text-sm font-bold text-navy-900">Employer Candidate Discoverability Consent</div>
            <div className="text-xs text-slate-600 mt-0.5">
              Employers using AI Talent Finder can only view and match your profile if you explicitly enable discoverability.
            </div>
          </div>
        </div>
        <label className="inline-flex items-center gap-2.5 cursor-pointer shrink-0">
          <input
            type="checkbox"
            checked={Boolean(form.is_discoverable)}
            onChange={(e) => setForm({ ...form, is_discoverable: e.target.checked })}
            className="h-4 w-4 rounded border-slate-300 text-violet-600 focus:ring-violet-500"
          />
          <span className="text-xs font-semibold text-navy-900">
            {form.is_discoverable ? 'Discoverable' : 'Private'}
          </span>
        </label>
      </div>

      {/* Core Information */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-navy-900">Core Identity &amp; Career Goals</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">Professional Headline</label>
            <input
              type="text"
              value={form.headline || ''}
              onChange={(e) => setForm({ ...form, headline: e.target.value })}
              placeholder="e.g. CS Student | Python, FastAPI & Machine Learning"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-violet-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Location</label>
            <input
              type="text"
              value={form.location || ''}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="e.g. Bengaluru, India / Remote"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-violet-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Target Role</label>
            <input
              type="text"
              value={form.target_role || ''}
              onChange={(e) => setForm({ ...form, target_role: e.target.value })}
              placeholder="e.g. Machine Learning Intern"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-violet-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Work Mode Preference</label>
            <select
              value={form.work_mode_preference || 'Any'}
              onChange={(e) => setForm({ ...form, work_mode_preference: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-violet-500 focus:outline-none"
            >
              <option value="Any">Any</option>
              <option value="Remote">Remote</option>
              <option value="Hybrid">Hybrid</option>
              <option value="On-site">On-site</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Experience (Years)</label>
            <input
              type="number"
              step="0.5"
              min="0"
              value={form.experience_years ?? 0}
              onChange={(e) => setForm({ ...form, experience_years: parseFloat(e.target.value) || 0 })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-violet-500 focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">Bio / Career Summary</label>
            <textarea
              rows={3}
              value={form.bio || ''}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-violet-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Education */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-navy-900">Education &amp; Credentials</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">College / University</label>
            <input
              type="text"
              value={form.university || ''}
              onChange={(e) => setForm({ ...form, university: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-violet-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Degree</label>
            <input
              type="text"
              value={form.degree || ''}
              onChange={(e) => setForm({ ...form, degree: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-violet-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Graduation Year</label>
            <input
              type="text"
              value={form.graduation_year || ''}
              onChange={(e) => setForm({ ...form, graduation_year: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-violet-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Skills Tag Builder */}
        <div className="grid gap-6 md:grid-cols-2 pt-2">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Technical Skills</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag('technical_skills', skillInput, setSkillInput))}
                placeholder="Add skill (e.g. Scikit-learn)"
                className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-violet-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => addTag('technical_skills', skillInput, setSkillInput)}
                className="rounded-xl bg-navy-900 px-3 py-2 text-xs font-semibold text-white hover:bg-navy-800"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {(form.technical_skills || []).map((s: string, i: number) => (
                <span key={s + i} className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 border border-violet-200 px-3 py-1 text-xs font-medium text-violet-800">
                  {s}
                  <button type="button" onClick={() => removeTag('technical_skills', i)} className="hover:text-rose-600">×</button>
                </span>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Soft Skills</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={softSkillInput}
                onChange={(e) => setSoftSkillInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag('soft_skills', softSkillInput, setSoftSkillInput))}
                placeholder="Add soft skill"
                className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-violet-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => addTag('soft_skills', softSkillInput, setSoftSkillInput)}
                className="rounded-xl bg-navy-900 px-3 py-2 text-xs font-semibold text-white hover:bg-navy-800"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {(form.soft_skills || []).map((s: string, i: number) => (
                <span key={s + i} className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700">
                  {s}
                  <button type="button" onClick={() => removeTag('soft_skills', i)} className="hover:text-rose-600">×</button>
                </span>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Certifications</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={certInput}
                onChange={(e) => setCertInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag('certifications', certInput, setCertInput))}
                placeholder="Add certification"
                className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-violet-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => addTag('certifications', certInput, setCertInput)}
                className="rounded-xl bg-navy-900 px-3 py-2 text-xs font-semibold text-white"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {(form.certifications || []).map((c: string, i: number) => (
                <span key={c + i} className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-medium text-blue-800">
                  {c}
                  <button type="button" onClick={() => removeTag('certifications', i)}>×</button>
                </span>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Achievements</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={achInput}
                onChange={(e) => setAchInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag('achievements', achInput, setAchInput))}
                placeholder="Add achievement"
                className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-violet-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => addTag('achievements', achInput, setAchInput)}
                className="rounded-xl bg-navy-900 px-3 py-2 text-xs font-semibold text-white"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {(form.achievements || []).map((a: string, i: number) => (
                <span key={a + i} className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-medium text-emerald-800">
                  {a}
                  <button type="button" onClick={() => removeTag('achievements', i)}>×</button>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Freelancer Specific Section */}
      {user?.role === 'freelancer' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-navy-900">Freelancer Marketplace Settings &amp; Portfolio</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Hourly Rate ($ USD)</label>
              <input
                type="number"
                value={form.hourly_rate || 0}
                onChange={(e) => setForm({ ...form, hourly_rate: parseFloat(e.target.value) || 0 })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Availability</label>
              <input
                type="text"
                value={form.availability || ''}
                onChange={(e) => setForm({ ...form, availability: e.target.value })}
                placeholder="e.g. Available (30 hrs/week)"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Portfolio URL</label>
              <input
                type="text"
                value={form.portfolio_url || ''}
                onChange={(e) => setForm({ ...form, portfolio_url: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <h3 className="text-sm font-semibold text-navy-900 mb-2">Portfolio Projects</h3>
            <div className="grid gap-3 sm:grid-cols-3">
              <input
                type="text"
                placeholder="Project Title"
                value={newProject.title}
                onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Tech stack (comma-separated)"
                value={projTechInput}
                onChange={(e) => setProjTechInput(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={addPortfolioProject}
                className="rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500"
              >
                + Add Portfolio Project
              </button>
            </div>
            <textarea
              rows={2}
              placeholder="Project outcome and responsibilities..."
              value={newProject.description}
              onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
              className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <div className="mt-3 space-y-2">
              {(form.portfolio_projects || []).map((p: PortfolioProject, i: number) => (
                <div key={p.title + i} className="flex items-start justify-between rounded-xl bg-slate-50 p-3 border border-slate-200">
                  <div>
                    <div className="text-sm font-semibold text-navy-900">{p.title}</div>
                    <div className="text-xs text-slate-600 mt-0.5">{p.description}</div>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {(p.tech_stack || []).map((t) => (
                        <span key={t} className="rounded bg-white px-2 py-0.5 text-[11px] border border-slate-200 text-slate-700">{t}</span>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeTag('portfolio_projects', i)}
                    className="text-slate-400 hover:text-rose-600 p-1"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Client / Employer Section */}
      {(user?.role === 'client' || user?.role === 'employer') && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-navy-900">Organization &amp; Hiring Preferences</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Company / Studio Name</label>
              <input
                type="text"
                value={form.company_name || ''}
                onChange={(e) => setForm({ ...form, company_name: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Industry</label>
              <input
                type="text"
                value={form.industry || ''}
                onChange={(e) => setForm({ ...form, industry: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Company Size</label>
              <input
                type="text"
                value={form.company_size || ''}
                onChange={(e) => setForm({ ...form, company_size: e.target.value })}
                placeholder="e.g. 10-50"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Budget / Compensation Preference</label>
              <input
                type="text"
                value={form.budget_preference || ''}
                onChange={(e) => setForm({ ...form, budget_preference: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
        </div>
      )}
    </form>
  );
};
