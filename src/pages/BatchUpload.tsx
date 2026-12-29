import { useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { api, errMsg } from '../services/api';
import { Stepper } from '../components/common';

type Row = { file: File; state: 'queued' | 'uploading' | 'parsed' | 'error'; msg?: string };
const OK = /\.(pdf|docx|txt)$/i;

export default function BatchUpload() {
  const { id = '' } = useParams();
  const nav = useNavigate();
  const [rows, setRows] = useState<Row[]>([]);
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const add = (list: FileList | File[]) => {
    const next = [...rows];
    for (const file of Array.from(list)) {
      if (!OK.test(file.name)) { toast.error(`${file.name}: only PDF, DOCX or TXT allowed`); continue; }
      if (file.size > 10 * 1024 * 1024) { toast.error(`${file.name}: exceeds 10 MB`); continue; }
      if (next.some(r => r.file.name === file.name)) { toast.warning(`${file.name}: duplicate skipped`); continue; }
      next.push({ file, state: 'queued' });
    }
    setRows(next);
  };
  const upload = async () => {
    const pending = rows.filter(r => r.state === 'queued' || r.state === 'error');
    if (!pending.length) return;
    setBusy(true);
    setRows(rs => rs.map(r => pending.includes(r) ? { ...r, state: 'uploading' } : r));
    try {
      const res = await api.upload(id, pending.map(p => p.file));
      setRows(rs => rs.map(r => { const x = res.find(y => y.fileName === r.file.name); return x && pending.some(p => p.file === r.file) ? { ...r, state: x.status, msg: x.error ?? x.name } : r; }));
      toast.success(`${res.filter(x => x.status === 'parsed').length} of ${res.length} resumes parsed`);
    } catch (e) {
      toast.error(errMsg(e)); setRows(rs => rs.map(r => r.state === 'uploading' ? { ...r, state: 'error', msg: 'Upload failed' } : r));
    } finally { setBusy(false); }
  };
  const parsed = rows.filter(r => r.state === 'parsed').length;
  const color = { queued: 'bg-slate-200 text-slate-700', uploading: 'bg-amber-100 text-amber-700', parsed: 'bg-emerald-100 text-emerald-700', error: 'bg-rose-100 text-rose-700' };

  return (
    <div className="space-y-4">
      <Stepper step={2} /><h1 className="text-2xl font-semibold">Batch Resume Upload</h1>
      <div onDragOver={e => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={e => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }}
        onClick={() => input.current?.click()} className={`card cursor-pointer border-2 border-dashed py-12 text-center ${over ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/30' : ''}`}>
        <p className="font-medium">Drag & drop resumes here, or click to browse</p><p className="text-sm text-slate-500">PDF, DOCX or TXT · max 10 MB each · 10+ recommended</p>
        <input ref={input} type="file" hidden multiple accept=".pdf,.docx,.txt" onChange={e => { if (e.target.files) add(e.target.files); e.target.value = ''; }} />
      </div>
      {rows.length > 0 && (
        <div className="card space-y-2">
          {rows.map(r => (
            <div key={r.file.name} className="flex items-center justify-between gap-3 text-sm">
              <span className="truncate">{r.file.name} <span className="text-xs text-slate-500">({Math.round(r.file.size / 1024)} KB)</span></span>
              <span className="flex items-center gap-2"><span className={`rounded-full px-2 py-0.5 text-xs ${color[r.state]}`} title={r.msg}>{r.state === 'error' ? `error: ${r.msg ?? ''}` : r.state}</span>
                {r.state !== 'uploading' && <button className="text-slate-400 hover:text-rose-600" onClick={() => setRows(rs => rs.filter(x => x !== r))}>✕</button>}</span>
            </div>))}
        </div>)}
      <div className="flex justify-between"><button className="btn-ghost" disabled={busy || !rows.some(r => r.state === 'queued' || r.state === 'error')} onClick={upload}>{busy ? 'Uploading…' : 'Upload & parse'}</button>
        <button className="btn" disabled={busy || parsed === 0} onClick={() => nav(`/analyses/${id}/review`)}>Continue to Review →</button></div>
    </div>
  );
}
