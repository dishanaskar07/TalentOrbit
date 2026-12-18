import React, { useEffect, useState } from 'react';
import { CheckCircle2, Layers, Loader2, Plus, Send, Sparkles, UserCheck } from 'lucide-react';
import { api } from '../services/api';
import { MatchRing } from '../components/MatchRing';
import { useAuth } from '../context/AuthContext';
import type { FreelancerProject, RankedFreelancer } from '../types';

export const FreelanceMarketplacePage: React.FC = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState<FreelancerProject[]>([]);
  const [proposals, setProposals] = useState<any[]>([]);
  const [selectedProject, setSelectedProject] = useState<FreelancerProject | null>(null);
  const [recommendedFreelancers, setRecommendedFreelancers] = useState<RankedFreelancer[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMatches, setLoadingMatches] = useState(false);
  const [banner, setBanner] = useState('');

  // Client create project form
  const [showCreate, setShowCreate] = useState(false);
  const [projForm, setProjForm] = useState({
    title: '',
    description: '',
    category: 'Full-Stack & AI',
    required_skills_str: 'React, TypeScript, Python, FastAPI',
    budget_min: 35,
    budget_max: 60,
    budget_type: 'hourly' as 'fixed' | 'hourly',
    duration: '4 weeks',
    experience_level: 'Intermediate',
    work_mode: 'Remote',
  });

  // Freelancer apply form
  const [applyTarget, setApplyTarget] = useState<FreelancerProject | null>(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [proposedRate, setProposedRate] = useState(40);

  const loadData = async () => {
    setLoading(true);
    try {
      const [pRes, propRes] = await Promise.all([
        api.get('/api/freelance/projects'),
        api.get('/api/freelance/proposals'),
      ]);
      const list = pRes.data.projects || [];
      setProjects(list);
      setProposals(propRes.data.proposals || []);
      if (list.length > 0 && !selectedProject) {
        loadRecommendations(list[0]);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const loadRecommendations = async (project: FreelancerProject) => {
    setSelectedProject(project);
    setLoadingMatches(true);
    try {
      const res = await api.get(`/api/freelance/projects/${project.id}/recommended-freelancers`);
      setRecommendedFreelancers(res.data.freelancers || []);
    } finally {
      setLoadingMatches(false);
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setBanner('');
    try {
      const skills = projForm.required_skills_str.split(',').map((s) => s.trim()).filter(Boolean);
      const res = await api.post('/api/freelance/projects', {
        ...projForm,
        required_skills: skills,
      });
      setShowCreate(false);
      setBanner(`Project '${res.data.project.title}' posted & saved to Geniffy memory.`);
      await loadData();
      loadRecommendations(res.data.project);
    } catch {
      setBanner('Failed to create project.');
    }
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyTarget) return;
    try {
      await api.post(`/api/freelance/projects/${applyTarget.id}/apply`, {
        cover_letter: coverLetter,
        proposed_rate: proposedRate,
        estimated_duration: applyTarget.duration,
      });
      setBanner(`Proposal submitted for '${applyTarget.title}' and synced to Geniffy memory.`);
      setApplyTarget(null);
      setCoverLetter('');
      loadData();
    } catch {
      setBanner('Failed to submit proposal.');
    }
  };

  const handleInvite = async (freelancerId: number, freelancerName: string) => {
    if (!selectedProject) return;
    try {
      await api.post('/api/freelance/invite', {
        freelancer_id: freelancerId,
        project_id: selectedProject.id,
        message: `Hi ${freelancerName}, your AI match score stood out for '${selectedProject.title}'. Let's connect!`,
      });
      setBanner(`Invited ${freelancerName} to '${selectedProject.title}' and remembered preference in Geniffy.`);
      loadData();
    } catch {
      setBanner('Could not invite freelancer.');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-7 w-7 animate-spin text-violet-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-obsidian-950">Freelancer–Client Marketplace</h1>
          <p className="text-sm text-obsidian-700">
            Two-sided matching by technical stack, portfolio projects, availability, and budget compatibility.
          </p>
        </div>
        {(user?.role === 'client' || user?.role === 'employer') && (
          <button
            type="button"
            onClick={() => setShowCreate((v) => !v)}
            className="gradient-btn inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium"
          >
            <Plus className="h-4 w-4" /> Post Client Project
          </button>
        )}
      </div>

      {banner && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> {banner}
        </div>
      )}

      {showCreate && (
        <form onSubmit={handleCreateProject} className="rounded-2xl border border-violet-200 bg-white p-6 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-navy-900">Submit New Project Brief</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <input
              required
              type="text"
              placeholder="Project Title (e.g. AI Support Copilot MVP)"
              value={projForm.title}
              onChange={(e) => setProjForm({ ...projForm, title: e.target.value })}
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="Category (e.g. Full-Stack & AI)"
              value={projForm.category}
              onChange={(e) => setProjForm({ ...projForm, category: e.target.value })}
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <input
              required
              type="text"
              placeholder="Required Skills (comma-separated)"
              value={projForm.required_skills_str}
              onChange={(e) => setProjForm({ ...projForm, required_skills_str: e.target.value })}
              className="sm:col-span-2 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <textarea
              required
              rows={3}
              placeholder="Detailed project requirements..."
              value={projForm.description}
              onChange={(e) => setProjForm({ ...projForm, description: e.target.value })}
              className="sm:col-span-2 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                value={projForm.budget_min}
                onChange={(e) => setProjForm({ ...projForm, budget_min: Number(e.target.value) })}
                placeholder="Min $"
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <input
                type="number"
                value={projForm.budget_max}
                onChange={(e) => setProjForm({ ...projForm, budget_max: Number(e.target.value) })}
                placeholder="Max $"
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
              <select
                value={projForm.budget_type}
                onChange={(e) => setProjForm({ ...projForm, budget_type: e.target.value as 'fixed' | 'hourly' })}
                className="rounded-xl border border-slate-200 px-2 py-2 text-sm"
              >
                <option value="hourly">Hourly</option>
                <option value="fixed">Fixed</option>
              </select>
            </div>
            <input
              type="text"
              value={projForm.duration}
              onChange={(e) => setProjForm({ ...projForm, duration: e.target.value })}
              placeholder="Duration (e.g. 6 weeks)"
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowCreate(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold">
              Cancel
            </button>
            <button type="submit" className="gradient-btn rounded-xl px-5 py-2 text-xs font-semibold">
              Publish &amp; Find Matching Freelancers
            </button>
          </div>
        </form>
      )}

      {/* Split View: Open Client Projects + AI Recommended Freelancers */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-6">
          <h2 className="text-base font-bold text-navy-900 flex items-center gap-2">
            <Layers className="h-4 w-4 text-violet-600" /> Active Client Projects ({projects.length})
          </h2>
          {projects.map((p) => {
            const active = selectedProject?.id === p.id;
            return (
              <div
                key={p.id}
                onClick={() => loadRecommendations(p)}
                className={`cursor-pointer rounded-2xl border p-5 transition-all ${
                  active ? 'border-violet-500 bg-violet-50/40 shadow-md' : 'border-slate-200 bg-white hover:border-violet-300'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-navy-900">{p.title}</h3>
                      {p.is_demo && (
                        <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">DEMO</span>
                      )}
                    </div>
                    <div className="mt-1 text-xs text-slate-500">
                      {p.category} · ${p.budget_min}–${p.budget_max} ({p.budget_type}) · {p.duration}
                    </div>
                  </div>
                  {typeof p.match_score === 'number' && (
                    <span className="rounded-xl bg-violet-600 px-2.5 py-1 text-xs font-bold text-white">
                      {p.match_score}% Fit
                    </span>
                  )}
                </div>
                <p className="mt-2.5 text-xs text-slate-600 leading-relaxed">{p.description}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(p.required_skills || []).map((sk) => (
                    <span key={sk} className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                      {sk}
                    </span>
                  ))}
                </div>
                {user?.role === 'freelancer' && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setApplyTarget(p);
                    }}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-navy-800"
                  >
                    <Send className="h-3.5 w-3.5" /> Submit Proposal
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Right: AI Ranked Freelancers for Selected Project */}
        <div className="space-y-4 lg:col-span-6">
          <h2 className="text-base font-bold text-navy-900 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-blue-600" />
            AI-Ranked Freelancers {selectedProject ? `for "${selectedProject.title}"` : ''}
          </h2>

          {loadingMatches ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-violet-600" />
            </div>
          ) : recommendedFreelancers.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
              Select a project on the left to compute AI freelancer rankings.
            </div>
          ) : (
            recommendedFreelancers.map((fl) => (
              <div key={fl.user_id} className="premium-card p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display font-bold text-navy-900">{fl.full_name}</h3>
                    <p className="text-xs text-slate-600">{fl.headline}</p>
                    <div className="mt-1 text-xs text-slate-500">
                      ${fl.hourly_rate}/hr · {fl.availability} · {fl.experience_years} yrs exp
                    </div>
                  </div>
                  <MatchRing score={fl.match_score} label="Fit" size={58} />
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(fl.technical_skills || []).map((sk) => (
                    <span
                      key={sk}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                        (fl.matched_skills || []).some((m) => m.toLowerCase() === sk.toLowerCase())
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {sk}
                    </span>
                  ))}
                </div>

                <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-700 space-y-1">
                  <div className="font-semibold text-navy-900">AI Recommendation Explanation:</div>
                  {(fl.explanation || []).map((ex, idx) => (
                    <div key={idx}>• {ex}</div>
                  ))}
                </div>

                {(user?.role === 'client' || user?.role === 'employer') && selectedProject && (
                  <button
                    type="button"
                    onClick={() => handleInvite(fl.user_id, fl.full_name)}
                    className="gradient-btn inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
                  >
                    <UserCheck className="h-3.5 w-3.5" /> Invite &amp; Contact Freelancer
                  </button>
                )}
              </div>
            ))
          )}

          {/* Recent Proposals / Invitations */}
          {proposals.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="text-sm font-bold text-navy-900 mb-3">Proposals &amp; Invitations</h3>
              <div className="space-y-2">
                {proposals.map((pr) => (
                  <div key={pr.id} className="rounded-xl bg-slate-50 p-3 text-xs border border-slate-200">
                    <div className="flex justify-between font-semibold text-navy-900">
                      <span>{pr.project_title} ({pr.freelancer_name})</span>
                      <span className="uppercase text-violet-700">{pr.status}</span>
                    </div>
                    <p className="mt-1 text-slate-600">{pr.cover_letter}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Freelancer Proposal Modal */}
      {applyTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={handleApply} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-navy-900">Apply to {applyTarget.title}</h3>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Proposed Rate ($)</label>
              <input
                type="number"
                value={proposedRate}
                onChange={(e) => setProposedRate(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Cover Letter / Pitch</label>
              <textarea
                required
                rows={4}
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                placeholder="Highlight relevant portfolio projects and timeline..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setApplyTarget(null)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold">
                Cancel
              </button>
              <button type="submit" className="gradient-btn rounded-xl px-4 py-2 text-xs font-semibold">
                Send Proposal
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
