import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { ErrorBox, Loading, useAsync } from '../components/common';

export default function Dashboard() {
  const s = useAsync(() => api.stats(), []);
  const a = useAsync(() => api.list(), []);
  if (s.loading || a.loading) return <Loading />;
  if (s.error || a.error || !s.data || !a.data) return <ErrorBox msg={s.error ?? a.error ?? 'Unknown error'} retry={() => { s.reload(); a.reload(); }} />;
  const kpis: [string, string | number][] = [['Total Analyses', s.data.totalAnalyses], ['Resumes Processed', s.data.resumesProcessed], ['Avg Match Score', `${s.data.avgMatchScore}%`], ['Shortlisted', s.data.shortlisted]];
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between"><h1 className="text-2xl font-semibold">Dashboard</h1><Link to="/analyses/new" className="btn">+ New Analysis</Link></div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{kpis.map(([k, v]) => <div key={k} className="card"><p className="label">{k}</p><p className="text-2xl font-bold">{v}</p></div>)}</div>
      <div className="grid gap-4 md:grid-cols-3">
        {['Create a job description', 'Upload PDF/DOCX resumes', 'Run AI matching & review ranks'].map((t, i) => <div key={t} className="card"><span className="text-xs font-bold text-indigo-600">STEP {i + 1}</span><p className="mt-1 font-medium">{t}</p></div>)}
      </div>
      <div className="card overflow-x-auto">
        <h2 className="mb-3 font-semibold">Recent Analyses</h2>
        {a.data.length === 0 ? <p className="text-sm text-slate-500">No analyses yet. Start by creating one.</p> : (
          <table className="w-full text-left text-sm"><thead className="text-xs uppercase text-slate-500"><tr><th className="py-2">Title</th><th>Status</th><th>Resumes</th><th>Avg</th><th /></tr></thead>
            <tbody>{a.data.slice(0, 8).map(x => (
              <tr key={x.id} className="border-t border-slate-100 dark:border-slate-700"><td className="py-2 font-medium">{x.title}<div className="text-xs text-slate-500">{x.id}</div></td><td className="capitalize">{x.status}</td><td>{x.resumeCount}</td><td>{x.avgScore}%</td>
                <td className="text-right"><Link className="text-indigo-600" to={x.status === 'completed' ? `/analyses/${x.id}/rankings` : `/analyses/${x.id}/upload`}>{x.status === 'completed' ? 'View results' : 'Continue'}</Link></td></tr>))}</tbody></table>)}
      </div>
    </div>
  );
}
