import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  Briefcase,
  CheckCircle2,
  ExternalLink,
  Loader2,
  MapPin,
  Search,
  Sparkles,
} from 'lucide-react';
import { api } from '../services/api';
import { MatchRing } from '../components/MatchRing';
import type { Opportunity } from '../types';

export const JobFinderPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('');
  const [jobType, setJobType] = useState('all');
  const [workMode, setWorkMode] = useState('all');
  const [includeLive, setIncludeLive] = useState(true);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [feedback, setFeedback] = useState('');

  const runSearch = async () => {
    setLoading(true);
    setFeedback('');
    try {
      const res = await api.post('/api/jobs/discover', {
        query,
        location,
        job_type: jobType,
        work_mode: workMode,
        include_live_sources: includeLive,
      });
      setData(res.data);
    } catch {
      setFeedback('Could not fetch opportunities right now.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runSearch();
  }, []);

  const handleSave = async (opp: Opportunity) => {
    if (!opp.id) {
      // Live API jobs can still be tracked in Application Tracker
      await handleTrack(opp, 'saved');
      return;
    }
    try {
      await api.post('/api/jobs/save', {
        job_id: opp.id,
        match_score: opp.match_score,
        match_explanation: { explanation: opp.explanation },
      });
      setFeedback(`Saved '${opp.title}' at ${opp.company} and synced to Geniffy memory.`);
    } catch {
      setFeedback('Could not save opportunity.');
    }
  };

  const handleTrack = async (opp: Opportunity, status = 'applied') => {
    try {
      await api.post('/api/jobs/applications', {
        job_id: opp.id,
        target_title: opp.title,
        target_company: opp.company,
        source_platform: opp.source_platform,
        apply_url: opp.apply_url,
        status,
        match_score: opp.match_score,
      });
      setFeedback(`Tracked '${opp.title}' (${status}) in Application Tracker & Geniffy memory.`);
    } catch {
      setFeedback('Could not track application.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">AI Job &amp; Internship Finder</h1>
        <p className="text-sm text-slate-500">
          Matches your resume, skills, and Geniffy-remembered preferences across live public APIs and demo listings.
        </p>
      </div>

      {/* Search Controls */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="grid gap-3 md:grid-cols-4">
          <div className="md:col-span-2 relative">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Role or skill (leave blank to auto-generate from resume)"
              className="w-full rounded-xl border border-slate-200 pl-10 pr-3.5 py-2.5 text-sm focus:border-violet-500 focus:outline-none"
            />
          </div>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Location (e.g. Bengaluru, Remote)"
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-violet-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={runSearch}
            disabled={loading}
            className="gradient-btn rounded-xl px-5 py-2.5 text-sm font-semibold flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            AI Match &amp; Discover
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={jobType}
              onChange={(e) => setJobType(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium"
            >
              <option value="all">All Types (Jobs &amp; Internships)</option>
              <option value="internship">Internships Only</option>
              <option value="job">Full-Time Jobs Only</option>
            </select>
            <select
              value={workMode}
              onChange={(e) => setWorkMode(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium"
            >
              <option value="all">All Work Modes</option>
              <option value="Remote">Remote</option>
              <option value="Hybrid">Hybrid</option>
              <option value="On-site">On-site</option>
            </select>
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
            <input
              type="checkbox"
              checked={includeLive}
              onChange={(e) => setIncludeLive(e.target.checked)}
              className="rounded border-slate-300 text-violet-600"
            />
            Include Live Public API Sources (Remotive)
          </label>
        </div>

        {data?.generated_queries && (
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 border-t border-slate-100 pt-3">
            <span className="font-semibold">AI Queries:</span>
            {data.generated_queries.map((q: string) => (
              <span key={q} className="rounded-md bg-violet-50 px-2 py-0.5 text-violet-700 font-medium">{q}</span>
            ))}
            <span className="ml-auto text-slate-500">
              Live API: <strong>{data.live_results_count}</strong> · Demo Listings: <strong>{data.demo_results_count}</strong>
            </span>
          </div>
        )}
      </div>

      {/* Legitimate Portal Deep-Search Links */}
      {data?.platform_search_links && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-600 mb-2">
            Direct Platform Discovery Links (Respects Terms &amp; Auth Policies):
          </div>
          <div className="flex flex-wrap gap-2">
            {data.platform_search_links.map((link: any) => (
              <a
                key={link.platform}
                href={link.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-navy-900 hover:border-violet-400 hover:bg-violet-50 transition-colors"
              >
                {link.platform} <ExternalLink className="h-3 w-3 text-slate-500" />
              </a>
            ))}
          </div>
        </div>
      )}

      {feedback && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> {feedback}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-7 w-7 animate-spin text-violet-600" />
        </div>
      ) : (data?.opportunities || []).length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          No matching opportunities found. Try clearing filters or expanding your query.
        </div>
      ) : (
        <div className="grid gap-4">
          {data.opportunities.map((opp: Opportunity, idx: number) => (
            <div key={(opp.external_id || opp.title) + idx} className="premium-card p-6">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-lg font-bold text-navy-900">{opp.title}</h3>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        opp.is_demo
                          ? 'bg-amber-100 text-amber-800 border border-amber-200'
                          : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      }`}
                    >
                      {opp.is_demo ? 'DEMO LISTING' : 'LIVE API'}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                      {opp.source_platform}
                    </span>
                  </div>

                  <div className="mt-1.5 flex flex-wrap items-center gap-4 text-xs text-slate-600">
                    <span className="font-semibold text-navy-800 flex items-center gap-1">
                      <Briefcase className="h-3.5 w-3.5" /> {opp.company}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" /> {opp.location} ({opp.work_mode})
                    </span>
                    <span>Exp: {opp.experience_required}</span>
                    {opp.posted_at && <span>Posted: {opp.posted_at}</span>}
                    {opp.salary_or_stipend && <span className="font-medium text-emerald-700">{opp.salary_or_stipend}</span>}
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <MatchRing score={opp.match_score} label="AI Match" size={64} />
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {(opp.required_skills || []).map((sk) => {
                  const isMatched = (opp.matched_skills || []).some((m) => m.toLowerCase() === sk.toLowerCase());
                  return (
                    <span
                      key={sk}
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        isMatched
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {isMatched ? '✓ ' : ''}{sk}
                    </span>
                  );
                })}
              </div>

              {opp.explanation?.length > 0 && (
                <div className="mt-4 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-700 space-y-1">
                  <div className="font-semibold text-navy-900">Why TalentOrbit matched you:</div>
                  {opp.explanation.map((line, i) => (
                    <div key={i}>• {line}</div>
                  ))}
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleSave(opp)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-navy-900 hover:bg-slate-50"
                >
                  <Bookmark className="h-3.5 w-3.5 text-violet-600" /> Save Opportunity
                </button>
                <button
                  type="button"
                  onClick={() => handleTrack(opp, 'applied')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50 px-3.5 py-2 text-xs font-semibold text-violet-800 hover:bg-violet-100"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Track Application
                </button>
                {opp.apply_url && (
                  <a
                    href={opp.apply_url}
                    target="_blank"
                    rel="noreferrer"
                    className="gradient-btn ml-auto inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
                  >
                    Apply Externally <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
