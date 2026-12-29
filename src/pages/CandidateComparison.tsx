import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Legend, PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer } from 'recharts';
import { api } from '../services/api';
import { ErrorBox, Loading, ScoreBadge, useAsync } from '../components/common';
import { downloadCsv } from '../utils';

const COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444'];
export default function CandidateComparison() {
  const { id = '' } = useParams();
  const ids = (useSearchParams()[0].get('ids') ?? '').split(',').filter(Boolean);
  const { data: a, loading, error, reload } = useAsync(() => api.get(id), [id]);
  if (loading) return <Loading />;
  if (error || !a) return <ErrorBox msg={error ?? 'Not found'} retry={reload} />;
  const cs = (a.candidates ?? []).filter(c => ids.includes(c.id)).slice(0, 4);
  if (cs.length < 2) return <div className="card text-center"><p className="mb-3">Select 2–4 candidates on the rankings page to compare.</p><Link className="btn" to={`/analyses/${id}/rankings`}>Go to rankings</Link></div>;
  const dims = [['skills', 'Skills'], ['semantic', 'Semantic'], ['experience', 'Experience'], ['education', 'Education']] as const;
  const radar = dims.map(([k, l]) => ({ dim: l, ...Object.fromEntries(cs.map(c => [c.name, c.breakdown[k]])) }));
  const skills = [...a.requiredSkills, ...a.preferredSkills];
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between"><h1 className="text-2xl font-semibold">Candidate Comparison</h1>
        <button className="btn-ghost" onClick={() => downloadCsv('comparison.csv', [['Metric', ...cs.map(c => c.name)], ['Score', ...cs.map(c => c.score)], ['Experience (yrs)', ...cs.map(c => c.yearsExperience)], ['Education', ...cs.map(c => c.education)], ...skills.map(s => [s, ...cs.map(c => c.matchedSkills.includes(s) ? 'yes' : 'no')])])}>Export CSV</button></div>
      <div className="card"><div className="h-72"><ResponsiveContainer><RadarChart data={radar}><PolarGrid /><PolarAngleAxis dataKey="dim" />
        {cs.map((c, i) => <Radar key={c.id} name={c.name} dataKey={c.name} stroke={COLORS[i]} fill={COLORS[i]} fillOpacity={0.15} />)}<Legend /></RadarChart></ResponsiveContainer></div></div>
      <div className="card overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr><th className="py-2" />{cs.map(c => <th key={c.id}><Link className="text-indigo-600" to={`/candidates/${c.id}`}>{c.name}</Link></th>)}</tr></thead>
        <tbody>
          <tr className="border-t dark:border-slate-700"><td className="py-2 font-medium">Overall</td>{cs.map(c => <td key={c.id}><ScoreBadge score={c.score} /></td>)}</tr>
          <tr className="border-t dark:border-slate-700"><td className="py-2 font-medium">Experience</td>{cs.map(c => <td key={c.id}>{c.yearsExperience} yrs</td>)}</tr>
          <tr className="border-t dark:border-slate-700"><td className="py-2 font-medium">Education</td>{cs.map(c => <td key={c.id} className="capitalize">{c.education}</td>)}</tr>
          {skills.map(s => <tr key={s} className="border-t dark:border-slate-700"><td className="py-2">{s}{a.preferredSkills.includes(s) && <span className="ml-1 text-xs text-slate-500">(preferred)</span>}</td>{cs.map(c => <td key={c.id}>{c.matchedSkills.includes(s) ? <span className="text-emerald-600">✓</span> : <span className="text-rose-500">✗</span>}</td>)}</tr>)}
        </tbody></table></div>
    </div>
  );
}
