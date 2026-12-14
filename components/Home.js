'use client';
import Link from 'next/link';
import { useEffect, useMemo } from 'react';
import { MODULES } from '@/lib/engine';
import { buildPlan, lessonKey, defaultRequest } from '@/lib/studio';
import { moduleName, useLang } from './lang';
import usePlayer from './usePlayer';
import Stage from './Stage';

export default function Home() {
  const { lang, t, get } = useLang();
  const { plan } = useMemo(() => buildPlan('multiplication', { vals: ['43', '21'], mode: 'default' }), [lang]);
  const player = usePlayer(plan.steps.length);

  // Loop the demo, unless the visitor asked for reduced motion.
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return player.go(player.last);
    if (player.playing) return;
    const id = setTimeout(player.start, player.step ? 2500 : 0);
    return () => clearTimeout(id);
  }, [player.playing]);

  return (
    <>
      {/* Phones get the topics before the demo; wide screens show the demo beside the title. */}
      <div className="grid items-center gap-4 xl:grid-cols-2">
        <div className="space-y-3 sm:space-y-4">
          <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">{t('practice.title')}</h1>
          <p className="max-w-[55ch] text-sm text-slate-300 sm:text-lg">{t('appTagline')}</p>
          <div className="flex flex-wrap gap-2">
            <Link href="/practice" className="btn btn-primary w-full sm:w-auto">{moduleName('practice')}</Link>
            <Link href="/multiplication" className="btn hidden sm:inline-flex">{moduleName('multiplication')}</Link>
          </div>
        </div>
        <Link href="/multiplication?a=43&b=21" className="panel order-last block overflow-hidden xl:order-none" aria-label="43 × 21">
          <Stage plan={plan} step={player.step} label="43 × 21" />
        </Link>

      <ul className="grid grid-cols-2 gap-2 sm:gap-3 xl:col-span-2 xl:grid-cols-4">
        {MODULES.filter((m) => m.id !== 'practice').map(({ id, icon }) => (
          <li key={id}>
            <Link href={`/${id}`} className="panel flex h-full flex-col gap-1 p-3 hover:border-amber-400 sm:gap-2 sm:p-4">
              <span aria-hidden="true" className="font-mono text-2xl font-bold text-amber-300 sm:text-3xl">{icon}</span>
              <span className="break-words font-display text-base font-bold text-white sm:text-lg">{moduleName(id)}</span>
              <span className="text-xs text-slate-400 sm:text-sm" dir="auto">
                {get(`eli5.${lessonKey(id, defaultRequest(id).mode)}`)?.title ?? get(`extra.${id}`)?.[0]?.t}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      </div>
    </>
  );
}
