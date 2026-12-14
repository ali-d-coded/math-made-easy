'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { MODULES } from '@/lib/engine';
import { overall, seconds } from '@/lib/scores';
import { moduleName, useLang } from './lang';

const TOPICS = MODULES.filter((m) => m.id !== 'practice');

export default function Leaderboard() {
  const { lang, t } = useLang();
  const [boards, setBoards] = useState(null); // null while loading, false if it failed
  const [tab, setTab] = useState('all');

  useEffect(() => {
    fetch('/api/scores')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => setBoards(d.boards), () => setBoards(false));
  }, []);

  const rows = !boards ? [] : tab === 'all' ? overall(boards) : boards[tab] ?? [];

  return (
    <>
      <div>
        <h1 className="font-display text-3xl font-extrabold text-white">{t('board.title')}</h1>
        <p className="mt-1 text-sm text-slate-400">{t('board.shared')} {t('board.hintNote')}</p>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1 sm:flex-wrap">
        {['all', ...TOPICS.map((m) => m.id)].map((id) => (
          <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)} className="chip shrink-0 border border-slate-800">
            {id === 'all' ? t('board.all') : moduleName(id)}
          </button>
        ))}
      </div>

      {!boards ? (
        <p role="status" className="panel p-6 text-sm text-slate-300">{t(boards === null ? 'board.loading' : 'board.failed')}</p>
      ) : rows.length === 0 ? (
        <div className="panel space-y-4 p-6">
          <p className="text-sm text-slate-300">{t('board.empty')}</p>
          <Link href={tab === 'all' ? '/practice' : `/practice?topic=${tab}`} className="btn btn-primary">{moduleName('practice')}</Link>
        </div>
      ) : (
        <div className="panel overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-xs text-slate-400">
              <tr className="border-b border-slate-800 *:px-3 *:py-2.5 *:text-start *:font-semibold">
                <th>#</th>
                <th>{t('board.player')}</th>
                <th className="hidden sm:table-cell">{t('board.problem')}</th>
                <th>{t('board.time')}</th>
                <th className="hidden sm:table-cell">{t('board.date')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={`${r.topic}-${r.id ?? r.name}-${r.at}`} className="border-b border-slate-800/60 last:border-0 *:px-3 *:py-2.5">
                  <td className={`font-mono font-bold ${i < 3 ? 'text-amber-300' : 'text-slate-500'}`}>{i + 1}</td>
                  <td className="w-full max-w-0">
                    <span className="block truncate font-semibold text-white" dir="auto">{r.name}</span>
                    {/* Phones have no room for a problem column, so it sits under the name. */}
                    <span className="block text-xs text-slate-400">
                      <span dir="ltr" className="inline-block font-mono sm:hidden">{r.q}</span>
                      {tab === 'all' && <span className="block">{moduleName(r.topic)}</span>}
                    </span>
                  </td>
                  <td className="hidden whitespace-nowrap sm:table-cell">
                    <span dir="ltr" className="font-mono text-white">{r.q}</span>
                  </td>
                  <td dir="ltr" className="whitespace-nowrap font-mono text-lg font-extrabold text-emerald-400 rtl:text-right">{seconds(r.ms)}</td>
                  <td className="hidden text-slate-400 sm:table-cell">{new Date(r.at).toLocaleDateString(lang)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
