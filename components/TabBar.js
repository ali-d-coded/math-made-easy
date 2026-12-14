'use client';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { MODULES } from '@/lib/engine';
import { moduleName, useLang } from './lang';

const TOPICS = MODULES.filter((m) => m.id !== 'practice');

const ICONS = {
  home: 'M3 11 12 4l9 7M6 10v10h12V10',
  learn: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  practice: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2',
  ranks: 'M5 20v-7h4v7M10 20V5h4v15M15 20v-10h4v10M3 20h18',
};

const Icon = ({ name }) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={ICONS[name]} />
  </svg>
);

const item = (active) => `flex min-h-14 min-w-0 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${active ? 'text-amber-300' : 'text-slate-400'}`;

// Phones and tablets: four thumb-sized destinations, with the topics in a sheet.
export default function TabBar({ path }) {
  const { t } = useLang();
  const sheet = useRef(null);
  const learning = TOPICS.some((m) => path === `/${m.id}`);

  useEffect(() => sheet.current.close(), [path]);

  const tab = (href, icon, label) => (
    <Link href={href} aria-current={path === href ? 'page' : undefined} className={item(path === href)}>
      <Icon name={icon} />
      <span className="max-w-full truncate px-1">{label}</span>
    </Link>
  );

  return (
    <>
      <nav aria-label="Main" className="tabbar fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-slate-800 bg-slate-950 pb-[env(safe-area-inset-bottom)] lg:hidden">
        {tab('/', 'home', t('nav.home'))}
        <button type="button" aria-haspopup="dialog" onClick={() => sheet.current.showModal()} className={item(learning)}>
          <Icon name="learn" />
          <span className="max-w-full truncate px-1">{t('nav.learn')}</span>
        </button>
        {tab('/practice', 'practice', t('nav.practice'))}
        {tab('/leaderboard', 'ranks', t('nav.ranks'))}
      </nav>

      {/* A click on the dialog itself is a click on the dimmed area around the sheet. */}
      <dialog ref={sheet} aria-label={t('nav.learn')} onClick={(e) => e.target === sheet.current && sheet.current.close()}
        className="m-0 mt-auto w-full max-w-none rounded-t-2xl border-t border-slate-700 bg-slate-900 p-0 text-slate-100 backdrop:bg-black/60">
        <div className="p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-xl font-bold">{t('nav.learn')}</h2>
            <button type="button" className="btn size-11 p-0 text-lg" onClick={() => sheet.current.close()} aria-label="Close">✕</button>
          </div>
          <ul className="grid grid-cols-2 gap-2">
            {TOPICS.map(({ id, icon }) => (
              <li key={id}>
                <Link href={`/${id}`} onClick={() => sheet.current.close()} aria-current={path === `/${id}` ? 'page' : undefined}
                  className={`flex min-h-14 items-center gap-3 rounded-xl border px-3 py-2 text-sm font-semibold ${path === `/${id}` ? 'border-amber-400 bg-amber-400 text-slate-950' : 'border-slate-800 bg-slate-950'}`}>
                  <span aria-hidden="true" className="w-7 shrink-0 text-center font-mono text-lg">{icon}</span>
                  <span className="min-w-0 break-words">{moduleName(id)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </dialog>
    </>
  );
}
