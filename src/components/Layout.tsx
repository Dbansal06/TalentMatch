import { NavLink, Outlet } from 'react-router-dom';
import { useState } from 'react';
import { Toaster } from 'sonner';
import { useTheme } from '../context/Theme';
import { cn } from '../utils';

const NAV = [['/', 'Dashboard'], ['/analyses/new', 'New Analysis'], ['/history', 'History'], ['/settings', 'Settings & Help'], ['/states', 'Empty & Error States']];

export default function Layout() {
  const { dark, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen lg:flex">
      <Toaster richColors position="top-right" theme={dark ? 'dark' : 'light'} />
      <aside className={cn('fixed inset-y-0 left-0 z-40 w-60 border-r border-slate-200 bg-white p-4 transition-transform dark:border-slate-700 dark:bg-slate-900 lg:static lg:translate-x-0', open ? 'translate-x-0' : '-translate-x-full')}>
        <div className="mb-6 flex items-center gap-2 text-lg font-bold text-indigo-600">◆ TalentMatch</div>
        <nav className="space-y-1" onClick={() => setOpen(false)}>
          {NAV.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => cn('block rounded-lg px-3 py-2 text-sm font-medium', isActive ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800')}>{label}</NavLink>
          ))}
        </nav>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-900">
          <button className="btn-ghost lg:hidden" onClick={() => setOpen(o => !o)}>☰</button>
          <span className="hidden text-sm text-slate-500 lg:block">AI-Based Resume Matching & Candidate Ranking</span>
          <button className="btn-ghost" onClick={toggle}>{dark ? '☀ Light' : '☾ Dark'}</button>
        </header>
        <main className="mx-auto max-w-6xl p-4 md:p-8"><Outlet /></main>
      </div>
    </div>
  );
}
