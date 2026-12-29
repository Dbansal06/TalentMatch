import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { api, errMsg } from '../services/api';
import { AuditNotice, ErrorBox, Loading, Stepper, useAsync } from '../components/common';

const STAGES = ['Extracting text', 'Scrubbing PII fields', 'Computing embeddings / TF-IDF vectors', 'Scoring skills, experience, education', 'Ranking candidates'];

export default function ReviewAnalysis() {
  const { id = '' } = useParams();
  const nav = useNavigate();
  const { data: a, loading, error, reload } = useAsync(() => api.get(id), [id]);
  const [stage, setStage] = useState(-1);
  if (loading) return <Loading />;
  if (error || !a) return <ErrorBox msg={error ?? 'Not found'} retry={reload} />;

  const run = async () => {
    setStage(0);
    const t = setInterval(() => setStage(s => Math.min(s + 1, STAGES.length - 1)), 600);
    try { await api.run(id); setStage(STAGES.length); toast.success('Analysis complete'); nav(`/analyses/${id}/rankings`); }
    catch (e) { toast.error(errMsg(e)); setStage(-1); } finally { clearInterval(t); }
  };
  const n = a.candidates?.length ?? 0;
  return (
    <div className="space-y-4">
      <Stepper step={3} /><h1 className="text-2xl font-semibold">Review & Run Analysis</h1>
      <div className="card grid gap-4 md:grid-cols-2">
        <div><p className="label">Requisition</p><p className="font-semibold">{a.title}</p><p className="text-sm text-slate-500">{a.department} {a.company && `· ${a.company}`}</p>
          <p className="mt-2 text-sm">Min experience: <b>{a.minExperience} yrs</b> · Education: <b>{a.education}</b></p></div>
        <div><p className="label">Resumes ready</p><p className="text-3xl font-bold">{n}</p>{n < 10 && <p className="text-xs text-amber-600">Fewer than 10 resumes — ranking works, but cohort comparison is less meaningful.</p>}</div>
        <div><p className="label">Required skills</p><p className="text-sm">{a.requiredSkills.join(', ') || '—'}</p></div>
        <div><p className="label">Preferred skills</p><p className="text-sm">{a.preferredSkills.join(', ') || '—'}</p></div>
      </div>
      <AuditNotice />
      {stage >= 0 && <div className="card space-y-2">{STAGES.map((s, i) => <p key={s} className={`text-sm ${i < stage ? 'text-emerald-600' : i === stage ? 'font-semibold text-indigo-600' : 'text-slate-400'}`}>{i < stage ? '✓' : i === stage ? '…' : '○'} {s}</p>)}
        <div className="h-2 rounded bg-slate-200"><div className="h-2 rounded bg-indigo-600 transition-all" style={{ width: `${Math.min(100, ((stage + 1) / STAGES.length) * 100)}%` }} /></div></div>}
      <div className="flex justify-between"><button className="btn-ghost" onClick={() => nav(`/analyses/${id}/upload`)}>← Back</button>
        <button className="btn" disabled={n === 0 || (stage >= 0 && stage < STAGES.length)} onClick={run}>▶ Run AI Matching</button></div>
    </div>
  );
}
