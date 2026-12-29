import { useState } from 'react';
import { Link } from 'react-router-dom';

const S = {
  empty: ['No candidates yet', 'Upload resumes and run an analysis to see ranked candidates here.', 'Start an analysis', '/analyses/new'],
  nomatch: ['No candidates match your filters', 'Try lowering the minimum score or clearing the skill filters.', 'Back to dashboard', '/'],
  error: ['Processing timed out', 'The scoring worker failed on one or more documents. Re-upload the affected files or run the analysis again.', 'View history', '/history'],
} as const;
export default function EmptyErrorStates() {
  const [k, setK] = useState<keyof typeof S>('empty'); const [t, d, cta, to] = S[k];
  return (
    <div className="space-y-4"><h1 className="text-2xl font-semibold">Empty & Error States</h1>
      <div className="flex gap-2">{(Object.keys(S) as (keyof typeof S)[]).map(x => <button key={x} onClick={() => setK(x)} className={k === x ? 'btn' : 'btn-ghost'}>{x}</button>)}</div>
      <div className="card py-16 text-center"><p className="text-4xl">{k === 'error' ? '⚠️' : '📭'}</p><h2 className="mt-2 text-lg font-semibold">{t}</h2><p className="mx-auto mb-4 max-w-md text-sm text-slate-500">{d}</p><Link to={to} className="btn">{cta}</Link></div></div>
  );
}
