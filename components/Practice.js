'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { MODULES, fmtNum } from '@/lib/engine';
import { generatePracticeProblem } from '@/lib/practice';
import { cleanName, seconds } from '@/lib/scores';
import { moduleName, useLang } from './lang';
import { authEnabled, useAuth } from './auth';
import useProfile from './useProfile';

const TOPICS = MODULES.filter((m) => m.id !== 'practice');

// Its own component so ten ticks a second don't re-render the whole page.
function Clock({ since, stoppedAt }) {
  const [now, setNow] = useState(since);
  useEffect(() => {
    if (stoppedAt !== null) return;
    setNow(performance.now());
    const id = setInterval(() => setNow(performance.now()), 100);
    return () => clearInterval(id);
  }, [since, stoppedAt]);
  return seconds(Math.max(0, (stoppedAt ?? now) - since));
}

export default function Practice() {
  const { t } = useLang();
  const router = useRouter();
  const [topic, setTopic] = useState('multiplication');
  const [started, setStarted] = useState(false); // no question and no clock until the player says so
  const [problem, setProblem] = useState(null);
  const [answer, setAnswer] = useState('');
  const [hints, setHints] = useState(0);
  const [result, setResult] = useState(null);
  const { user, authHeader } = useAuth();
  const { profile, update, saved } = useProfile();
  const { name, ...stats } = profile;
  const [clock, setClock] = useState({ since: 0, stoppedAt: null });
  const [posted, setPosted] = useState(null); // what the shared board said about the last solve
  const input = useRef(null);
  const timer = useRef(null);
  const arena = useRef(null);

  function next() {
    clearTimeout(timer.current);
    setProblem(generatePracticeProblem(topic));
    setAnswer('');
    setHints(0);
    setResult(null);
    setClock({ since: performance.now(), stoppedAt: null });
    input.current?.focus();
  }

  useEffect(() => {
    const wanted = new URLSearchParams(location.search).get('topic');
    if (TOPICS.some((m) => m.id === wanted)) setTopic(wanted);
    return () => clearTimeout(timer.current);
  }, []);

  function start() {
    // Render now, so the focus below still counts as part of the tap and opens the phone keyboard.
    flushSync(() => {
      setStarted(true);
      setPosted(null);
      next();
    });
    input.current.focus();
    arena.current.scrollIntoView({ block: 'start' });
  }

  function stop() {
    clearTimeout(timer.current);
    setStarted(false);
    setProblem(null);
    setResult(null);
  }

  function choose(id) {
    setTopic(id);
    setPosted(null);
  }

  function check(e) {
    e.preventDefault();
    input.current.focus();
    const given = answer.replace(/[,\s]/g, '');
    if (!given || result === true) return;
    const ok = given === problem.answer;
    const s = { streak: ok ? stats.streak + 1 : 0, solved: stats.solved + Number(ok), attempts: stats.attempts + 1 };
    update(s);
    setResult(ok);
    if (!ok) return;
    const stoppedAt = performance.now();
    const ms = Math.round(stoppedAt - clock.since);
    setClock({ ...clock, stoppedAt });
    // A hint means it wasn't a speed solve, so it stays off the leaderboard.
    if (!hints && cleanName(name)) post(ms);
    timer.current = setTimeout(() => next(), 2000);
  }

  async function post(ms) {
    setPosted(null);
    try {
      const res = await fetch('/api/scores', {
        method: 'POST',
        headers: { 'content-type': 'application/json', ...(await authHeader()) },
        body: JSON.stringify({ name, topic, args: problem.animArgs, answer: problem.answer, ms }),
      });
      if (!res.ok) throw new Error(res.status);
      setPosted({ ...(await res.json()), ms });
    } catch {
      setPosted({ failed: true });
    }
  }

  function watch() {
    const [a, b] = problem.animArgs;
    const q = new URLSearchParams({ a, ...(b && { b }), ...(problem.animSubMode !== 'default' && { m: problem.animSubMode }) });
    router.push(`/${problem.topicId}?${q}`);
  }

  const accuracy = stats.attempts ? Math.round((stats.solved / stats.attempts) * 100) : 100;
  // Buttons that must not take focus, or the phone keyboard would close after every answer.
  const keepKeyboard = (e) => e.preventDefault();

  const scoreboard = (
    <dl className="grid grid-cols-4 gap-2 text-center">
      {[
        [t('board.time'), problem ? <Clock since={clock.since} stoppedAt={clock.stoppedAt} /> : '–', 'text-white'],
        [t('practice.streak'), stats.streak, 'text-amber-300'],
        [t('practice.solved'), stats.solved, 'text-emerald-400'],
        [t('practice.accuracy'), `${accuracy}%`, 'text-sky-300'],
      ].map(([label, value, color]) => (
        <div key={label} className="min-w-0 rounded-lg bg-slate-950 px-1 py-2 short:py-0.5">
          <dt className="truncate text-[11px] text-slate-400 short:sr-only">{label}</dt>
          <dd dir="ltr" className={`font-mono text-base font-extrabold sm:text-2xl ${color}`}>{value}</dd>
        </div>
      ))}
    </dl>
  );

  const news = (
    <>
      {posted?.improved && <p className="font-bold text-amber-300">🏆 {t('board.best')} #{posted.rank} ({seconds(posted.ms)})</p>}
      {posted?.failed && <p className="text-sm text-rose-200">{t('board.failed')}</p>}
    </>
  );

  if (!started) {
    return (
      <>
        <div>
          <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">{moduleName('practice')}</h1>
          <p className="mt-1 hidden max-w-[65ch] text-sm text-slate-400 sm:block">{t('practice.subtitle')}</p>
        </div>

        <div className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap">
          {TOPICS.map((m) => (
            <button key={m.id} type="button" aria-pressed={topic === m.id} onClick={() => choose(m.id)} className="chip border border-slate-800">
              {moduleName(m.id)}
            </button>
          ))}
        </div>

        <section className="panel space-y-4 p-4 sm:p-7">
          <div className="space-y-1 text-center">
            <h2 className="font-display text-xl font-bold text-white sm:text-2xl">{t('play.ready')}</h2>
            <p className="text-sm text-slate-400">{t('play.readyDesc')}</p>
          </div>
          {news}
          <button type="button" onClick={start} className="btn btn-primary mx-auto flex min-h-14 w-full text-lg sm:w-72">
            {t('play.start')}
          </button>
          {scoreboard}
          <div className="space-y-1.5 border-t border-slate-800 pt-4">
            <label className="grid gap-1 text-xs font-semibold text-slate-400">
              {t('board.name')}
              <input value={name} maxLength={20} autoComplete="nickname" onChange={(e) => update({ name: e.target.value })} className="field w-full text-white sm:w-72" />
            </label>
            <p className="max-w-[60ch] text-xs text-slate-400">{t(cleanName(name) ? 'board.shared' : 'board.join')}</p>
            {authEnabled && user !== undefined && (!user || saved) && (
              <p className="text-xs text-slate-400">{t(user ? 'auth.saved' : 'auth.hint')}</p>
            )}
          </div>
        </section>
      </>
    );
  }

  return (
    <section ref={arena} className="panel scroll-mt-16 space-y-3 p-3 sm:space-y-5 sm:p-7 short:scroll-mt-0 short:space-y-2 short:p-2">
      <div className="flex items-center justify-between gap-3">
        <h1 className="min-w-0 truncate font-display text-lg font-bold text-white sm:text-2xl">{moduleName(topic)}</h1>
        <button type="button" className="btn shrink-0" onClick={stop}>{t('play.stop')}</button>
      </div>

      {scoreboard}

      <p dir="ltr" className="break-all rounded-lg bg-slate-950 px-3 py-6 text-center font-mono text-3xl font-extrabold text-white sm:py-10 sm:text-5xl short:py-2 short:text-3xl">
        {problem.question}
      </p>

      <form onSubmit={check} className="grid grid-cols-[2fr_1fr] gap-2 sm:flex">
        <input ref={input} dir="ltr" inputMode="numeric" enterKeyHint="done" autoComplete="off" value={answer}
          aria-label={t('practice.placeholder')} placeholder={t('practice.placeholder')}
          onChange={(e) => setAnswer(e.target.value)} className="field col-span-2 min-w-0 py-3 text-center font-mono text-xl font-bold text-emerald-300 placeholder:text-sm sm:flex-1" />
        <button type="submit" onPointerDown={keepKeyboard} className="btn btn-primary">{t('practice.checkBtn')}</button>
        <button type="button" onPointerDown={keepKeyboard} className="btn" onClick={() => { next(); input.current.focus(); }}>{t('practice.skipBtn')}</button>
      </form>

      <div aria-live="polite" className="space-y-2">
        {news}
        {result !== null && (
          <p className={`rounded-lg border p-3 text-sm font-bold ${result ? 'border-emerald-400 bg-emerald-500/15 text-emerald-200' : 'border-rose-500/50 bg-rose-500/15 text-rose-100'}`}
            dangerouslySetInnerHTML={{ __html: result ? t('practice.correctMsg', { ans: problem.question.replace('?', fmtNum(problem.answer)) }) : t('practice.wrongMsg') }} />
        )}
      </div>

      <div className="space-y-2 border-t border-slate-800 pt-3">
        <div className="grid gap-2 sm:flex sm:flex-wrap">
          <button type="button" onPointerDown={keepKeyboard} className="btn" disabled={hints >= problem.hints.length} onClick={() => setHints(hints + 1)}>
            {t('practice.hintBtn', { r: hints, t: problem.hints.length })}
          </button>
          <button type="button" className="btn" onClick={watch}>{t('practice.watchAnim')}</button>
        </div>
        {problem.hints.slice(0, hints).map((h) => (
          <p key={h} dir="ltr" className="rounded-lg bg-slate-950 px-3 py-2 font-mono text-sm text-amber-200">{h}</p>
        ))}
        <p className="text-xs text-slate-400">{t('board.hintNote')}</p>
      </div>
    </section>
  );
}
