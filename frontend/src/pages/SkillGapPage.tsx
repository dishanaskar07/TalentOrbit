import React, { useEffect, useState } from 'react';
import { BookOpen, BrainCircuit, CheckCircle2, Circle, Loader2, Sparkles, Target } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import type { SkillGapData } from '../types';

export const SkillGapPage: React.FC = () => {
  const { profile, refreshMe } = useAuth();
  const [targetRole, setTargetRole] = useState(profile?.target_role || 'Machine Learning Intern');
  const [jobDesc, setJobDesc] = useState('');
  const [analyses, setAnalyses] = useState<SkillGapData[]>([]);
  const [active, setActive] = useState<SkillGapData | null>(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [banner, setBanner] = useState('');

  const loadAnalyses = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/skill-gap');
      const list = res.data.analyses || [];
      setAnalyses(list);
      if (list.length > 0 && !active) {
        setActive(list[0]);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalyses();
  }, []);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setAnalyzing(true);
    setBanner('');
    try {
      const res = await api.post('/api/skill-gap/analyze', {
        target_role: targetRole,
        job_description: jobDesc || undefined,
      });
      setActive(res.data.analysis);
      setBanner(
        `Analyzed skill gaps for '${res.data.analysis.target_role}'. Saved roadmap & gaps to Geniffy memory.`
      );
      await loadAnalyses();
    } finally {
      setAnalyzing(false);
    }
  };

  const toggleSkillCompletion = async (skill: string, completed: boolean) => {
    if (!active) return;
    setBanner('');
    try {
      const res = await api.patch(`/api/skill-gap/${active.id}/progress`, {
        skill,
        completed,
      });
      setActive(res.data.analysis);
      await refreshMe();
      setBanner(
        completed
          ? `Marked '${skill}' completed! Profile skills updated & Geniffy memory corrected.`
          : `Moved '${skill}' back to pending.`
      );
      await loadAnalyses();
    } catch {
      setBanner('Failed to update progress.');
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
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Smart Skill Gap Analyzer</h1>
        <p className="text-sm text-slate-500">
          Compare your current stack against target roles, generate a prioritized learning roadmap, and track improvement in Geniffy memory.
        </p>
      </div>

      {/* Analyzer Form */}
      <form onSubmit={handleAnalyze} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">Target Role</label>
            <input
              type="text"
              required
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g. Machine Learning Intern, Full-Stack Developer, AI Engineer"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-violet-500 focus:outline-none"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={analyzing}
              className="gradient-btn w-full rounded-xl py-2.5 text-sm font-semibold flex items-center justify-center gap-2"
            >
              {analyzing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              Analyze Skill Gaps
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Optional Job Description (paste JD to extract extra required skills)
          </label>
          <textarea
            rows={2}
            value={jobDesc}
            onChange={(e) => setJobDesc(e.target.value)}
            placeholder="Paste a target job description here..."
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-violet-500 focus:outline-none"
          />
        </div>
      </form>

      {banner && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800 flex items-center gap-2">
          <BrainCircuit className="h-4 w-4 shrink-0" /> {banner}
        </div>
      )}

      {/* History Switcher */}
      {analyses.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {analyses.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => setActive(a)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold border ${
                active?.id === a.id
                  ? 'border-violet-600 bg-violet-50 text-violet-800'
                  : 'border-slate-200 bg-white text-slate-600'
              }`}
            >
              {a.target_role} ({a.readiness_score}%)
            </button>
          ))}
        </div>
      )}

      {active ? (
        <div className="space-y-6">
          {/* Readiness Summary */}
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl bg-gradient-to-br from-navy-900 to-violet-950 p-6 text-white shadow-lg">
              <div className="flex items-center gap-2 text-xs text-cyan-300 font-semibold">
                <Target className="h-4 w-4" /> TARGET ROLE READINESS
              </div>
              <div className="mt-2 text-3xl font-extrabold">{active.readiness_score}%</div>
              <div className="mt-1 text-xs text-slate-300">{active.target_role}</div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="text-xs font-bold uppercase text-emerald-700">Current / Completed Skills</div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {(active.current_skills || []).map((s) => (
                  <span key={s} className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                    ✓ {s}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="text-xs font-bold uppercase text-amber-700">Missing Skills (To Learn)</div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {(active.missing_skills || []).length === 0 ? (
                  <span className="text-xs text-emerald-700 font-semibold">All benchmark skills covered!</span>
                ) : (
                  active.missing_skills.map((s) => (
                    <span key={s} className="rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                      {s}
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Personalized Learning Roadmap */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-navy-900">
                Personalized Learning Roadmap (Click to Mark Completed &amp; Update Geniffy)
              </h2>
            </div>

            <div className="space-y-3">
              {(active.roadmap || []).map((item) => {
                const done = item.status === 'completed';
                return (
                  <div
                    key={item.skill}
                    className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border p-4 transition-all ${
                      done ? 'border-emerald-200 bg-emerald-50/40' : 'border-slate-200 bg-slate-50/60'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => toggleSkillCompletion(item.skill, !done)}
                        className="mt-0.5 text-violet-600 hover:scale-110 transition-transform"
                        title={done ? 'Mark pending' : 'Mark completed'}
                      >
                        {done ? (
                          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                        ) : (
                          <Circle className="h-5 w-5 text-slate-400" />
                        )}
                      </button>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`text-sm font-bold ${done ? 'line-through text-slate-500' : 'text-navy-900'}`}>
                            {item.skill}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              item.priority === 'High'
                                ? 'bg-rose-100 text-rose-700'
                                : 'bg-blue-100 text-blue-700'
                            }`}
                          >
                            {item.priority} Priority
                          </span>
                          <span className="text-[11px] text-slate-500">~{item.estimated_hours} hrs</span>
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                          <BookOpen className="h-3.5 w-3.5 text-slate-400" />
                          {(item.resources || []).join(' · ')}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleSkillCompletion(item.skill, !done)}
                      className={`shrink-0 rounded-xl px-3.5 py-1.5 text-xs font-semibold ${
                        done
                          ? 'border border-slate-200 bg-white text-slate-600'
                          : 'bg-violet-600 text-white hover:bg-violet-500'
                      }`}
                    >
                      {done ? 'Completed' : 'Mark Learned'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          Enter your target role above to run an AI skill gap analysis.
        </div>
      )}
    </div>
  );
};
