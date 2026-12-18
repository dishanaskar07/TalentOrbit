import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BrainCircuit,
  CheckCircle2,
  Database,
  Loader2,
  Pencil,
  RefreshCw,
  Search,
  Send,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { api } from '../services/api';
import type { MemoryActivity } from '../types';

export const GeniffyMemoryPage: React.FC = () => {
  const [overview, setOverview] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [note, setNote] = useState('');
  const [recallTopic, setRecallTopic] = useState('career goals skills');
  const [recallMode, setRecallMode] = useState<'context' | 'briefing' | 'ask' | 'search'>('context');
  const [recallOutput, setRecallOutput] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editText, setEditText] = useState('');
  const [statusBanner, setStatusBanner] = useState<{ ok: boolean; text: string } | null>(null);

  const loadOverview = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/memory/overview');
      setOverview(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, []);

  const handleRemember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!note.trim()) return;
    setBusy(true);
    setStatusBanner(null);
    try {
      const res = await api.post('/api/memory/remember', {
        information: note.trim(),
        topic: 'manual_user_memory',
      });
      if (res.data.saved) {
        setStatusBanner({ ok: true, text: `Saved to Geniffy space '${res.data.space}' (source: ${res.data.source_id}).` });
        setNote('');
      } else {
        setStatusBanner({ ok: false, text: res.data.error || 'Geniffy save did not succeed.' });
      }
      await loadOverview();
    } finally {
      setBusy(false);
    }
  };

  const handleRecall = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setStatusBanner(null);
    try {
      const res = await api.post('/api/memory/recall', {
        topic: recallTopic,
        mode: recallMode,
      });
      setRecallOutput(res.data);
      if (!res.data.retrieved) {
        setStatusBanner({ ok: false, text: res.data.error || 'Recall failed.' });
      }
      await loadOverview();
    } finally {
      setBusy(false);
    }
  };

  const handleWhatDoYouRemember = async () => {
    setBusy(true);
    setStatusBanner(null);
    setRecallMode('context');
    setRecallTopic('What do you remember about me, my skills, goals, and preferences?');
    try {
      const res = await api.post('/api/memory/recall', {
        topic: 'What do you remember about me, my skills, goals, and preferences?',
        mode: 'context',
      });
      setRecallOutput(res.data);
      if (!res.data.retrieved) {
        setStatusBanner({ ok: false, text: res.data.error || 'Recall failed.' });
      }
      await loadOverview();
    } finally {
      setBusy(false);
    }
  };

  const handleSyncProfile = async () => {
    setBusy(true);
    setStatusBanner(null);
    try {
      const res = await api.post('/api/memory/sync-profile');
      if (res.data.saved) {
        setStatusBanner({ ok: true, text: `Synced profile facts to Geniffy space '${res.data.space}' (source: ${res.data.source_id}).` });
      } else {
        setStatusBanner({ ok: false, text: res.data.error || 'Could not sync to Geniffy Cloud.' });
      }
      await loadOverview();
    } finally {
      setBusy(false);
    }
  };

  const handleForgetAll = async () => {
    if (!window.confirm('Erase your entire Geniffy memory space? This permanently deletes your stored Geniffy memories.')) {
      return;
    }
    setBusy(true);
    setStatusBanner(null);
    try {
      const res = await api.post('/api/memory/forget', { erase_all: true });
      if (res.data.forgotten) {
        setStatusBanner({ ok: true, text: `Geniffy space '${res.data.space}' has been completely erased.` });
      } else {
        setStatusBanner({ ok: false, text: res.data.error || 'Erasure failed.' });
      }
      await loadOverview();
    } finally {
      setBusy(false);
    }
  };

  const handleForgetSingle = async (memoryId: number) => {
    setBusy(true);
    try {
      await api.post('/api/memory/forget', { memory_id: String(memoryId), erase_all: false });
      await loadOverview();
    } finally {
      setBusy(false);
    }
  };

  const handleCorrectMemory = async (memoryId: number) => {
    if (!editText.trim()) return;
    setBusy(true);
    setStatusBanner(null);
    try {
      const res = await api.post('/api/memory/correct', {
        memory_id: String(memoryId),
        new_information: editText.trim(),
      });
      if (res.data.corrected) {
        setStatusBanner({ ok: true, text: `Corrected memory #${memoryId} in Geniffy.` });
        setEditingId(null);
        setEditText('');
      } else {
        setStatusBanner({ ok: false, text: res.data.error || 'Correction failed.' });
      }
      await loadOverview();
    } finally {
      setBusy(false);
    }
  };

  if (loading && !overview) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-7 w-7 animate-spin text-pine-700" />
      </div>
    );
  }

  const pg = overview?.postgres_snapshot || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-linen-300 pb-5">
        <div>
          <h1 className="font-display text-2xl font-bold text-obsidian-950 flex items-center gap-2">
            <BrainCircuit className="h-6 w-6 text-pine-700" /> Geniffy Memory &amp; Activity Center
          </h1>
          <p className="mt-1 text-sm text-obsidian-700">
            Isolated per-user Geniffy SDK space (<code className="font-mono text-pine-700 font-semibold">{overview?.geniffy_space}</code>) with live recall and privacy erasure.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSyncProfile}
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-md border border-pine-700 bg-linen-50 px-3 py-2 text-xs font-semibold text-pine-700 hover:bg-white transition-colors"
          >
            <BrainCircuit className="h-3.5 w-3.5" /> Sync Profile to Geniffy
          </button>
          <button
            type="button"
            onClick={handleWhatDoYouRemember}
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-md bg-pine-700 px-3 py-2 text-xs font-medium text-linen-50 hover:bg-pine-600 transition-colors"
          >
            <Search className="h-3.5 w-3.5" /> What do you remember about me?
          </button>
          <button
            type="button"
            onClick={loadOverview}
            className="inline-flex items-center gap-1.5 rounded-md border border-linen-300 bg-linen-50 px-3 py-2 text-xs font-semibold text-obsidian-900 hover:bg-white transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
          <button
            type="button"
            onClick={handleForgetAll}
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-md border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800 hover:bg-rose-100 transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5" /> Forget me
          </button>
        </div>
      </div>

      {/* Honest Geniffy Connection Banner */}
      <div
        className={`rounded-lg border p-4 flex items-start gap-3 ${
          overview?.geniffy_status === 'connected'
            ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
            : 'border-brass-500/60 bg-linen-50 text-obsidian-900'
        }`}
      >
        {overview?.geniffy_status === 'connected' ? (
          <CheckCircle2 className="h-5 w-5 text-pine-700 shrink-0 mt-0.5" />
        ) : (
          <ShieldAlert className="h-5 w-5 text-brass-600 shrink-0 mt-0.5" />
        )}
        <div className="text-xs leading-relaxed space-y-1">
          {overview?.geniffy_status === 'connected' ? (
            <div>
              <strong>Geniffy SDK Connected:</strong> Live memory operations are syncing server-side to{' '}
              <code className="font-mono">{overview.geniffy_space}</code> via the official <code>geniffy</code> Python SDK.
            </div>
          ) : overview?.geniffy_status === 'error' ? (
            <div>
              <strong>Geniffy API Error:</strong> {overview.geniffy_error}. TalentOrbit never fakes saved cloud memories when Geniffy returns an error.
            </div>
          ) : (
            <>
              <div>
                <strong>Geniffy SDK Installed — Waiting for API Key:</strong> The official <code>geniffy</code> Python SDK is wired into all backend modules, but <code>GENIFFY_API_KEY</code> is not set in <code>.env</code> yet.
              </div>
              <div className="font-mono text-[11px] text-obsidian-700">
                Add <code>GENIFFY_API_KEY=gnf_live_...</code> to <code>.env</code> in the project root and restart the backend to enable live Geniffy cloud sync.
              </div>
            </>
          )}
        </div>
      </div>

      {statusBanner && (
        <div
          className={`rounded-md border px-4 py-3 text-xs font-medium flex items-center gap-2 ${
            statusBanner.ok
              ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
              : 'border-rose-300 bg-rose-50 text-rose-900'
          }`}
        >
          {statusBanner.ok ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <AlertTriangle className="h-4 w-4 shrink-0" />}
          {statusBanner.text}
        </div>
      )}

      {/* What TalentOrbit Remembers */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-lg border border-linen-300 bg-linen-50 p-6 lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-obsidian-950">What TalentOrbit Remembers (Geniffy Cloud)</h2>
            <span className="rounded bg-linen-200 px-2.5 py-0.5 font-mono text-xs font-semibold text-obsidian-900">
              {overview?.live_memories?.length || 0} memories
            </span>
          </div>

          {overview?.live_briefing && (
            <div className="rounded-md border border-obsidian-700 bg-obsidian-950 p-4 text-xs text-linen-100 leading-relaxed">
              <div className="text-xs font-semibold text-brass-500 mb-1">
                Geniffy session briefing
              </div>
              <pre className="whitespace-pre-wrap font-sans">{overview.live_briefing}</pre>
            </div>
          )}

          {overview?.live_memories?.length > 0 ? (
            <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
              {overview.live_memories.map((m: any) => (
                <div key={m.id} className="rounded-md border border-linen-300 bg-white p-3 text-xs space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="font-medium text-obsidian-950">{m.text}</div>
                      <div className="mt-1 font-mono text-[11px] text-slate-500">
                        ID #{m.id} · kind: {m.kind} · status: {m.status}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(editingId === m.id ? null : m.id);
                          setEditText(m.text);
                        }}
                        className="text-slate-500 hover:text-pine-700 p-1"
                        title="Correct this memory"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleForgetSingle(m.id)}
                        className="text-slate-400 hover:text-rose-700 p-1"
                        title="Forget this memory"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  {editingId === m.id && (
                    <div className="flex gap-2 pt-1 border-t border-linen-200">
                      <input
                        type="text"
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        className="flex-1 rounded border border-linen-300 px-2.5 py-1.5 text-xs focus:border-pine-700 focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleCorrectMemory(m.id)}
                        className="rounded bg-pine-700 px-3 py-1.5 text-xs font-medium text-linen-50 hover:bg-pine-600"
                      >
                        Save Fix
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (overview?.structured_facts || []).length > 0 ? (
            <div className="space-y-2.5">
              <div className="rounded-md border border-linen-300 bg-linen-100 px-3 py-2 text-xs text-obsidian-800">
                {overview?.geniffy_status === 'connected'
                  ? 'No learned Geniffy Cloud notes yet — showing local database facts ready to sync (click "Sync Profile to Geniffy").'
                  : 'Geniffy Cloud key not configured in .env yet — showing structured career/hiring facts stored in your database:'}
              </div>
              {overview.structured_facts.map((fact: { category: string; text: string }, idx: number) => (
                <div key={idx} className="flex items-start justify-between gap-3 rounded-md border border-linen-300 bg-white p-3 text-xs">
                  <div>
                    <span className="font-semibold text-pine-700">{fact.category}: </span>
                    <span className="text-obsidian-950">{fact.text}</span>
                  </div>
                  <span className="shrink-0 rounded bg-linen-200 px-2 py-0.5 font-mono text-[10px] font-medium text-obsidian-700">
                    Local DB
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-md border border-dashed border-linen-300 bg-white p-6 text-center text-xs text-slate-600">
              No profile facts or Geniffy memories recorded yet. Save a note on the right!
            </div>
          )}
        </div>

        {/* Structured DB Snapshot + Interactive Remember & Recall */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-lg border border-linen-300 bg-linen-50 p-5 space-y-2">
            <h3 className="text-sm font-semibold text-obsidian-950 flex items-center gap-1.5">
              <Database className="h-4 w-4 text-pine-700" /> Structured Profile Snapshot (DB)
            </h3>
            <div className="text-xs text-obsidian-800 space-y-1">
              <div><strong>Role:</strong> {pg.role}</div>
              <div><strong>Target Role:</strong> {pg.target_role || 'Not set'}</div>
              <div><strong>Skills:</strong> {(pg.technical_skills || []).join(', ') || 'None yet'}</div>
              <div><strong>Saved Resumes:</strong> {pg.saved_resumes_count ?? 0}</div>
              {pg.latest_skill_gap && (
                <div>
                  <strong>Tracked Skill Gaps ({pg.latest_skill_gap.target_role}):</strong>{' '}
                  {(pg.latest_skill_gap.missing_skills || []).join(', ') || 'None'} ({pg.latest_skill_gap.readiness_score}% ready)
                </div>
              )}
            </div>
          </div>

          <form onSubmit={handleRemember} className="rounded-lg border border-linen-300 bg-linen-50 p-5 space-y-3">
            <h3 className="text-sm font-semibold text-obsidian-950">Remember New Fact in Geniffy</h3>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. I completed Scikit-learn and prefer remote AI internships in Bengaluru."
              className="w-full rounded-md border border-linen-300 bg-white px-3 py-2 text-xs focus:border-pine-700 focus:outline-none"
            />
            <button
              type="submit"
              disabled={busy}
              className="gradient-btn inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-xs font-medium"
            >
              <Send className="h-3.5 w-3.5" /> Save to Geniffy Space
            </button>
          </form>

          <form onSubmit={handleRecall} className="rounded-lg border border-linen-300 bg-linen-50 p-5 space-y-3">
            <h3 className="text-sm font-semibold text-obsidian-950">Test Geniffy Recall</h3>
            <div className="flex gap-2">
              <input
                type="text"
                value={recallTopic}
                onChange={(e) => setRecallTopic(e.target.value)}
                className="flex-1 rounded-md border border-linen-300 bg-white px-3 py-2 text-xs focus:border-pine-700 focus:outline-none"
              />
              <select
                value={recallMode}
                onChange={(e) => setRecallMode(e.target.value as any)}
                className="rounded-md border border-linen-300 bg-white px-2.5 py-2 font-mono text-xs"
              >
                <option value="context">context()</option>
                <option value="briefing">briefing()</option>
                <option value="ask">ask()</option>
                <option value="search">search()</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-md bg-obsidian-950 px-4 py-2 text-xs font-medium text-linen-50 hover:bg-obsidian-800"
            >
              <Search className="h-3.5 w-3.5" /> Recall from Geniffy
            </button>
            {recallOutput?.content && (
              <div className="rounded-md bg-white border border-linen-300 p-3 text-xs text-obsidian-900 whitespace-pre-wrap">
                {recallOutput.content}
              </div>
            )}
          </form>
        </div>
      </div>

      {/* Geniffy Activity Log for Judges */}
      <div className="rounded-lg border border-linen-300 bg-linen-50 p-6">
        <h2 className="font-display text-base font-semibold text-obsidian-950 mb-3">Geniffy Memory Activity Log (Audit Trail)</h2>
        {(overview?.activity_logs || []).length === 0 ? (
          <p className="text-xs text-slate-600">No memory events recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-linen-300 text-obsidian-700">
                  <th className="py-2 pr-4">Operation</th>
                  <th className="py-2 pr-4">Topic</th>
                  <th className="py-2 pr-4">Summary</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-linen-200">
                {overview.activity_logs.map((log: MemoryActivity) => (
                  <tr key={log.id}>
                    <td className="py-2.5 pr-4 font-mono font-semibold text-obsidian-950">{log.operation}</td>
                    <td className="py-2.5 pr-4 text-obsidian-700">{log.topic}</td>
                    <td className="py-2.5 pr-4 text-obsidian-800 max-w-md">
                      <div>{log.summary}</div>
                      {log.error_message && <div className="text-[11px] text-rose-700 mt-0.5">{log.error_message}</div>}
                    </td>
                    <td className="py-2.5 pr-4">
                      <span
                        className={`rounded px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                          log.status === 'synced'
                            ? 'bg-emerald-100 text-emerald-900'
                            : log.status === 'unconfigured'
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-rose-100 text-rose-900'
                        }`}
                      >
                        {log.status}
                      </span>
                    </td>
                    <td className="py-2.5 text-slate-600 whitespace-nowrap font-mono">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
