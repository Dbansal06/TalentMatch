import axios from 'axios';
import type { Analysis, Candidate, PlatformStats, Prefs, UploadResult } from '../types';

const http = axios.create({ baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api', timeout: 120000 });

export const errMsg = (e: unknown): string => {
  const x = e as { response?: { data?: { detail?: unknown } }; message?: string };
  const d = x.response?.data?.detail;
  return typeof d === 'string' ? d : x.message ?? 'Request failed';
};

export const api = {
  stats: () => http.get<PlatformStats>('/stats/platform').then(r => r.data),
  list: () => http.get<Analysis[]>('/analyses').then(r => r.data),
  get: (id: string) => http.get<Analysis>(`/analyses/${id}`).then(r => r.data),
  create: (b: Partial<Analysis> & { jdText: string; title: string }) => http.post<Analysis>('/analyses', b).then(r => r.data),
  remove: (id: string) => http.delete(`/analyses/${id}`),
  parseJd: (text: string) => http.post<{ requiredSkills: string[]; preferredSkills: string[]; minExperience: number; education: string }>('/jd/parse', { text }).then(r => r.data),
  extractJd: (file: File) => { const f = new FormData(); f.append('file', file); return http.post<{ text: string }>('/jd/extract-file', f).then(r => r.data.text); },
  upload: (id: string, files: File[]) => {
    const f = new FormData(); files.forEach(x => f.append('files', x));
    return http.post<{ uploadedFiles: UploadResult[] }>(`/analyses/${id}/resumes`, f).then(r => r.data.uploadedFiles);
  },
  run: (id: string) => http.post<Analysis>(`/analyses/${id}/run`).then(r => r.data),
  candidate: (id: string) => http.get<Candidate>(`/candidates/${id}`).then(r => r.data),
  patchCandidate: (id: string, b: { status?: string; notes?: string }) => http.patch<Candidate>(`/candidates/${id}/status`, b).then(r => r.data),
  prefs: () => http.get<Prefs>('/settings').then(r => r.data),
  savePrefs: (p: Prefs) => http.put<Prefs>('/settings', p).then(r => r.data),
};
