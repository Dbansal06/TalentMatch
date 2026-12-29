import { useEffect, useState, type ReactNode } from 'react';
import { tier, cn } from '../utils';

export const ScoreBadge = ({ score }: { score: number }) => {
  const t = tier(score);
  return <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold', t.cls)}>{score.toFixed(1)}% · {t.label}</span>;
};

export const AuditNotice = () => (
  <div className="rounded-lg border border-indigo-200 bg-indigo-50 p-3 text-xs text-indigo-900 dark:border-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-200">
    <b>EEOC / Title VII notice:</b> Rankings are computed only from skills, experience, education and text similarity.
    Protected characteristics are not used. Scores are decision support — final hiring decisions must be made by a human reviewer.
  </div>
);

export function Stepper({ step }: { step: 1 | 2 | 3 }) {
  const steps = ['Job Description', 'Upload Resumes', 'Review & Run'];
  return (
    <ol className="mb-6 flex flex-wrap items-center gap-3 text-sm">
      {steps.map((s, i) => (
        <li key={s} className="flex items-center gap-2">
          <span className={cn('flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold', i + 1 <= step ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-500 dark:bg-slate-700')}>{i + 1}</span>
          <span className={i + 1 === step ? 'font-semibold' : 'text-slate-500'}>{s}</span>
          {i < 2 && <span className="mx-1 h-px w-8 bg-slate-300 dark:bg-slate-600" />}
        </li>
      ))}
    </ol>
  );
}

export function Modal({ open, title, children, onClose }: { open: boolean; title: string; children: ReactNode; onClose: () => void }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="card w-full max-w-md" onClick={e => e.stopPropagation()}>
        <h3 className="mb-3 text-lg font-semibold">{title}</h3>{children}
      </div>
    </div>
  );
}

export function useAsync<T>(fn: () => Promise<T>, deps: unknown[]) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let live = true; setLoading(true);
    fn().then(d => { if (live) { setData(d); setError(null); } })
      .catch(e => { if (live) setError(e?.message ?? 'Failed'); })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);
  return { data, setData, error, loading, reload: () => setTick(t => t + 1) };
}

export const Loading = () => <div className="p-10 text-center text-slate-500">Loading…</div>;
export const ErrorBox = ({ msg, retry }: { msg: string; retry?: () => void }) => (
  <div className="card border-rose-300 text-center">
    <p className="font-semibold text-rose-600">Couldn't reach the TalentMatch API</p>
    <p className="my-2 text-sm text-slate-500">{msg}. Make sure the backend is running on port 8000.</p>
    {retry && <button className="btn" onClick={retry}>Retry</button>}
  </div>
);
