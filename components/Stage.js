'use client';
import { useEffect, useRef } from 'react';
import { studioState } from '@/lib/runtime';
import { PALETTE } from '@/lib/engine';

// The engines draw straight into this <g>; React never reconciles its children.
export default function Stage({ plan, step, speed = 1, label }) {
  const root = useRef(null);
  useEffect(() => {
    studioState.speed = speed;
    studioState.svgRoot = root.current;
    plan.renderSvg(Math.min(step, plan.steps.length - 1));
  }, [plan, step, speed]);

  return (
    <div dir="ltr" className="stage flex items-center justify-center p-2 sm:p-4">
      <svg viewBox="0 0 920 490" className="h-auto max-h-[500px] w-full select-none overflow-visible" role="img" aria-label={label}>
        <defs>
          {PALETTE.map((c, i) => (
            <marker key={i} id={`m-${i}`} viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5">
              <circle cx="5" cy="5" r="4" fill={c.stroke} />
            </marker>
          ))}
        </defs>
        <g ref={root} />
      </svg>
    </div>
  );
}
