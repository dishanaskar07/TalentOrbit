import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileText,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import type { ResumeRecord } from '../types';

const TEMPLATES = [
  { id: 'executive_navy', name: 'Executive Navy', accent: 'border-blue-700 text-blue-800' },
  { id: 'modern_linear', name: 'Modern Linear Violet', accent: 'border-violet-600 text-violet-800' },
  { id: 'ats_classic', name: 'ATS Classic Minimal', accent: 'border-slate-800 text-slate-900' },
] as const;

export const ResumeBuilderPage: React.FC = () => {
  const { user, profile } = useAuth();
  const [resumes, setResumes] = useState<ResumeRecord[]>([]);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [enhancing, setEnhancing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [banner, setBanner] = useState('');
  const [aiSuggestions, setAiSuggestions] = useState<{
    provider?: string;
    suggested_skills?: string[];
    ats_tips?: string[];
  } | null>(null);
  const [uploadAnalysis, setUploadAnalysis] = useState<any>(null);

  const [form, setForm] = useState<any>({
    title: 'My AI Resume',
    template_id: 'executive_navy',
    full_name: user?.full_name || '',
    email: user?.email || '',
    phone: profile?.phone || '',
    location: profile?.location || '',
    career_objective: '',
    education: [{ degree: profile?.degree || '', institution: profile?.university || '', graduation_year: profile?.graduation_year || '' }],
    technical_skills: profile?.technical_skills || [],
    soft_skills: profile?.soft_skills || [],
    projects: [{ title: '', tech_stack: [], description: '' }],
    certifications: profile?.certifications || [],
    work_experience: [],
    internships: [],
    achievements: profile?.achievements || [],
    is_primary: true,
  });

  const [techInput, setTechInput] = useState('');

  const loadResumes = async () => {
    try {
      const res = await api.get('/api/resumes');
      const list: ResumeRecord[] = res.data.resumes || [];
      setResumes(list);
      if (list.length > 0 && !activeId) {
        const primary = list.find((r) => r.is_primary) || list[0];
        setActiveId(primary.id);
        setForm({ ...primary });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadResumes();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setBanner('');
    try {
      if (activeId) {
        const res = await api.put(`/api/resumes/${activeId}`, form);
        setBanner(`Resume updated (ATS Score: ${res.data.ats?.ats_score}%). Synced to Geniffy.`);
      } else {
        const res = await api.post('/api/resumes', form);
        setActiveId(res.data.resume.id);
        setBanner(`Resume created (ATS Score: ${res.data.ats?.ats_score}%). Synced to Geniffy.`);
      }
      await loadResumes();
    } catch (err: any) {
      setBanner(err?.response?.data?.detail || 'Failed to save resume.');
    } finally {
      setSaving(false);
    }
  };

  const handleEnhance = async () => {
    setEnhancing(true);
    setBanner('');
    try {
      const res = await api.post('/api/resumes/enhance', {
        resume_id: activeId,
        target_role: profile?.target_role || 'Software & AI Engineer',
        career_objective: form.career_objective,
        technical_skills: form.technical_skills,
        projects: form.projects,
        work_experience: form.work_experience,
        internships: form.internships,
      });
      const enh = res.data.enhanced;
      setForm((prev: any) => ({
        ...prev,
        career_objective: enh.career_objective || prev.career_objective,
        projects: enh.enhanced_projects?.length ? enh.enhanced_projects : prev.projects,
        work_experience: enh.enhanced_work_experience?.length ? enh.enhanced_work_experience : prev.work_experience,
        internships: enh.enhanced_internships?.length ? enh.enhanced_internships : prev.internships,
      }));
      setAiSuggestions({
        provider: enh.provider,
        suggested_skills: enh.suggested_skills,
        ats_tips: enh.ats_tips,
      });
      setBanner(`AI Resume Enhancement applied via ${enh.provider}${res.data.memory_context_used ? ' (grounded with Geniffy memory)' : ''}.`);
    } catch {
      setBanner('Could not enhance resume.');
    } finally {
      setEnhancing(false);
    }
  };

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setBanner('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await api.post('/api/resumes/upload-analyze', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setUploadAnalysis(res.data.analysis);
      setBanner(`Uploaded '${file.name}' — extracted ${res.data.analysis?.technical_skills?.length || 0} skills and saved to Geniffy.`);
      await loadResumes();
    } catch (err: any) {
      setBanner(err?.response?.data?.detail || 'PDF upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!activeId) {
      setBanner('Save your resume first to download PDF.');
      return;
    }
    const res = await api.get(`/api/resumes/${activeId}/pdf`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${(form.title || 'resume').replace(/\s+/g, '_')}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const addSkill = (s: string) => {
    const clean = s.trim();
    if (!clean) return;
    if (!(form.technical_skills || []).includes(clean)) {
      setForm({ ...form, technical_skills: [...(form.technical_skills || []), clean] });
    }
    setTechInput('');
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
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">AI Resume Builder &amp; Analyzer</h1>
          <p className="text-sm text-slate-500">
            Craft ATS-friendly resumes with live preview, AI rewriting, PDF upload parsing, and PDF export.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-navy-900 hover:bg-slate-50">
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4 text-violet-600" />}
            Upload PDF Resume
            <input type="file" accept=".pdf" onChange={handlePdfUpload} className="hidden" />
          </label>
          <button
            type="button"
            onClick={handleEnhance}
            disabled={enhancing}
            className="inline-flex items-center gap-2 rounded-xl border border-violet-200 bg-violet-50 px-4 py-2 text-xs font-semibold text-violet-800 hover:bg-violet-100"
          >
            {enhancing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
            AI Enhance Content
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-navy-900 hover:bg-slate-50"
          >
            <Download className="h-4 w-4 text-blue-600" /> Export PDF
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="gradient-btn inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            Save Resume
          </button>
        </div>
      </div>

      {banner && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> {banner}
        </div>
      )}

      {/* Saved Resumes Selector */}
      {resumes.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Saved Resumes:</span>
          {resumes.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => { setActiveId(r.id); setForm({ ...r }); }}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium border ${
                activeId === r.id
                  ? 'border-violet-600 bg-violet-50 text-violet-800'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {r.title} ({r.ats_score}% ATS)
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setActiveId(null);
              setForm({
                title: 'New AI Resume',
                template_id: 'executive_navy',
                full_name: user?.full_name || '',
                email: user?.email || '',
                phone: profile?.phone || '',
                location: profile?.location || '',
                career_objective: '',
                education: [{ degree: '', institution: '', graduation_year: '' }],
                technical_skills: profile?.technical_skills || [],
                soft_skills: profile?.soft_skills || [],
                projects: [{ title: '', tech_stack: [], description: '' }],
                certifications: [],
                work_experience: [],
                internships: [],
                achievements: [],
                is_primary: true,
              });
            }}
            className="rounded-lg border border-dashed border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-violet-400"
          >
            + New Resume
          </button>
        </div>
      )}

      {/* Upload Analysis Result */}
      {uploadAnalysis && (
        <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-5 space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-navy-900">Uploaded PDF Resume Analysis</h3>
            <span className="rounded-full bg-blue-600 px-2.5 py-0.5 text-xs font-bold text-white">
              ATS Score: {uploadAnalysis.ats_score}%
            </span>
          </div>
          <p className="text-xs text-slate-700">
            <strong>Detected Skills:</strong> {(uploadAnalysis.technical_skills || []).join(', ') || 'None detected'}
          </p>
          <p className="text-xs text-slate-700">
            <strong>Recommended Roles:</strong> {(uploadAnalysis.suggested_roles || []).join(', ')}
          </p>
          <ul className="list-disc pl-5 text-xs text-slate-600">
            {(uploadAnalysis.improvement_suggestions || []).map((tip: string) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </div>
      )}

      {/* AI Skill Suggestions */}
      {aiSuggestions && (
        <div className="rounded-2xl border border-violet-200 bg-violet-50/70 p-5 space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-navy-900">AI Skill Suggestions &amp; ATS Tips</h3>
            <span className="text-[11px] font-mono text-violet-700">engine: {aiSuggestions.provider}</span>
          </div>
          {aiSuggestions.suggested_skills && aiSuggestions.suggested_skills.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-700">Click to add suggested skills:</span>
              {aiSuggestions.suggested_skills.map((sk) => (
                <button
                  key={sk}
                  type="button"
                  onClick={() => addSkill(sk)}
                  className="rounded-full bg-white border border-violet-300 px-2.5 py-1 text-xs font-semibold text-violet-800 hover:bg-violet-100"
                >
                  + {sk}
                </button>
              ))}
            </div>
          )}
          <ul className="list-disc pl-5 text-xs text-slate-600">
            {(aiSuggestions.ats_tips || []).map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Split Editor + Live Preview */}
      <div className="grid gap-6 xl:grid-cols-12">
        {/* LEFT: EDITOR */}
        <div className="space-y-5 xl:col-span-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Resume Title</label>
                <input
                  type="text"
                  value={form.title || ''}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Template Style</label>
                <select
                  value={form.template_id}
                  onChange={(e) => setForm({ ...form, template_id: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                >
                  {TEMPLATES.map((t) => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name</label>
                <input
                  type="text"
                  value={form.full_name || ''}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Email</label>
                <input
                  type="email"
                  value={form.email || ''}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Phone</label>
                <input
                  type="text"
                  value={form.phone || ''}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Location</label>
                <input
                  type="text"
                  value={form.location || ''}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Career Objective / Summary</label>
              <textarea
                rows={3}
                value={form.career_objective || ''}
                onChange={(e) => setForm({ ...form, career_objective: e.target.value })}
                placeholder="Write a summary or click 'AI Enhance Content' to generate an ATS-friendly summary..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Technical Skills</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={techInput}
                  onChange={(e) => setTechInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill(techInput))}
                  placeholder="Add technical skill"
                  className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={() => addSkill(techInput)}
                  className="rounded-xl bg-navy-900 px-3 py-2 text-white text-xs font-semibold"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {(form.technical_skills || []).map((s: string, i: number) => (
                  <span key={s + i} className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-medium text-violet-800 border border-violet-200">
                    {s}
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, technical_skills: form.technical_skills.filter((_: any, idx: number) => idx !== i) })}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Education */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-600">Education</label>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, education: [...(form.education || []), { degree: '', institution: '', graduation_year: '' }] })}
                  className="text-xs font-semibold text-violet-700 hover:underline"
                >
                  + Add Education
                </button>
              </div>
              {(form.education || []).map((ed: any, idx: number) => (
                <div key={idx} className="grid gap-2 sm:grid-cols-3 mb-2">
                  <input
                    type="text"
                    placeholder="Degree"
                    value={ed.degree || ''}
                    onChange={(e) => {
                      const next = [...form.education];
                      next[idx] = { ...next[idx], degree: e.target.value };
                      setForm({ ...form, education: next });
                    }}
                    className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="College / University"
                    value={ed.institution || ''}
                    onChange={(e) => {
                      const next = [...form.education];
                      next[idx] = { ...next[idx], institution: e.target.value };
                      setForm({ ...form, education: next });
                    }}
                    className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Year"
                    value={ed.graduation_year || ''}
                    onChange={(e) => {
                      const next = [...form.education];
                      next[idx] = { ...next[idx], graduation_year: e.target.value };
                      setForm({ ...form, education: next });
                    }}
                    className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                  />
                </div>
              ))}
            </div>

            {/* Projects */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-600">Projects</label>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, projects: [...(form.projects || []), { title: '', tech_stack: [], description: '' }] })}
                  className="text-xs font-semibold text-violet-700 hover:underline"
                >
                  + Add Project
                </button>
              </div>
              {(form.projects || []).map((proj: any, idx: number) => (
                <div key={idx} className="rounded-xl bg-slate-50 p-3 border border-slate-200 mb-2 space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Project Title"
                      value={proj.title || ''}
                      onChange={(e) => {
                        const next = [...form.projects];
                        next[idx] = { ...next[idx], title: e.target.value };
                        setForm({ ...form, projects: next });
                      }}
                      className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, projects: form.projects.filter((_: any, i: number) => i !== idx) })}
                      className="text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Description (AI Enhance will polish this into strong action-oriented bullets)"
                    value={proj.description || ''}
                    onChange={(e) => {
                      const next = [...form.projects];
                      next[idx] = { ...next[idx], description: e.target.value };
                      setForm({ ...form, projects: next });
                    }}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>
              ))}
            </div>

            {/* Internships & Work Experience */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-600">Internships &amp; Work Experience</label>
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      internships: [...(form.internships || []), { role: '', company: '', duration: '', description: '' }],
                    })
                  }
                  className="text-xs font-semibold text-violet-700 hover:underline"
                >
                  + Add Experience
                </button>
              </div>
              {(form.internships || []).map((item: any, idx: number) => (
                <div key={idx} className="rounded-xl bg-slate-50 p-3 border border-slate-200 mb-2 space-y-2">
                  <div className="grid gap-2 sm:grid-cols-3">
                    <input
                      type="text"
                      placeholder="Role"
                      value={item.role || ''}
                      onChange={(e) => {
                        const next = [...form.internships];
                        next[idx] = { ...next[idx], role: e.target.value };
                        setForm({ ...form, internships: next });
                      }}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Company"
                      value={item.company || ''}
                      onChange={(e) => {
                        const next = [...form.internships];
                        next[idx] = { ...next[idx], company: e.target.value };
                        setForm({ ...form, internships: next });
                      }}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Duration"
                      value={item.duration || ''}
                      onChange={(e) => {
                        const next = [...form.internships];
                        next[idx] = { ...next[idx], duration: e.target.value };
                        setForm({ ...form, internships: next });
                      }}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Key contributions & measurable impact..."
                    value={item.description || ''}
                    onChange={(e) => {
                      const next = [...form.internships];
                      next[idx] = { ...next[idx], description: e.target.value };
                      setForm({ ...form, internships: next });
                    }}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT: LIVE RESUME PREVIEW */}
        <div className="xl:col-span-6">
          <div className="sticky top-20 rounded-2xl border border-slate-200 bg-white p-8 shadow-card min-h-[700px]">
            <div className="flex items-center justify-between mb-4">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                <FileText className="h-3.5 w-3.5" /> Live Resume Preview ({form.template_id})
              </span>
              {form.ats_score ? (
                <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                  ATS Score: {form.ats_score}%
                </span>
              ) : null}
            </div>

            <div
              className={`border-t-4 pt-5 ${
                form.template_id === 'modern_linear'
                  ? 'border-violet-600'
                  : form.template_id === 'ats_classic'
                  ? 'border-slate-900'
                  : 'border-blue-700'
              }`}
            >
              <h2 className="text-2xl font-bold text-navy-900">{form.full_name || 'Your Full Name'}</h2>
              <div className="mt-1 text-xs text-slate-500">
                {[form.email, form.phone, form.location].filter(Boolean).join('  •  ') || 'email@example.com  •  Location'}
              </div>

              {form.career_objective && (
                <div className="mt-5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-violet-700 border-b border-slate-200 pb-1">
                    Professional Summary
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-700">{form.career_objective}</p>
                </div>
              )}

              {(form.technical_skills?.length > 0 || form.soft_skills?.length > 0) && (
                <div className="mt-5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-violet-700 border-b border-slate-200 pb-1">
                    Skills
                  </h3>
                  {form.technical_skills?.length > 0 && (
                    <p className="mt-2 text-xs text-slate-700">
                      <strong>Technical:</strong> {form.technical_skills.join(', ')}
                    </p>
                  )}
                  {form.soft_skills?.length > 0 && (
                    <p className="mt-1 text-xs text-slate-700">
                      <strong>Soft Skills:</strong> {form.soft_skills.join(', ')}
                    </p>
                  )}
                </div>
              )}

              {[...(form.work_experience || []), ...(form.internships || [])].length > 0 && (
                <div className="mt-5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-violet-700 border-b border-slate-200 pb-1">
                    Experience &amp; Internships
                  </h3>
                  <div className="mt-2 space-y-2.5">
                    {[...(form.work_experience || []), ...(form.internships || [])].map((item: any, idx: number) => (
                      <div key={idx}>
                        <div className="flex justify-between text-xs font-semibold text-navy-900">
                          <span>{item.role || 'Role'} {item.company ? `— ${item.company}` : ''}</span>
                          <span className="text-slate-500 font-normal">{item.duration}</span>
                        </div>
                        {item.description && <p className="mt-0.5 text-xs text-slate-600">• {item.description}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {form.projects?.some((p: any) => p.title || p.description) && (
                <div className="mt-5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-violet-700 border-b border-slate-200 pb-1">
                    Projects
                  </h3>
                  <div className="mt-2 space-y-2.5">
                    {form.projects.map((p: any, idx: number) =>
                      p.title || p.description ? (
                        <div key={idx}>
                          <div className="text-xs font-semibold text-navy-900">{p.title}</div>
                          <p className="mt-0.5 text-xs text-slate-600">• {p.description}</p>
                        </div>
                      ) : null
                    )}
                  </div>
                </div>
              )}

              {form.education?.some((e: any) => e.degree || e.institution) && (
                <div className="mt-5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-violet-700 border-b border-slate-200 pb-1">
                    Education
                  </h3>
                  <div className="mt-2 space-y-1">
                    {form.education.map((ed: any, idx: number) =>
                      ed.degree || ed.institution ? (
                        <div key={idx} className="text-xs text-slate-700">
                          <strong>{ed.degree}</strong> {ed.institution ? `— ${ed.institution}` : ''} {ed.graduation_year ? `(${ed.graduation_year})` : ''}
                        </div>
                      ) : null
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
