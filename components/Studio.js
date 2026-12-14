'use client';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { MODULE_CONFIGS } from '@/lib/engine';
import { buildPlan, defaultRequest, lessonKey, randomValues } from '@/lib/studio';
import { moduleName, useLang } from './lang';
import usePlayer from './usePlayer';
import Stage from './Stage';
import Lessons from './Lessons';

const digits = (v) => v.replace(/[^0-9]/g, '').slice(0, 80);

export default function Studio({ mod }) {
  const { lang, t } = useLang();
  const cfg = MODULE_CONFIGS[mod];
  const [request, setRequest] = useState(() => defaultRequest(mod));
  const [draft, setDraft] = useState(request.vals);
  const [skipGhost, setSkipGhost] = useState(true);
  const [message, setMessage] = useState(null);
  const [zoom, setZoom] = useState(false); // phones: enlarge the drawing and pan across it

  // `request` only ever holds input that already built successfully.
  const { plan, mode } = useMemo(() => buildPlan(mod, request, skipGhost), [mod, request, skipGhost, lang]);
  const player = usePlayer(plan.steps.length);
  const { step, last, playing } = player;
  const current = plan.steps[step];
  const done = step === last;

  function run(vals, nextMode = request.mode) {
    setDraft(vals);
    const result = buildPlan(mod, { vals, mode: nextMode }, skipGhost);
    if (result.error) return setMessage(result.error);
    setMessage(result.note);
    setRequest({ vals, mode: result.mode });
    player.start();
    const q = new URLSearchParams({ a: vals[0], ...(vals[1] && { b: vals[1] }), ...(cfg.subModes && { m: result.mode }) });
    history.replaceState(null, '', `?${q}`);
  }

  // Shared links (?a=…&b=…&m=…) are read after mount because the page is pre-rendered.
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    if (!q.has('a')) return player.start();
    const m = cfg.subModes?.some((s) => s.id === q.get('m')) ? q.get('m') : request.mode;
    run(cfg.inputs.map((inp, i) => digits(q.get(i ? 'b' : 'a') ?? inp.defaultVal)), m);
  }, []);

  useEffect(() => {
    function onKey(e) {
      if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, select, textarea')) return;
      // Space already activates a focused button or link; arrows stay ours.
      if (e.code === 'Space' && e.target.closest?.('button, a, summary')) return;
      if (e.code === 'Space') player.toggle();
      else if (e.code === 'ArrowLeft') player.go(step - 1);
      else if (e.code === 'ArrowRight') player.go(step + 1);
      else return;
      e.preventDefault();
    }
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  });

  // Keep the current tick visible without scrolling the page itself.
  const track = useRef(null);
  useEffect(() => {
    const box = track.current;
    const el = box.children[step];
    if (el) box.scrollLeft = el.offsetLeft - box.offsetLeft - box.clientWidth / 2;
  }, [step]);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-3xl font-extrabold text-white">{moduleName(mod)}</h1>
        {cfg.subModes && (
          <div className="flex flex-wrap gap-1 rounded-lg bg-slate-900 p-1">
            {cfg.subModes.map((s) => (
              <button key={s.id} type="button" aria-pressed={mode === s.id} className="chip"
                onClick={() => run(cfg.presets.find((p) => p.mode === s.id)?.vals ?? request.vals, s.id)}>
                {t(`subModes.${s.id}`)}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-2.5">
        <form className="grid grid-cols-2 items-end gap-2 sm:flex sm:flex-wrap" onSubmit={(e) => { e.preventDefault(); run(draft); }}>
          {cfg.inputs.map((inp, i) => (
            <label key={inp.id} className={`grid min-w-0 gap-1 text-xs font-semibold text-slate-400 ${cfg.inputs.length === 1 ? 'col-span-2' : ''}`}>
              {t(`inputs.${inp.label}`)}
              <input dir="ltr" inputMode="numeric" value={draft[i]}
                onChange={(e) => setDraft(draft.map((v, j) => (j === i ? digits(e.target.value) : v)))}
                className="field w-full min-w-0 font-mono sm:w-36 text-base font-bold text-amber-200" />
            </label>
          ))}
          <button type="submit" className="btn btn-primary">{t('animate')}</button>
          <button type="button" className="btn" onClick={() => run(randomValues(mod, request.mode))}>{t('random')}</button>
          {mod === 'multiplication' && (
            <label className="col-span-2 flex min-h-11 cursor-pointer items-center gap-2 py-2 text-sm text-slate-300">
              <input type="checkbox" checked={skipGhost} onChange={(e) => setSkipGhost(e.target.checked)} className="size-4 accent-amber-400" />
              {t('skipGhost')}
            </label>
          )}
        </form>
        <div className="flex gap-1.5 overflow-x-auto pb-1" dir="ltr">
          {cfg.presets.map((p) => (
            <button key={p.label} type="button" className="chip shrink-0 border border-slate-800 font-mono" onClick={() => run(p.vals, p.mode ?? request.mode)}>
              {p.label}
            </button>
          ))}
        </div>
        {message && <p role="alert" className="rounded-lg border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-sm text-rose-100">{message}</p>}
      </div>

      <div className="flex flex-col gap-4">
      <p className="order-2 sm:order-none border-s-4 border-amber-400 ps-3 text-sm leading-relaxed text-slate-200">
        <strong className="text-amber-300">{t('speedTrick')}: </strong>
        {plan.bannerTip}
      </p>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] xl:items-start">
        <section className="panel overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-4 py-2.5 text-sm">
            <span className="font-bold text-sky-300">{t('stepOf', { c: step + 1, t: last + 1 })}</span>
            <span className="flex items-center gap-2">
              <span className="font-mono text-xs text-amber-300">{plan.direction}</span>
              <button type="button" aria-pressed={zoom} onClick={() => setZoom(!zoom)} className="chip border border-slate-700 lg:hidden">{t('nav.zoom')}</button>
            </span>
            <span className="w-full font-semibold text-white xl:hidden">{current.title}</span>
          </div>
          <div dir="ltr" className="overflow-x-auto">
            <div className={zoom ? 'w-[210%] lg:w-full' : ''}>
              <Stage plan={plan} step={step} speed={player.speed} label={current.title} />
            </div>
          </div>
          <div className="space-y-2 border-t border-slate-800 p-3 sm:p-4">
            <div ref={track} className="flex gap-1 overflow-x-auto" dir="ltr">
              {plan.steps.map((s, i) => (
                <button key={i} type="button" onClick={() => player.go(i)} className="min-w-6 flex-1 py-3"
                  aria-label={t('stepOf', { c: i + 1, t: last + 1 })} aria-current={i === step ? 'step' : undefined}>
                  <span className={`block h-1.5 rounded-full ${i < step ? 'bg-emerald-400' : i === step ? 'bg-amber-400' : 'bg-slate-700'}`} />
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex w-full gap-2 sm:w-auto" dir="ltr">
                <button type="button" className="btn" onClick={player.start} aria-label={t('replay')} title={t('replay')}>↺</button>
                <button type="button" className="btn" onClick={() => player.go(step - 1)} disabled={step === 0} aria-label="Previous step">‹</button>
                <button type="button" className="btn btn-primary min-w-28 flex-1 sm:flex-none" onClick={player.toggle}>
                  {playing ? t('pause') : done ? t('replay') : t('play')}
                </button>
                <button type="button" className="btn" onClick={() => player.go(step + 1)} disabled={done} aria-label="Next step">›</button>
              </div>
              <div className="flex gap-1" dir="ltr" role="group" aria-label={t('speed')}>
                {[0.75, 1, 1.5, 2].map((s) => (
                  <button key={s} type="button" aria-pressed={player.speed === s} onClick={() => player.setSpeed(s)} className="chip font-mono">{s}x</button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <aside className="panel space-y-4 p-4 sm:p-5">
          <div>
            <h2 className="font-display text-xl font-bold text-white">{current.title}</h2>
            <p className="mt-1 text-sm text-slate-400">{current.subtitle}</p>
          </div>
          {/* Engine-built markup: inputs are digits only, the rest is bundled translations. */}
          <ul className="max-h-56 space-y-1.5 overflow-y-auto">
            {current.items.map((it, i) => (
              <li key={i} className="flex items-center justify-between gap-3 rounded-lg bg-slate-950 px-3 py-2">
                <span className="flex items-center gap-2 text-xs text-slate-300">
                  <span className="size-2.5 shrink-0 rounded-full" style={{ background: it.color }} />
                  <span dangerouslySetInnerHTML={{ __html: it.label }} />
                </span>
                <span dir="ltr" className="font-mono text-sm font-bold text-white" dangerouslySetInnerHTML={{ __html: it.expr }} />
              </li>
            ))}
          </ul>
          <div>
            <h3 className="mb-1.5 text-xs font-bold text-slate-400">{t('mentalRule')}</h3>
            <div dir="ltr" className="flex flex-wrap items-center gap-1.5 font-mono text-sm leading-relaxed" dangerouslySetInnerHTML={{ __html: current.formulaHtml }} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            {[[current.outputLabel, current.outputValue, 'text-emerald-400'], [current.auxLabel, current.auxValue, 'text-amber-300']].map(([label, value, color], i) => (
              <div key={i} className="min-w-0 rounded-lg bg-slate-950 p-3">
                <p className="text-xs text-slate-400">{label}</p>
                <p dir="ltr" className={`truncate font-mono text-2xl font-extrabold ${color}`}>{value}</p>
              </div>
            ))}
          </div>
          <div aria-live="polite" className={`rounded-lg border p-4 ${done ? 'border-emerald-400 bg-emerald-500/15' : 'border-slate-800'}`}>
            <p className="flex justify-between gap-2 text-xs font-bold text-slate-400">
              {t('targetResult')}
              {done && <span className="text-emerald-300">{t('solved')}</span>}
            </p>
            <p dir="ltr" className="break-all font-mono text-2xl font-extrabold text-white">{done ? plan.exactAnswer : current.outputValue}</p>
          </div>
          <Link href={`/practice?topic=${mod}`} className="btn w-full">{t('practiceNow').replace(/\s*[→←]\s*$/, '')}</Link>
        </aside>
      </div>

      </div>

      <Lessons mod={mod} lesson={lessonKey(mod, mode, plan)} />
    </>
  );
}
