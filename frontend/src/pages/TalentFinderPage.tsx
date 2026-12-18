import React, { useEffect, useState } from 'react';
import { BookmarkPlus, CheckCircle2, Loader2, Plus, Search, ShieldCheck, Users } from 'lucide-react';
import { api } from '../services/api';
import { MatchRing } from '../components/MatchRing';
import type { HiringRequirement, RankedCandidate } from '../types';

export const TalentFinderPage: React.FC = () => {
  const [requirements, setRequirements] = useState<HiringRequirement[]>([]);
  const [activeReq, setActiveReq] = useState<HiringRequirement | null>(null);
  const [candidates, setCandidates] = useState<RankedCandidate[]>([]);
  const [pipeline, setPipeline] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [banner, setBanner] = useState('');

  const [form, setForm] = useState({
    company_name: 'OrbitStack AI',
    title: '',
    description: '',
    required_qualifications_str: 'B.Tech / M.Tech in CS or AI',
    required_skills_str: 'Python, FastAPI, PostgreSQL, Scikit-learn',
    preferred_skills_str: 'React, TypeScript, Docker',
    experience_level: 'Entry / Mid',
    min_experience_years: 1,
    location: 'Remote / Bengaluru',
    work_mode: 'Hybrid',
    salary_range: '',
  });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [reqRes, pipeRes] = await Promise.all([
        api.get('/api/employer/requirements'),
        api.get('/api/employer/pipeline'),
      ]);
      const list = reqRes.data.requirements || [];
      setRequirements(list);
      setPipeline(pipeRes.data.pipeline || []);
      if (list.length > 0 && !activeReq) {
        searchCandidates(list[0]);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const searchCandidates = async (req: HiringRequirement) => {
    setActiveReq(req);
    setSearching(true);
    try {
      const res = await api.get(`/api/employer/requirements/${req.id}/search-candidates`);
      setCandidates(res.data.candidates || []);
    } finally {
      setSearching(false);
    }
  };

  const handleCreateRequirement = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/api/employer/requirements', {
        company_name: form.company_name,
        title: form.title,
        description: form.description,
        required_qualifications: form.required_qualifications_str.split(',').map((s) => s.trim()).filter(Boolean),
        required_skills: form.required_skills_str.split(',').map((s) => s.trim()).filter(Boolean),
        preferred_skills: form.preferred_skills_str.split(',').map((s) => s.trim()).filter(Boolean),
        experience_level: form.experience_level,
        min_experience_years: form.min_experience_years,
        location: form.location,
        work_mode: form.work_mode,
        salary_range: form.salary_range,
      });
      setShowNew(false);
      setBanner(`Hiring requirement '${res.data.requirement.title}' created & synced to Geniffy memory.`);
      await loadAll();
      searchCandidates(res.data.requirement);
    } catch {
      setBanner('Could not create hiring requirement.');
    }
  };

  const saveCandidate = async (cand: RankedCandidate) => {
    try {
      await api.post('/api/employer/pipeline', {
        candidate_user_id: cand.user_id,
        requirement_id: activeReq?.id || null,
        stage: 'shortlisted',
        match_score: cand.match_score,
        match_explanation: { explanation: cand.explanation },
      });
      setBanner(`${cand.full_name} added to Recruitment Pipeline (Shortlisted).`);
      loadAll();
    } catch (err: any) {
      setBanner(err?.response?.data?.detail || 'Could not save candidate.');
    }
  };

  const updateStage = async (pipelineId: number, stage: string) => {
    await api.patch(`/api/employer/pipeline/${pipelineId}`, { stage });
    loadAll();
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
          <h1 className="font-display text-2xl font-bold text-obsidian-950">Talent Finder &amp; Pipeline</h1>
          <p className="text-sm text-obsidian-700">
            Searches only candidates who explicitly consented to profile discoverability.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowNew((v) => !v)}
          className="gradient-btn inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium"
        >
          <Plus className="h-4 w-4" /> New Hiring Requirement
        </button>
      </div>

      <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 px-4 py-2.5 text-xs text-emerald-900 flex items-center gap-2">
        <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
        Privacy Enforcement Active: Only candidate profiles with explicit <strong>is_discoverable = true</strong> consent appear below.
      </div>

      {banner && (
        <div className="rounded-xl border border-violet-200 bg-violet-50 px-4 py-3 text-xs font-medium text-violet-900 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> {banner}
        </div>
      )}

      {showNew && (
        <form onSubmit={handleCreateRequirement} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-navy-900">Create Hiring Requirement</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <input
              required
              type="text"
              placeholder="Company Name"
              value={form.company_name}
              onChange={(e) => setForm({ ...form, company_name: e.target.value })}
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <input
              required
              type="text"
              placeholder="Role Title (e.g. Machine Learning Engineer)"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <input
              required
              type="text"
              placeholder="Required Skills (comma-separated)"
              value={form.required_skills_str}
              onChange={(e) => setForm({ ...form, required_skills_str: e.target.value })}
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="Preferred Skills (comma-separated)"
              value={form.preferred_skills_str}
              onChange={(e) => setForm({ ...form, preferred_skills_str: e.target.value })}
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <textarea
              required
              rows={3}
              placeholder="Job Description..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="sm:col-span-2 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="Location"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
            <input
              type="number"
              step="0.5"
              placeholder="Min Experience (Years)"
              value={form.min_experience_years}
              onChange={(e) => setForm({ ...form, min_experience_years: Number(e.target.value) })}
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowNew(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold">
              Cancel
            </button>
            <button type="submit" className="gradient-btn rounded-xl px-5 py-2 text-xs font-semibold">
              Save &amp; Rank Candidates
            </button>
          </div>
        </form>
      )}

      {/* Requirements + Candidates */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-4">
          <h2 className="text-sm font-bold text-navy-900">Hiring Requirements</h2>
          {requirements.map((req) => (
            <button
              key={req.id}
              type="button"
              onClick={() => searchCandidates(req)}
              className={`w-full text-left rounded-2xl border p-4 transition-all ${
                activeReq?.id === req.id
                  ? 'border-violet-500 bg-violet-50/50 shadow'
                  : 'border-slate-200 bg-white hover:border-violet-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="text-sm font-bold text-navy-900">{req.title}</div>
                {req.is_demo && <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">DEMO</span>}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">{req.company_name} · {req.location}</div>
              <div className="mt-2 flex flex-wrap gap-1">
                {(req.required_skills || []).slice(0, 4).map((s) => (
                  <span key={s} className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-700">{s}</span>
                ))}
              </div>
            </button>
          ))}

          {/* Pipeline Snapshot */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm mt-4">
            <h3 className="text-sm font-bold text-navy-900 mb-3 flex items-center gap-1.5">
              <Users className="h-4 w-4 text-violet-600" /> Recruitment Pipeline ({pipeline.length})
            </h3>
            {pipeline.length === 0 ? (
              <p className="text-xs text-slate-500">Shortlist candidates on the right to manage stages.</p>
            ) : (
              <div className="space-y-2.5">
                {pipeline.map((item) => (
                  <div key={item.id} className="rounded-xl bg-slate-50 p-3 border border-slate-200 text-xs">
                    <div className="font-semibold text-navy-900">{item.candidate_name} ({item.match_score}%)</div>
                    <select
                      value={item.stage}
                      onChange={(e) => updateStage(item.id, e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs"
                    >
                      <option value="saved">Saved</option>
                      <option value="shortlisted">Shortlisted</option>
                      <option value="interview">Interview</option>
                      <option value="offer">Offer</option>
                      <option value="hired">Hired</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4 lg:col-span-8">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-navy-900 flex items-center gap-2">
              <Search className="h-4 w-4 text-violet-600" />
              Ranked Discoverable Candidates {activeReq ? `for "${activeReq.title}"` : ''}
            </h2>
          </div>

          {searching ? (
            <div className="flex justify-center py-14">
              <Loader2 className="h-6 w-6 animate-spin text-violet-600" />
            </div>
          ) : candidates.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              No discoverable candidates found yet.
            </div>
          ) : (
            candidates.map((cand) => (
              <div key={cand.user_id} className="premium-card p-6 space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-base font-bold text-navy-900">{cand.full_name}</h3>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-600">
                        {cand.role}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">{cand.headline}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {cand.degree} {cand.university ? `· ${cand.university}` : ''} · {cand.experience_years} yrs exp · {cand.location}
                    </p>
                  </div>
                  <MatchRing score={cand.match_score} label="Match" size={62} />
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(cand.technical_skills || []).map((sk) => (
                    <span
                      key={sk}
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        (cand.matched_skills || []).some((m) => m.toLowerCase() === sk.toLowerCase())
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {sk}
                    </span>
                  ))}
                </div>

                <div className="rounded-xl bg-slate-50 p-3.5 text-xs text-slate-700 space-y-1">
                  <div className="font-semibold text-navy-900">Why this candidate ranks here:</div>
                  {(cand.explanation || []).map((line, i) => (
                    <div key={i}>• {line}</div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => saveCandidate(cand)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800"
                >
                  <BookmarkPlus className="h-3.5 w-3.5" /> Save to Recruitment Pipeline
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
