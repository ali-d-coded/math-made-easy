'use client';
import { useEffect, useState } from 'react';

export default function usePlayer(total) {
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const last = Math.max(total - 1, 0);
  const step = Math.min(at, last);

  useEffect(() => {
    if (!playing) return;
    const id = setTimeout(() => (step < last ? setAt(step + 1) : setPlaying(false)), 2400 / speed);
    return () => clearTimeout(id);
  }, [playing, step, last, speed]);

  return {
    step, last, playing, speed, setSpeed,
    start() { setAt(0); setPlaying(true); },
    toggle() {
      if (!playing && step >= last) setAt(0);
      setPlaying(!playing);
    },
    go(i) { setPlaying(false); setAt(Math.max(0, Math.min(last, i))); },
  };
}
