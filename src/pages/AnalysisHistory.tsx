import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { api, errMsg } from '../services/api';
import { ErrorBox, Loading, Modal, useAsync } from '../components/common';
import { downloadCsv } from '../utils';

export default function AnalysisHistory() {
  const { data, loading, error, reload } = useAsync(() => api.list(), []);
  const [q, setQ] = useState(''); const [del, setDel] = useState<string | null>(null);
  if (loading) return <Loading />;
  if (error || !data) return <ErrorBox msg={error ?? 'Failed'} retry={reload} />;
  const rows = data.filter(a => (a.title + a.department + a.company + a.id).toLowerCase().includes(q.toLowerCase()));
  const confirm = async () => { try { await api.remove(del!); toast.success('Deleted'); setDel(null); reload(); } catch (e) { toast.error(errMsg(e)); } };
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2"><h1 className="text-2xl font-semibold">Analysis History</h1>
        <div className="flex gap-2"><input className="input" placeholder="Search…" value={q} onChange={e => setQ(e.target.value)} />
          <button className="btn-ghost" onClick={() => downloadCsv('analyses.csv', [['ID', 'Title', 'Department', 'Status', 'Resumes', 'Avg score', 'Created'], ...rows.map(a => [a.id, a.title, a.department, a.status, a.resumeCount, a.avgScore, a.createdAt])])}>Export CSV</button></div></div>
      <div className="card overflow-x-auto">{rows.length === 0 ? <p className="py-8 text-center text-sm text-slate-500">No analyses found.</p> : (
        <table className="w-full text-left text-sm"><thead className="text-xs uppercase text-slate-500"><tr><th className="py-2">Requisition</th><th>Dept</th><th>Status</th><th>Resumes</th><th>Avg</th><th>Created</th><th /></tr></thead>
          <tbody>{rows.map(a => <tr key={a.id} className="border-t border-slate-100 dark:border-slate-700"><td className="py-2 font-medium">{a.title}<div className="text-xs text-slate-500">{a.id}</div></td><td>{a.department || '—'}</td><td className="capitalize">{a.status}</td><td>{a.resumeCount}</td><td>{a.avgScore}%</td><td>{new Date(a.createdAt).toLocaleDateString()}</td>
            <td className="whitespace-nowrap text-right"><Link className="mr-3 text-indigo-600" to={a.status === 'completed' ? `/analyses/${a.id}/rankings` : `/analyses/${a.id}/upload`}>{a.status === 'completed' ? 'Results' : 'Continue'}</Link><button className="text-rose-600" onClick={() => setDel(a.id)}>Delete</button></td></tr>)}</tbody></table>)}</div>
      <Modal open={!!del} title="Delete analysis?" onClose={() => setDel(null)}><p className="mb-4 text-sm text-slate-500">This permanently removes the analysis and all its candidates.</p><div className="flex justify-end gap-2"><button className="btn-ghost" onClick={() => setDel(null)}>Cancel</button><button className="btn !bg-rose-600" onClick={confirm}>Delete</button></div></Modal>
    </div>
  );
}
