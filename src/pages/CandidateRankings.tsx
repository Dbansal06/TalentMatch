import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { api, errMsg } from '../services/api';
import { AuditNotice, ErrorBox, Loading, ScoreBadge, useAsync } from '../components/common';
import { downloadCsv } from '../utils';
import type { CandidateStatus } from '../types';

export default function CandidateRankings() {
  const { id = '' } = useParams();
  const nav = useNavigate();
  const { data: a, setData, loading, error, reload } = useAsync(() => api.get(id), [id]);
  const [q, setQ] = useState(''); const [status, setStatus] = useState('all'); const [minScore, setMin] = useState(0);
  const [sort, setSort] = useState<'score' | 'exp'>('score'); const [sel, setSel] = useState<string[]>([]);

  const rows = useMemo(() => (a?.candidates ?? []).filter(c => c.score >= minScore && (status === 'all' || c.status === status) && (c.name + c.skills.join(' ')).toLowerCase().includes(q.toLowerCase()))
    .sort((x, y) => sort === 'score' ? y.score - x.score : y.yearsExperience - x.yearsExperience), [a, q, status, minScore, sort]);
  if (loading) return <Loading />;
  if (error || !a) return <ErrorBox msg={error ?? 'Not found'} retry={reload} />;
  const all = a.candidates ?? [];

  const setSt = async (cid: string, s: CandidateStatus) => {
    try { await api.patchCandidate(cid, { status: s }); setData({ ...a, candidates: all.map(c => c.id === cid ? { ...c, status: s } : c) }); } catch (e) { toast.error(errMsg(e)); }
  };
  const toggle = (cid: string) => setSel(s => s.includes(cid) ? s.filter(x => x !== cid) : s.length >= 4 ? (toast.warning('Compare up to 4'), s) : [...s, cid]);
  const avg = all.length ? (all.reduce((t, c) => t + c.score, 0) / all.length).toFixed(1) : '0';
  const metrics: [string, string | number][] = [['Candidates', all.length], ['Top score', all[0]?.score ?? 0], ['Average', avg], ['Strong (≥70)', all.filter(c => c.score >= 70).length], ['Shortlisted', all.filter(c => c.status === 'shortlisted').length]];

  if (a.status !== 'completed') return <div className="card text-center"><p className="mb-3">This analysis hasn't been run yet.</p><Link className="btn" to={`/analyses/${id}/review`}>Go to Review & Run</Link></div>;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2"><div><h1 className="text-2xl font-semibold">{a.title}</h1><p className="text-sm text-slate-500">{a.id} · Candidate rankings</p></div>
        <div className="flex gap-2"><button className="btn-ghost" onClick={() => downloadCsv(`${a.id}-rankings.csv`, [['Rank', 'Name', 'Email', 'Score', 'Experience', 'Education', 'Status'], ...all.map(c => [c.rank ?? '', c.name, c.email, c.score, c.yearsExperience, c.education, c.status])])}>Export CSV</button>
          <button className="btn" disabled={sel.length < 2} onClick={() => nav(`/analyses/${id}/compare?ids=${sel.join(',')}`)}>Compare ({sel.length})</button></div></div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">{metrics.map(([k, v]) => <div key={k} className="card !p-3"><p className="label">{k}</p><p className="text-xl font-bold">{v}</p></div>)}</div>
      <div className="card flex flex-wrap items-end gap-3">
        <div><label className="label">Search</label><input className="input" value={q} onChange={e => setQ(e.target.value)} placeholder="Name or skill" /></div>
        <div><label className="label">Status</label><select className="input" value={status} onChange={e => setStatus(e.target.value)}><option value="all">All</option><option value="pending">Pending</option><option value="shortlisted">Shortlisted</option><option value="rejected">Rejected</option></select></div>
        <div><label className="label">Min score: {minScore}</label><input type="range" min={0} max={100} value={minScore} onChange={e => setMin(+e.target.value)} /></div>
        <div><label className="label">Sort</label><select className="input" value={sort} onChange={e => setSort(e.target.value as 'score' | 'exp')}><option value="score">Score</option><option value="exp">Experience</option></select></div>
      </div>
      <div className="card overflow-x-auto">
        {rows.length === 0 ? <p className="py-8 text-center text-sm text-slate-500">No candidates match these filters. Try lowering the minimum score.</p> : (
          <table className="w-full text-left text-sm"><thead className="text-xs uppercase text-slate-500"><tr><th /><th>#</th><th>Candidate</th><th>Score</th><th>Exp</th><th>Matched / Missing</th><th>Status</th><th /></tr></thead>
            <tbody>{rows.map(c => (
              <tr key={c.id} className="border-t border-slate-100 align-top dark:border-slate-700">
                <td className="py-2"><input type="checkbox" checked={sel.includes(c.id)} onChange={() => toggle(c.id)} /></td><td>{c.rank}</td>
                <td><Link className="font-medium text-indigo-600" to={`/candidates/${c.id}`}>{c.name}</Link><div className="text-xs text-slate-500">{c.email}</div></td>
                <td><ScoreBadge score={c.score} /></td><td>{c.yearsExperience}y</td>
                <td className="text-xs"><span className="text-emerald-600">{c.matchedSkills.length}</span> / <span className="text-rose-600">{c.missingSkills.length}</span></td>
                <td className="capitalize">{c.status}</td>
                <td className="whitespace-nowrap text-right"><button className="mr-1 text-emerald-600" onClick={() => setSt(c.id, 'shortlisted')}>Shortlist</button><button className="text-rose-600" onClick={() => setSt(c.id, 'rejected')}>Reject</button></td></tr>))}</tbody></table>)}
      </div>
      <AuditNotice />
    </div>
  );
}
