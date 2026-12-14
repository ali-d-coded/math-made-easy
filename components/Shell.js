'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MODULES } from '@/lib/engine';
import { LANGUAGES, moduleName, useLang } from './lang';
import { authEnabled, useAuth } from './auth';
import TabBar from './TabBar';

export default function Shell({ children }) {
  const { lang, setLang, t } = useLang();
  const { user, failed, signIn, signOut } = useAuth();
  const path = usePathname().replace(/\/$/, '') || '/';

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:grid-rows-[auto_1fr]">
      <header className="short:static sticky top-0 z-30 col-span-full flex h-14 items-center justify-between gap-2 border-b border-slate-800 bg-slate-950/95 px-3 backdrop-blur sm:px-4">
        <Link href="/" className="min-w-0 truncate font-display text-base font-extrabold tracking-tight text-white sm:text-2xl">Math Made Easy</Link>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        {failed && <span role="alert" className="text-xs text-rose-200">{t('auth.failed')}</span>}
        {authEnabled && user !== undefined && (
          <button type="button" className="btn min-w-11 whitespace-nowrap px-3 py-1.5" onClick={user ? signOut : signIn} title={user?.email ?? t('auth.signIn')} aria-label={t(user ? 'auth.signOut' : 'auth.signIn')}>
            {/* Phones get an icon, so the app name is never cut off. */}
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 sm:hidden" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d={user ? 'M10 4H5v16h5M15 8l4 4-4 4M19 12H9' : 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0'} />
            </svg>
            <span className="hidden sm:inline">{t(user ? 'auth.signOut' : 'auth.signIn')}</span>
          </button>
        )}
        <select aria-label="Language" value={lang} onChange={(e) => setLang(e.target.value)} className="field max-w-28 px-2 py-1.5 text-sm sm:max-w-none">
          {Object.entries(LANGUAGES).map(([code, name]) => (
            <option key={code} value={code}>{name}</option>
          ))}
        </select>
        </div>
      </header>

      <nav
        aria-label="Math topics"
        className="sticky top-14 hidden h-[calc(100vh-3.5rem)] flex-col gap-1 overflow-y-auto border-e border-slate-800 p-3 lg:flex"
      >
        {[...MODULES, { id: 'leaderboard', icon: '🏆' }].map(({ id, icon }) => {
          const active = path === `/${id}`;
          return (
            <Link
              key={id}
              href={`/${id}`}
              aria-current={active ? 'page' : undefined}
              className={`flex shrink-0 items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold ${
                active ? 'bg-amber-400 text-slate-950' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <span aria-hidden="true" className="w-6 text-center font-mono">{icon}</span>
              {id === 'leaderboard' ? t('board.title') : moduleName(id)}
            </Link>
          );
        })}
      </nav>

      <main className="min-w-0 p-3 pb-[calc(5rem+env(safe-area-inset-bottom))] sm:p-5 sm:pb-24 lg:p-6">
        <div className="mx-auto max-w-[1240px] space-y-4">{children}</div>
      </main>
      <TabBar path={path} />
    </div>
  );
}
