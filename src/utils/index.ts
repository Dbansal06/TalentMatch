import clsx, { type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
export const cn = (...i: ClassValue[]) => twMerge(clsx(i));
export const tier = (s: number) =>
  s >= 90 ? { label: 'Excellent', cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300', hex: '#10B981' }
  : s >= 70 ? { label: 'Strong', cls: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300', hex: '#4F46E5' }
  : s >= 50 ? { label: 'Moderate', cls: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300', hex: '#F59E0B' }
  : { label: 'Weak', cls: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300', hex: '#EF4444' };
export const downloadCsv = (name: string, rows: (string | number)[][]) => {
  const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  a.download = name; a.click();
};
