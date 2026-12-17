import React, { useEffect, useState } from 'react';
import { ClipboardList, ExternalLink, Loader2 } from 'lucide-react';
import { api } from '../services/api';
import type { ApplicationItem } from '../types';

export const ApplicationsPage: React.FC = () => {
  const [apps, setApps] = useState<ApplicationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/jobs/applications');
      setApps(res.data.applications || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id: number, status: string) => {
    await api.patch(`/api/jobs/applications/${id}`, { status });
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
        <h1 className="text-2xl font-bold text-navy-900">Application Tracker</h1>
        <p className="text-sm text-slate-500">Monitor your pipeline from saved to offer across platforms.</p>
      </div>

      {apps.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          No applications tracked yet. Click &ldquo;Track Application&rdquo; on any job or internship card.
        </div>
      ) : (
        <div className="space-y-3">
          {apps.map((a) => (
            <div key={a.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <ClipboardList className="h-4 w-4 text-blue-600" />
                  <h3 className="font-bold text-navy-900">{a.target_title}</h3>
                  {a.match_score > 0 && (
                    <span className="rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-semibold text-violet-700">
                      {a.match_score}% Match
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  {a.target_company} · {a.source_platform}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <select
                  value={a.status}
                  onChange={(e) => updateStatus(a.id, e.target.value)}
                  className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-navy-900"
                >
                  <option value="saved">Saved</option>
                  <option value="applied">Applied</option>
                  <option value="interviewing">Interviewing</option>
                  <option value="offer">Offer</option>
                  <option value="rejected">Rejected</option>
                </select>
                {a.apply_url && (
                  <a
                    href={a.apply_url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                  >
                    <ExternalLink className="h-4 w-4" />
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
