import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { api, errMsg } from '../services/api';
import { ErrorBox, Loading, useAsync } from '../components/common';
import type { Prefs } from '../types';

const TABS = ['Preferences', 'Supported formats', 'How it works'];
export default function Settings() {
  const { data, loading, error, reload } = useAsync(() => api.prefs(), []);
  const [p, setP] = useState<Prefs | null>(null); const [tab, setTab] = useState(0);
  useEffect(() => { if (data) setP(data); }, [data]);
  if (loading) return <Loading />;
  if (error || !p) return <ErrorBox msg={error ?? 'Failed'} retry={reload} />;
  const save = async () => { try { setP(await api.savePrefs(p)); toast.success('Preferences saved'); } catch (e) { toast.error(errMsg(e)); } };
  const tog = (k: 'blindScreening' | 'emailNotifications', l: string) => <label className="flex items-center justify-between py-2 text-sm">{l}<input type="checkbox" checked={p[k]} onChange={e => setP({ ...p, [k]: e.target.checked })} /></label>;
  return (
    <div className="space-y-4"><h1 className="text-2xl font-semibold">Settings & Help</h1>
      <div className="flex gap-2">{TABS.map((t, i) => <button key={t} onClick={() => setTab(i)} className={tab === i ? 'btn' : 'btn-ghost'}>{t}</button>)}</div>
      {tab === 0 && <div className="card space-y-3"><div><label className="label">Match threshold: {p.matchThreshold}%</label><input type="range" min={0} max={100} value={p.matchThreshold} onChange={e => setP({ ...p, matchThreshold: +e.target.value })} className="w-full" /></div>
        {tog('blindScreening', 'EEOC blind screening (do not use name/email in scoring)')}{tog('emailNotifications', 'Email notifications')}<button className="btn" onClick={save}>Save</button></div>}
      {tab === 1 && <div className="card text-sm"><ul className="list-disc space-y-1 pl-5"><li>PDF (text-based; scanned PDFs need OCR and are rejected)</li><li>DOCX</li><li>TXT</li><li>Max 10 MB per file; duplicates are skipped</li></ul></div>}
      {tab === 2 && <div className="card text-sm"><p className="mb-2">Final score = Skills × 0.40 + Semantic similarity × 0.30 + Experience × 0.20 + Education × 0.10 (weights configurable in <code>backend/.env</code>, must sum to 1.0).</p><ol className="list-decimal space-y-1 pl-5"><li>Create a job description — skills are extracted automatically.</li><li>Upload resumes — text, skills, experience and education are parsed.</li><li>Run matching — candidates are scored and ranked with evidence.</li><li>Review, shortlist, compare and export.</li></ol></div>}
    </div>
  );
}
