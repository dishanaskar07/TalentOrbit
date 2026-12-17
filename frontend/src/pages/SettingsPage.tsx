import React, { useEffect, useState } from 'react';
import { CheckCircle2, Server, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const SettingsPage: React.FC = () => {
  const { user, profile, refreshMe } = useAuth();
  const [health, setHealth] = useState<any>(null);
  const [discoverable, setDiscoverable] = useState(Boolean(profile?.is_discoverable));
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    api.get('/api/health').then((r) => setHealth(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    if (profile) setDiscoverable(Boolean(profile.is_discoverable));
  }, [profile]);

  const toggleDiscoverability = async () => {
    const next = !discoverable;
    setDiscoverable(next);
    await api.put('/api/profile', { is_discoverable: next });
    await refreshMe();
    setSavedMsg(`Candidate discoverability updated to: ${next ? 'Discoverable' : 'Private'}.`);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Account &amp; Integration Settings</h1>
        <p className="text-sm text-slate-500">Manage privacy consent and inspect live backend diagnostics.</p>
      </div>

      {savedMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" /> {savedMsg}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-navy-900 flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-violet-600" /> Privacy &amp; Candidate Discoverability
        </h2>
        <p className="text-xs text-slate-600">
          When enabled, authorized employers using AI Talent Finder can rank and view your profile.
        </p>
        <button
          type="button"
          onClick={toggleDiscoverability}
          className={`rounded-xl px-4 py-2 text-xs font-semibold ${
            discoverable
              ? 'bg-emerald-600 text-white'
              : 'border border-slate-300 bg-slate-100 text-slate-800'
          }`}
        >
          {discoverable ? 'Discoverable (Click to Make Private)' : 'Private (Click to Opt In)'}
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
        <h2 className="text-base font-bold text-navy-900 flex items-center gap-2">
          <Server className="h-5 w-5 text-blue-600" /> Backend System &amp; SDK Status
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 text-xs">
          <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
            <div className="text-slate-500">Account</div>
            <div className="font-semibold text-navy-900 mt-0.5">{user?.email} ({user?.role})</div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
            <div className="text-slate-500">Database Backend</div>
            <div className="font-semibold text-navy-900 mt-0.5">
              {health?.database?.backend || 'checking...'} ({health?.database?.connected ? 'Connected' : 'Offline'})
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
            <div className="text-slate-500">Geniffy SDK Key</div>
            <div className="font-semibold text-navy-900 mt-0.5">
              {health?.geniffy_configured ? 'Configured Server-Side' : 'Not Configured (.env GENIFFY_API_KEY)'}
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
            <div className="text-slate-500">External LLM Key</div>
            <div className="font-semibold text-navy-900 mt-0.5">
              {health?.llm_configured ? 'Configured (OpenAI/Gemini)' : 'Using NLP Rule-Engine Fallback'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
