import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { api, errMsg } from '../services/api';
import { AuditNotice, ErrorBox, Loading, ScoreBadge, useAsync } from '../components/common';
import { tier } from '../utils';

export default function CandidateDetails() {
  const { id = '' } = useParams();
  const { data: c, setData, loading, error, reload } = useAsync(() => api.candidate(id), [id]);
  const [notes, setNotes] = useState<string | null>(null);
  if (loading) return <Loading />;
  if (error || !c) return <ErrorBox msg={error ?? 'Not found'} retry={reload} />;
  const R = 54, C = 2 * Math.PI * R, t = tier(c.score);
  const act = async (b: { status?: string; notes?: string }, ok: string) => { try { setData(await api.patchCandidate(id, b).then(x => ({ ...c, ...x }))); toast.success(ok); } catch (e) { toast.error(errMsg(e)); } };
  return (
    <div className="space-y-4">
      <Link className="text-sm text-indigo-600" to={`/analyses/${c.analysisId}/rankings`}>← Back to rankings</Link>
      <div className="card flex flex-wrap items-center gap-6">
        <svg width="130" height="130" viewBox="0 0 130 130"><circle cx="65" cy="65" r={R} fill="none" stroke="#e2e8f0" strokeWidth="10" />
          <circle cx="65" cy="65" r={R} fill="none" stroke={t.hex} strokeWidth="10" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - c.score / 100)} transform="rotate(-90 65 65)" />
          <text x="65" y="72" textAnchor="middle" className="fill-current text-2xl font-bold">{c.score.toFixed(0)}%</text></svg>
        <div className="flex-1"><h1 className="text-2xl font-semibold">{c.name}</h1><p className="text-sm text-slate-500">{c.email || 'No email found'} · Rank #{c.rank} · {c.fileName}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2"><ScoreBadge score={c.score} /><span className="text-sm">{c.yearsExperience} yrs · {c.education}</span><span className="text-sm capitalize text-slate-500">Status: {c.status}</span></div>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{c.summary}</p></div>
        <div className="flex gap-2"><button className="btn" onClick={() => act({ status: 'shortlisted' }, 'Shortlisted')}>Shortlist</button><button className="btn-ghost" onClick={() => act({ status: 'rejected' }, 'Rejected')}>Reject</button></div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="card space-y-3"><h2 className="font-semibold">Score breakdown</h2>
          {([['skills', 'Skill match', 40], ['semantic', 'Semantic similarity', 30], ['experience', 'Experience', 20], ['education', 'Education', 10]] as const).map(([k, l]) => (
            <div key={k}><div className="flex justify-between text-sm"><span>{l}</span><span>{c.breakdown[k]}%</span></div><div className="h-2 rounded bg-slate-200 dark:bg-slate-700"><div className="h-2 rounded bg-indigo-600" style={{ width: `${c.breakdown[k]}%` }} /></div></div>))}</div>
        <div className="card space-y-3"><h2 className="font-semibold">Skill matrix</h2>
          <div><p className="label">Matched</p><div className="flex flex-wrap gap-1.5">{c.matchedSkills.map(s => <span key={s} className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs text-emerald-700">✓ {s}</span>)}{!c.matchedSkills.length && <span className="text-sm text-slate-500">None</span>}</div></div>
          <div><p className="label">Missing required</p><div className="flex flex-wrap gap-1.5">{c.missingSkills.map(s => <span key={s} className="rounded-full bg-rose-100 px-2 py-0.5 text-xs text-rose-700">✗ {s}</span>)}{!c.missingSkills.length && <span className="text-sm text-slate-500">None — all required skills present</span>}</div></div>
          <div><p className="label">Other skills detected</p><p className="text-sm">{c.skills.filter(s => !c.matchedSkills.includes(s)).join(', ') || '—'}</p></div></div>
      </div>
      <div className="card"><h2 className="mb-2 font-semibold">Evidence from resume</h2>
        {c.citations.length === 0 ? <p className="text-sm text-slate-500">No matching sentences found.</p> : <ul className="space-y-2">{c.citations.map((x, i) => <li key={i} className="border-l-2 border-indigo-500 pl-3 text-sm"><span className="mr-2 rounded bg-indigo-100 px-1.5 text-xs font-semibold text-indigo-700">{x.skill}</span>“{x.text}”</li>)}</ul>}</div>
      <div className="card space-y-2"><h2 className="font-semibold">Recruiter notes</h2>
        <textarea className="input h-24" value={notes ?? c.notes} onChange={e => setNotes(e.target.value)} />
        <button className="btn" onClick={() => act({ notes: notes ?? c.notes }, 'Notes saved')}>Save notes</button></div>
      <AuditNotice />
    </div>
  );
}
