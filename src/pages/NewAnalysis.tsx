import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { api, errMsg } from '../services/api';
import { Stepper } from '../components/common';

export default function NewAnalysis() {
  const nav = useNavigate();
  const [f, setF] = useState({ title: '', department: '', company: '', jdText: '' });
  const [req, setReq] = useState<string[]>([]);
  const [pref, setPref] = useState<string[]>([]);
  const [minExp, setMinExp] = useState(0);
  const [edu, setEdu] = useState('any');
  const [parsed, setParsed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [newSkill, setNewSkill] = useState('');

  const extract = async () => {
    if (f.jdText.trim().length < 20) return toast.error('Paste a longer job description first');
    try { const p = await api.parseJd(f.jdText); setReq(p.requiredSkills); setPref(p.preferredSkills); setMinExp(p.minExperience); setEdu(p.education); setParsed(true); toast.success(`Extracted ${p.requiredSkills.length + p.preferredSkills.length} skills`); }
    catch (e) { toast.error(errMsg(e)); }
  };
  const onFile = async (file?: File) => {
    if (!file) return;
    try { setF(v => ({ ...v, jdText: '' })); const t = await api.extractJd(file); setF(v => ({ ...v, jdText: t })); toast.success('Text extracted'); } catch (e) { toast.error(errMsg(e)); }
  };
  const submit = async () => {
    if (!f.title.trim()) return toast.error('Job title is required');
    if (f.jdText.trim().length < 20) return toast.error('Job description is too short');
    setBusy(true);
    try {
      const body = parsed ? { ...f, requiredSkills: req, preferredSkills: pref, minExperience: minExp, education: edu } : f;
      const a = await api.create(body); nav(`/analyses/${a.id}/upload`);
    } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };
  const chip = (s: string, list: string[], set: (v: string[]) => void, cls: string) => (
    <span key={s} className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${cls}`}>{s}<button onClick={() => set(list.filter(x => x !== s))}>×</button></span>);

  return (
    <div className="space-y-4">
      <Stepper step={1} /><h1 className="text-2xl font-semibold">New Analysis — Job Description</h1>
      <div className="card grid gap-4 md:grid-cols-3">
        {(['title', 'department', 'company'] as const).map(k => <div key={k}><label className="label">{k === 'title' ? 'Job title *' : k}</label><input className="input" value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} /></div>)}
      </div>
      <div className="card space-y-3">
        <div className="flex items-center justify-between"><label className="label !mb-0">Job description</label>
          <label className="btn-ghost cursor-pointer">Upload PDF/DOCX/TXT<input type="file" hidden accept=".pdf,.docx,.txt" onChange={e => onFile(e.target.files?.[0])} /></label></div>
        <textarea className="input h-48" placeholder="Paste the full job description…" value={f.jdText} onChange={e => { setF({ ...f, jdText: e.target.value }); setParsed(false); }} />
        <button className="btn-ghost" onClick={extract}>✨ Extract skills</button>
      </div>
      {parsed && (
        <div className="card space-y-3">
          <div><p className="label">Required skills</p><div className="flex flex-wrap gap-2">{req.map(s => chip(s, req, setReq, 'bg-indigo-100 text-indigo-700'))}</div></div>
          <div><p className="label">Preferred skills</p><div className="flex flex-wrap gap-2">{pref.map(s => chip(s, pref, setPref, 'bg-slate-200 text-slate-700'))}</div></div>
          <div className="flex gap-2"><input className="input max-w-xs" placeholder="Add required skill" value={newSkill} onChange={e => setNewSkill(e.target.value)} />
            <button className="btn-ghost" onClick={() => { const s = newSkill.trim(); if (s && !req.includes(s)) setReq([...req, s]); setNewSkill(''); }}>Add</button></div>
          <p className="text-xs text-slate-500">Min experience: {minExp} yrs · Education: {edu}. Note: custom skills outside the built-in taxonomy are matched only if the resume parser recognizes them.</p>
        </div>)}
      <div className="flex justify-end"><button className="btn" disabled={busy} onClick={submit}>{busy ? 'Saving…' : 'Continue to Upload →'}</button></div>
    </div>
  );
}
