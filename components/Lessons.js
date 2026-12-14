'use client';
import { useLang } from './lang';

export default function Lessons({ mod, lesson }) {
  const { get, t } = useLang();
  const story = get(`eli5.${lesson}`);
  const tricks = [...(get(`extra.${mod}`) ?? []), ...(get('extra.all') ?? [])];

  return (
    <section className="grid gap-4 lg:grid-cols-2 lg:items-start">
      {story && (
        <article className="panel space-y-3 p-5">
          <h2 className="font-display text-xl font-bold text-amber-300">{t('ui.eli5Heading')}</h2>
          <h3 className="font-bold text-white" dir="auto">{story.title}</h3>
          <p className="text-sm leading-relaxed text-slate-200" dir="auto">{story.story}</p>
          <div className="rounded-lg bg-slate-950 p-3">
            <p className="mb-1 text-xs font-bold text-emerald-400">{t('ui.exampleLbl')}</p>
            <p className="font-mono text-sm leading-relaxed" dir="auto">{story.example}</p>
          </div>
        </article>
      )}
      <article className="panel p-5">
        <h2 className="font-display text-xl font-bold text-white">{t('ui.moreHeading')}</h2>
        <p className="mb-3 text-sm text-slate-400">{t('ui.moreSub')}</p>
        <div className="divide-y divide-slate-800">
          {tricks.map((trick) => (
            <details key={trick.t} className="py-2.5">
              <summary className="cursor-pointer text-sm font-semibold text-slate-100" dir="auto">{trick.t}</summary>
              <p className="mt-2 text-sm leading-relaxed text-slate-300" dir="auto">{trick.s}</p>
              <p className="mt-1.5 font-mono text-xs leading-relaxed text-emerald-300" dir="auto">{trick.e}</p>
            </details>
          ))}
        </div>
      </article>
    </section>
  );
}
