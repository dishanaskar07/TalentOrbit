import React, { useEffect, useState } from 'react';
import { Bookmark, ExternalLink, Loader2, Trash2 } from 'lucide-react';
import { api } from '../services/api';

export const SavedOpportunitiesPage: React.FC = () => {
  const [saved, setSaved] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/jobs/saved');
      setSaved(res.data.saved || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleRemove = async (savedId: number) => {
    await api.delete(`/api/jobs/save/${savedId}`);
    load();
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
        <h1 className="text-2xl font-bold text-navy-900">Saved Opportunities</h1>
        <p className="text-sm text-slate-500">Bookmarked jobs and internships with preserved AI match scores.</p>
      </div>

      {saved.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          No saved opportunities yet. Explore the Job &amp; Internship Finder to bookmark roles.
        </div>
      ) : (
        <div className="grid gap-4">
          {saved.map((item) => (
            <div key={item.saved_id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <Bookmark className="h-4 w-4 text-violet-600" />
                  <h3 className="font-bold text-navy-900">{item.title}</h3>
                  {item.is_demo && (
                    <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">DEMO</span>
                  )}
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  {item.company} · {item.location} ({item.work_mode}) · {item.source_platform}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="rounded-xl bg-violet-600 px-3 py-1 text-xs font-bold text-white">
                  {item.match_score}% Match
                </span>
                {item.apply_url && (
                  <a
                    href={item.apply_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-navy-900 hover:bg-slate-50"
                  >
                    Apply <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => handleRemove(item.saved_id)}
                  className="rounded-xl border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
