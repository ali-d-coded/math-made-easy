// Math + SVG engines, ported verbatim from the original single-file studio.
import { t, studioState, getSvgRoot } from './runtime.js';

export const PALETTE = [
  { stroke: '#38bdf8', bg: 'rgba(56, 189, 248, 0.15)', border: 'rgba(56, 189, 248, 0.45)', text: '#7dd3fc', marker: 'url(#m-0)' },
  { stroke: '#a78bfa', bg: 'rgba(167, 139, 250, 0.15)', border: 'rgba(167, 139, 250, 0.45)', text: '#ddd6fe', marker: 'url(#m-1)' },
  { stroke: '#34d399', bg: 'rgba(52, 211, 153, 0.15)', border: 'rgba(52, 211, 153, 0.45)', text: '#6ee7b7', marker: 'url(#m-2)' },
  { stroke: '#fbbf24', bg: 'rgba(251, 191, 36, 0.15)', border: 'rgba(251, 191, 36, 0.45)', text: '#fde68a', marker: 'url(#m-3)' },
  { stroke: '#fb7185', bg: 'rgba(251, 113, 133, 0.15)', border: 'rgba(251, 113, 133, 0.45)', text: '#fecdd3', marker: 'url(#m-4)' },
  { stroke: '#22d3ee', bg: 'rgba(34, 211, 238, 0.15)', border: 'rgba(34, 211, 238, 0.45)', text: '#a5f3fc', marker: 'url(#m-5)' },
  { stroke: '#fb923c', bg: 'rgba(251, 146, 60, 0.15)', border: 'rgba(251, 146, 60, 0.45)', text: '#fed7aa', marker: 'url(#m-6)' },
  { stroke: '#f472b6', bg: 'rgba(244, 114, 182, 0.15)', border: 'rgba(244, 114, 182, 0.45)', text: '#fbcfe8', marker: 'url(#m-7)' },
  { stroke: '#2dd4bf', bg: 'rgba(45, 212, 191, 0.15)', border: 'rgba(45, 212, 191, 0.45)', text: '#99f6e4', marker: 'url(#m-8)' },
  { stroke: '#818cf8', bg: 'rgba(129, 140, 248, 0.15)', border: 'rgba(129, 140, 248, 0.45)', text: '#c7d2fe', marker: 'url(#m-9)' }
];

export const MODULES = [
  { id: 'multiplication', icon: '✕' },
  { id: 'addition',       icon: '+' },
  { id: 'subtraction',    icon: '−' },
  { id: 'division',       icon: '÷' },
  { id: 'squares',        icon: 'x²' },
  { id: 'sqrt',           icon: '√' },
  { id: 'cubes',          icon: 'x³' },
  { id: 'powers',         icon: 'aⁿ' },
  { id: 'practice',       icon: '🎯' }
];

export const MODULE_CONFIGS = {
  multiplication: {
    inputs: [
      { id: 'inpA', label: 'Top', defaultVal: '1234', maxLen: 10 },
      { id: 'inpB', label: 'Bottom', defaultVal: '2132', maxLen: 10 }
    ],
    presets: [
      { label: '2×2', vals: ['43', '21'] },
      { label: '3×3', vals: ['324', '215'] },
      { label: '4×4', vals: ['1234', '2132'] },
      { label: '4×3', vals: ['4321', '256'] },
      { label: '5×5', vals: ['24135', '31421'] },
      { label: '7×4', vals: ['6453214', '2345'] },
      { label: '8×8', vals: ['12342134', '21321423'] },
      { label: '10×10', vals: ['1234521342', '2134213241'] }
    ]
  },
  addition: {
    inputs: [
      { id: 'inpA', label: 'First', defaultVal: '4685', maxLen: 8 },
      { id: 'inpB', label: 'Add', defaultVal: '2748', maxLen: 8 }
    ],
    presets: [
      { label: '2-Digit', vals: ['68', '47'] },
      { label: '3-Digit', vals: ['576', '389'] },
      { label: '4-Digit', vals: ['4685', '2748'] },
      { label: '5-Digit', vals: ['38492', '15764'] }
    ]
  },
  subtraction: {
    subModes: [
      { id: 'vedic910' },
      { id: 'chunk' }
    ],
    inputs: [
      { id: 'inpA', label: 'From', defaultVal: '10000', maxLen: 8 },
      { id: 'inpB', label: 'Subtract', defaultVal: '3648', maxLen: 8 }
    ],
    presets: [
      { label: '1000 − 463', vals: ['1000', '463'], mode: 'vedic910' },
      { label: '10,000 − 3,648', vals: ['10000', '3648'], mode: 'vedic910' },
      { label: '100,000 − 42,819', vals: ['100000', '42819'], mode: 'vedic910' },
      { label: '8,432 − 2,756', vals: ['8432', '2756'], mode: 'chunk' },
      { label: '6,215 − 1,847', vals: ['6215', '1847'], mode: 'chunk' }
    ]
  },
  division: {
    inputs: [
      { id: 'inpA', label: 'Dividend', defaultVal: '1495', maxLen: 6 },
      { id: 'inpB', label: 'Divisor', defaultVal: '23', maxLen: 2 }
    ],
    presets: [
      { label: '1495 ÷ 23', vals: ['1495', '23'] },
      { label: '3894 ÷ 42', vals: ['3894', '42'] },
      { label: '7488 ÷ 32', vals: ['7488', '32'] },
      { label: '9468 ÷ 7', vals: ['9468', '7'] },
      { label: '1500 ÷ 125', vals: ['1500', '125'] },
      { label: '9876543 ÷ 4321', vals: ['9876543', '4321'] },
      { label: '123456789012 ÷ 987654', vals: ['123456789012', '987654'] }
    ]
  },
  squares: {
    inputs: [
      { id: 'inpA', label: 'Number', defaultVal: '75', maxLen: 4 }
    ],
    presets: [
      { label: '34² (2d)', vals: ['34'] },
      { label: '75² (Ends in 5)', vals: ['75'] },
      { label: '87² (2d)', vals: ['87'] },
      { label: '234² (3d)', vals: ['234'] },
      { label: '1234² (4d)', vals: ['1234'] }
    ]
  },
  sqrt: {
    subModes: [
      { id: 'mental3s' },
      { id: 'pairing' }
    ],
    inputs: [
      { id: 'inpA', label: 'Number', defaultVal: '5476', maxLen: 8 }
    ],
    presets: [
      { label: '√1156 (34)', vals: ['1156'], mode: 'mental3s' },
      { label: '√5476 (74)', vals: ['5476'], mode: 'mental3s' },
      { label: '√8464 (92)', vals: ['8464'], mode: 'mental3s' },
      { label: '√15129 (123)', vals: ['15129'], mode: 'pairing' },
      { label: '√54756 (234)', vals: ['54756'], mode: 'pairing' }
    ]
  },
  cubes: {
    subModes: [
      { id: 'cuberoot' },
      { id: 'expand' }
    ],
    inputs: [
      { id: 'inpA', label: 'Number', defaultVal: '175616', maxLen: 6 }
    ],
    presets: [
      { label: '∛175616 (56)', vals: ['175616'], mode: 'cuberoot' },
      { label: '∛389017 (73)', vals: ['389017'], mode: 'cuberoot' },
      { label: '∛571787 (83)', vals: ['571787'], mode: 'cuberoot' },
      { label: '23³ (Expand)', vals: ['23'], mode: 'expand' },
      { label: '34³ (Expand)', vals: ['34'], mode: 'expand' }
    ]
  },
  powers: {
    inputs: [
      { id: 'inpA', label: 'Base', defaultVal: '3', maxLen: 2 },
      { id: 'inpB', label: 'Exp', defaultVal: '13', maxLen: 2 }
    ],
    presets: [
      { label: '2¹⁰', vals: ['2', '10'] },
      { label: '3¹³', vals: ['3', '13'] },
      { label: '5⁹', vals: ['5', '9'] },
      { label: '7¹¹', vals: ['7', '11'] }
    ]
  }
};

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, v);
  }
  return el;
}

// Shrink font so `len` characters fit in `width` px
function fitFont(len, width, max) {
  return Math.max(9, Math.min(max, Math.floor(width / (Math.max(len, 1) * 0.62))));
}

// Chunk like 4000000000 -> "+4e9" once it is too wide to draw; full value stays in the side panel
function compactChunk(v) {
  const d = v.toString();
  return d.length > 7 ? `+${d[0]}e${d.length - 1}` : `+${fmtNum(d)}`;
}
// Long totals: first5…last5 (full value is always in the side panel)
function compactTotal(str) {
  const d = str.replace(/,/g, '');
  return d.length > 14 ? `${d.slice(0, 5)}…${d.slice(-5)}` : str;
}

export function fmtNum(val) {
  return String(val).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

// =========================================================================
// 1. MULTIPLICATION ENGINE (1-10 Digits, Equal & Uneven Criss-Cross)
// =========================================================================
export function buildMultiplicationPlan(rawA, rawB, skipGhost) {
  const lenA = rawA.length;
  const lenB = rawB.length;
  const L = Math.max(lenA, lenB);
  const padA = rawA.padStart(L, '0');
  const padB = rawB.padStart(L, '0');
  const isGhostA = Array.from({ length: L }, (_, i) => i < L - lenA);
  const isGhostB = Array.from({ length: L }, (_, i) => i < L - lenB);
  const digA = padA.split('').map(Number);
  const digB = padB.split('').map(Number);
  const exactAns = (BigInt(rawA) * BigInt(rawB)).toString();

  let carry = 0;
  const steps = [];
  for (let k = 0; k < 2 * L - 1; k++) {
    const allPairs = [];
    for (let cA = 0; cA < L; cA++) {
      const offA = L - 1 - cA;
      const offB = k - offA;
      if (offB >= 0 && offB < L) {
        const cB = L - 1 - offB;
        allPairs.push({
          colA: cA,
          colB: cB,
          valA: digA[cA],
          valB: digB[cB],
          isGhost: isGhostA[cA] || isGhostB[cB],
          prod: digA[cA] * digB[cB]
        });
      }
    }
    const realPairs = allPairs.filter(p => !p.isGhost);
    const visPairs = skipGhost ? realPairs : allPairs;
    if (skipGhost && realPairs.length === 0 && carry === 0) break;

    const coloredPairs = visPairs.map((p, idx) => ({
      ...p,
      color: PALETTE[idx % PALETTE.length]
    }));

    const sumProd = allPairs.reduce((a, p) => a + p.prod, 0);
    const total = sumProd + carry;
    const nextHasReal = (k + 1) <= (lenA + lenB - 2);
    const isFinal = skipGhost
      ? (!nextHasReal && Math.floor(total / 10) === 0)
      : (k === 2 * L - 2);
    const written = isFinal ? total : total % 10;
    const nextCarry = isFinal ? 0 : Math.floor(total / 10);

    steps.push({
      title: coloredPairs.length === 0
        ? t('steps.multCarryTitle')
        : t('steps.multTitle', { n: coloredPairs.length, k }),
      subtitle: t('steps.multSub', { k }),
      visiblePairs: coloredPairs,
      incomingCarry: carry,
      total,
      written,
      outgoingCarry: nextCarry,
      diagonalK: k,
      items: coloredPairs.length > 0
        ? coloredPairs.map(p => ({
            label: `10^${L - 1 - p.colA} × 10^${L - 1 - p.colB}`,
            expr: `${p.valA} × ${p.valB} = ${p.prod}`,
            color: p.color.stroke
          }))
        : [{ label: t('outLabels.carryNext'), expr: `+${carry}`, color: '#fbbf24' }],
      formulaHtml: (coloredPairs.length > 0
        ? coloredPairs.map(p => `<span class="px-2 py-0.5 rounded bg-slate-800 font-bold" style="color:${p.color.text}">${p.prod}</span>`).join('<span>+</span>')
        : `<span class="px-2 py-0.5 rounded bg-slate-800">0</span>`) +
        (carry > 0 ? `<span>+</span><span class="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">${carry}</span>` : '') +
        `<span>=</span><span class="px-2.5 py-0.5 rounded bg-slate-800 text-white font-extrabold">${total}</span>`,
      outputLabel: t('outLabels.writeDigit'),
      outputValue: String(written),
      auxLabel: t('outLabels.carryNext'),
      auxValue: String(nextCarry)
    });

    carry = nextCarry;
  }

  const tip = lenA === lenB
    ? t('tips.multEqual', { a: lenA })
    : t('tips.multUneven', { a: lenA, b: lenB, p: Math.abs(lenA - lenB), m: Math.min(lenA, lenB) });

  return {
    module: 'multiplication',
    direction: t('dirLabels.rtl'),
    bannerTip: tip,
    bannerBadge: `${lenA}d × ${lenB}d • ${steps.length}`,
    exactAnswer: fmtNum(exactAns),
    steps,
    renderSvg(stepIdx) {
      const root = getSvgRoot();
      const st = steps[stepIdx];
      const rightEdge = 885;
      const availW = 660;
      const colSpace = Math.min(115, Math.floor(availW / Math.max(L, 2)));
      const boxW = Math.min(72, Math.max(42, Math.floor(colSpace * 0.76)));
      const boxH = Math.min(64, Math.max(46, Math.floor(boxW * 0.92)));
      const dFont = Math.min(32, Math.max(20, Math.floor(boxW * 0.48)));
      const colX = Array.from({ length: L }, (_, c) => (rightEdge - boxW / 2) - (L - 1 - c) * colSpace);

      const nSlots = steps.length;
      const resSpace = Math.min(colSpace, Math.floor(820 / Math.max(nSlots, 1)));
      const resBoxW = Math.min(66, Math.max(32, Math.floor(resSpace * 0.8)));
      const resX = Array.from({ length: nSlots }, (_, s) => colX[L - 1] - s * resSpace);

      // Mini Geometric Pattern Preview (Top Left)
      const mini = svgEl('g', { transform: 'translate(22, 18)' });
      mini.appendChild(svgEl('rect', { x: 0, y: 0, width: 176, height: 92, rx: 14, fill: '#0f172a', stroke: '#1e293b', 'stroke-width': 1.5 }));
      const mTitle = svgEl('text', { x: 88, y: 19, 'text-anchor': 'middle', fill: '#94a3b8', 'font-size': '10', 'font-weight': '700', 'letter-spacing': '0.06em' });
      mTitle.textContent = 'GEOMETRIC SHAPE';
      mini.appendChild(mTitle);
      const dotX = Array.from({ length: L }, (_, i) => L === 1 ? 88 : 20 + (i * 136) / (L - 1));
      st.visiblePairs.forEach(p => {
        mini.appendChild(svgEl('line', { x1: dotX[p.colA], y1: 40, x2: dotX[p.colB], y2: 74, stroke: p.color.stroke, 'stroke-width': L >= 8 ? 1.8 : 2.3, 'stroke-linecap': 'round' }));
      });
      for (let i = 0; i < L; i++) {
        const actT = st.visiblePairs.some(p => p.colA === i);
        const actB = st.visiblePairs.some(p => p.colB === i);
        mini.appendChild(svgEl('circle', { cx: dotX[i], cy: 40, r: actT ? 4.5 : 3.2, fill: actT ? '#fff' : isGhostA[i] ? '#1e293b' : '#475569' }));
        mini.appendChild(svgEl('circle', { cx: dotX[i], cy: 74, r: actB ? 4.5 : 3.2, fill: actB ? '#fff' : isGhostB[i] ? '#1e293b' : '#475569' }));
      }
      root.appendChild(mini);

      // Top-Right Equation Header
      const eqG = svgEl('g', { transform: 'translate(898, 34)' });
      const eq1 = svgEl('text', { x: 0, y: 0, 'text-anchor': 'end', fill: '#94a3b8', 'font-size': L >= 8 ? '12' : '14', 'font-weight': '600', 'font-family': 'JetBrains Mono, monospace' });
      eq1.textContent = `${fmtNum(rawA)} × ${fmtNum(rawB)}`;
      eqG.appendChild(eq1);
      const done = stepIdx === nSlots - 1;
      const eq2 = svgEl('text', { x: 0, y: 24, 'text-anchor': 'end', fill: done ? '#34d399' : '#38bdf8', 'font-size': exactAns.length >= 16 ? '15' : '18', 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
      eq2.textContent = done ? `= ${fmtNum(exactAns)}` : '= ?';
      eqG.appendChild(eq2);
      root.appendChild(eqG);

      // Column Guides
      colX.forEach((cx, idx) => {
        const lw = boxW + 10;
        root.appendChild(svgEl('rect', { x: cx - lw / 2, y: 74, width: lw, height: 262, rx: 14, fill: 'rgba(15,23,42,0.42)', stroke: 'rgba(51,65,85,0.32)', 'stroke-width': 1 }));
        const pLbl = svgEl('text', { x: cx, y: 91, 'text-anchor': 'middle', fill: '#64748b', 'font-size': L >= 8 ? '9' : '10', 'font-weight': '700', 'font-family': 'JetBrains Mono, monospace' });
        pLbl.textContent = `10^${L - 1 - idx}`;
        root.appendChild(pLbl);
      });

      // Incoming Carry Pill
      if (st.incomingCarry > 0) {
        const cCol = Math.max(0, L - 1 - st.diagonalK);
        const cx = colX[cCol];
        const cg = svgEl('g', { class: 'svg-pop-badge' });
        const txtStr = `+${st.incomingCarry}`;
        const pw = Math.max(50, txtStr.length * 11 + 22);
        cg.appendChild(svgEl('rect', { x: cx - pw / 2, y: 42, width: pw, height: 25, rx: 12.5, fill: 'rgba(245,158,11,0.22)', stroke: '#fbbf24', 'stroke-width': 1.75 }));
        const ct = svgEl('text', { x: cx, y: 59, 'text-anchor': 'middle', fill: '#fde68a', 'font-size': '13', 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
        ct.textContent = txtStr;
        cg.appendChild(ct);
        root.appendChild(cg);
      }

      // Connector Lines
      const topY = 112 + boxH + 2;
      const botY = 256 - 2;
      const dur = (0.52 / studioState.speed).toFixed(2) + 's';
      st.visiblePairs.forEach((p, idx) => {
        const x1 = colX[p.colA];
        const x2 = colX[p.colB];
        const len = Math.ceil(Math.hypot(x2 - x1, botY - topY));
        const line = svgEl('line', {
          x1, y1: topY, x2, y2: botY,
          stroke: p.color.stroke,
          'stroke-width': L >= 8 ? 3 : 3.8,
          'stroke-linecap': 'round',
          'marker-start': p.color.marker,
          'marker-end': p.color.marker,
          class: 'svg-connector-line'
        });
        line.style.setProperty('--line-len', len);
        line.style.setProperty('--draw-duration', dur);
        line.style.animationDelay = `${Math.min(idx * 0.05, 0.3)}s`;
        root.appendChild(line);

        if (st.visiblePairs.length <= 6) {
          const tPos = st.visiblePairs.length === 1 ? 0.5 : 0.22 + (idx / (st.visiblePairs.length - 1)) * 0.56;
          const mx = x1 + (x2 - x1) * tPos;
          const my = topY + (botY - topY) * tPos;
          const bg = svgEl('g', { class: 'svg-pop-badge' });
          bg.appendChild(svgEl('rect', { x: mx - 19, y: my - 10, width: 38, height: 20, rx: 10, fill: '#060a13', stroke: p.color.stroke, 'stroke-width': 1.6 }));
          const bt = svgEl('text', { x: mx, y: my + 4, 'text-anchor': 'middle', fill: p.color.text, 'font-size': '11', 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
          bt.textContent = p.prod;
          bg.appendChild(bt);
          root.appendChild(bg);
        }
      });

      // Top & Bottom Digit Boxes
      digA.forEach((d, c) => {
        const cx = colX[c];
        const mp = st.visiblePairs.filter(p => p.colA === c);
        const act = mp.length > 0;
        const g = svgEl('g', { class: act ? 'svg-active-digit' : '' });
        g.appendChild(svgEl('rect', {
          x: cx - boxW / 2, y: 112, width: boxW, height: boxH, rx: 14,
          fill: act ? '#1e293b' : isGhostA[c] ? 'rgba(15,23,42,0.35)' : '#0f172a',
          stroke: act ? mp[0].color.stroke : isGhostA[c] ? '#334155' : '#475569',
          'stroke-width': act ? 3 : 1.5,
          'stroke-dasharray': isGhostA[c] && !act ? '4 4' : 'none'
        }));
        const tx = svgEl('text', { x: cx, y: 112 + boxH * 0.68, 'text-anchor': 'middle', fill: act ? '#fff' : isGhostA[c] ? '#475569' : '#cbd5e1', 'font-size': dFont, 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
        tx.textContent = d;
        g.appendChild(tx);
        root.appendChild(g);
      });

      const multOp = svgEl('text', { x: colX[0] - boxW / 2 - 22, y: 256 + boxH * 0.68, 'text-anchor': 'middle', fill: '#64748b', 'font-size': Math.max(22, dFont - 2), 'font-weight': '700' });
      multOp.textContent = '×';
      root.appendChild(multOp);

      digB.forEach((d, c) => {
        const cx = colX[c];
        const mp = st.visiblePairs.filter(p => p.colB === c);
        const act = mp.length > 0;
        const g = svgEl('g', { class: act ? 'svg-active-digit' : '' });
        g.appendChild(svgEl('rect', {
          x: cx - boxW / 2, y: 256, width: boxW, height: boxH, rx: 14,
          fill: act ? '#1e293b' : isGhostB[c] ? 'rgba(15,23,42,0.35)' : '#0f172a',
          stroke: act ? mp[0].color.stroke : isGhostB[c] ? '#334155' : '#475569',
          'stroke-width': act ? 3 : 1.5,
          'stroke-dasharray': isGhostB[c] && !act ? '4 4' : 'none'
        }));
        const tx = svgEl('text', { x: cx, y: 256 + boxH * 0.68, 'text-anchor': 'middle', fill: act ? '#fff' : isGhostB[c] ? '#475569' : '#cbd5e1', 'font-size': dFont, 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
        tx.textContent = d;
        g.appendChild(tx);
        root.appendChild(g);
      });

      // Divider & Result Slots
      const divL = Math.min(colX[0] - boxW / 2 - 34, resX[nSlots - 1] - resBoxW / 2 - 12);
      const divR = colX[L - 1] + boxW / 2 + 12;
      root.appendChild(svgEl('line', { x1: divL, y1: 348, x2: divR, y2: 348, stroke: '#475569', 'stroke-width': 3, 'stroke-linecap': 'round' }));

      for (let s = 0; s < nSlots; s++) {
        const cx = resX[s];
        const filled = s <= stepIdx;
        const cur = s === stepIdx;
        const val = filled ? steps[s].written : '';
        const wide = s === nSlots - 1 && filled && val >= 10;
        const sw = wide ? Math.max(resBoxW + 14, 48) : resBoxW;
        const g = svgEl('g', { class: cur ? 'svg-pop-badge' : '' });
        g.appendChild(svgEl('rect', {
          x: cx - sw / 2, y: 368, width: sw, height: 58, rx: 12,
          fill: cur ? 'rgba(16,185,129,0.24)' : filled ? 'rgba(30,41,59,0.95)' : 'rgba(15,23,42,0.45)',
          stroke: cur ? '#34d399' : filled ? '#475569' : '#1e293b',
          'stroke-width': cur ? 2.8 : 1.4,
          'stroke-dasharray': filled ? 'none' : '4 4'
        }));
        const tx = svgEl('text', { x: cx, y: 406, 'text-anchor': 'middle', fill: cur ? '#6ee7b7' : filled ? '#f8fafc' : '#334155', 'font-size': Math.min(26, Math.max(15, Math.floor(sw * 0.48))), 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
        tx.textContent = filled ? val : '?';
        g.appendChild(tx);
        root.appendChild(g);
      }
    }
  };
}

// =========================================================================
// 2. ADDITION ENGINE (Left-to-Right Place-Value Jumping)
// =========================================================================
export function buildAdditionPlan(rawA, rawB) {
  const numA = BigInt(rawA);
  const numB = BigInt(rawB);
  const exactAns = (numA + numB).toString();
  const digitsB = rawB.split('').map(Number);
  const lenB = digitsB.length;

  const chunks = [];
  digitsB.forEach((d, idx) => {
    const power = lenB - 1 - idx;
    if (d > 0 || (lenB === 1 && idx === 0)) {
      chunks.push({
        digit: d,
        power,
        placeName: `10^${power}`,
        value: BigInt(d) * (10n ** BigInt(power)),
        color: PALETTE[chunks.length % PALETTE.length]
      });
    }
  });

  let running = numA;
  const steps = chunks.map((ch) => {
    const prev = running;
    running = prev + ch.value;
    return {
      title: t('steps.addTitle', { place: ch.placeName, val: fmtNum(ch.value.toString()) }),
      subtitle: t('steps.addSub', { val: fmtNum(ch.value.toString()) }),
      chunk: ch,
      prevTotal: prev.toString(),
      newTotal: running.toString(),
      items: [
        { label: t('outLabels.runningSum'), expr: fmtNum(prev.toString()), color: '#38bdf8' },
        { label: ch.placeName, expr: `+ ${fmtNum(ch.value.toString())}`, color: ch.color.stroke }
      ],
      formulaHtml: `<span class="px-2.5 py-0.5 rounded bg-sky-500/20 text-sky-300 font-bold">${fmtNum(prev.toString())}</span><span>+</span><span class="px-2.5 py-0.5 rounded font-bold" style="background:${ch.color.bg};color:${ch.color.text}">${fmtNum(ch.value.toString())}</span><span>=</span><span class="px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-extrabold">${fmtNum(running.toString())}</span>`,
      outputLabel: t('outLabels.runningSum'),
      outputValue: fmtNum(running.toString()),
      auxLabel: t('outLabels.chunkAdded'),
      auxValue: `+${fmtNum(ch.value.toString())}`
    };
  });

  return {
    module: 'addition',
    direction: t('dirLabels.ltr'),
    bannerTip: t('tips.add', { b: fmtNum(rawB), chunks: chunks.map(c => fmtNum(c.value.toString())).join(' + ') }),
    bannerBadge: `${steps.length} Jumps`,
    exactAnswer: fmtNum(exactAns),
    steps,
    renderSvg(stepIdx) {
      const root = getSvgRoot();
      const st = steps[stepIdx];

      const hdr = svgEl('text', { x: 460, y: 42, 'text-anchor': 'middle', fill: '#cbd5e1', 'font-size': '18', 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
      hdr.textContent = `${fmtNum(rawA)}  +  ${fmtNum(rawB)}`;
      root.appendChild(hdr);

      const n = chunks.length;
      const cardW = Math.min(165, Math.floor(820 / Math.max(n, 1)) - 14);
      const startX = 460 - ((n * (cardW + 14) - 14) / 2);

      chunks.forEach((ch, idx) => {
        const x = startX + idx * (cardW + 14);
        const active = idx === stepIdx;
        const past = idx < stepIdx;
        const g = svgEl('g', { class: active ? 'svg-active-digit' : '' });
        g.appendChild(svgEl('rect', {
          x, y: 82, width: cardW, height: 76, rx: 16,
          fill: active ? ch.color.bg : past ? 'rgba(30,41,59,0.85)' : '#0f172a',
          stroke: active ? ch.color.stroke : past ? '#475569' : '#1e293b',
          'stroke-width': active ? 2.8 : 1.4
        }));
        const lbl = svgEl('text', { x: x + cardW / 2, y: 106, 'text-anchor': 'middle', fill: active ? ch.color.text : '#94a3b8', 'font-size': fitFont(String(ch.placeName).length, cardW - 6, 11), 'font-weight': '700' });
        lbl.textContent = ch.placeName;
        g.appendChild(lbl);

        const val = svgEl('text', { x: x + cardW / 2, y: 138, 'text-anchor': 'middle', fill: active ? '#fff' : past ? '#cbd5e1' : '#64748b', 'font-size': fitFont(compactChunk(ch.value).length, cardW - 8, cardW < 110 ? 15 : 20), 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
        val.textContent = compactChunk(ch.value);
        g.appendChild(val);
        root.appendChild(g);
      });

      // Jumping Arcs
      const nodeCount = n + 1;
      const stepSpan = Math.min(180, Math.floor(780 / Math.max(nodeCount - 1, 1)));
      const baseLineX = 460 - ((nodeCount - 1) * stepSpan) / 2;
      const baseLineY = 365;

      root.appendChild(svgEl('line', { x1: baseLineX, y1: baseLineY, x2: baseLineX + (nodeCount - 1) * stepSpan, y2: baseLineY, stroke: '#334155', 'stroke-width': 3, 'stroke-linecap': 'round' }));

      for (let i = 0; i <= stepIdx; i++) {
        const x1 = baseLineX + i * stepSpan;
        const x2 = baseLineX + (i + 1) * stepSpan;
        const midX = (x1 + x2) / 2;
        const arcH = 95;
        const isCur = i === stepIdx;
        const col = chunks[i].color;

        const pathD = `M ${x1} ${baseLineY - 22} Q ${midX} ${baseLineY - 22 - arcH} ${x2} ${baseLineY - 22}`;
        const arc = svgEl('path', {
          d: pathD, fill: 'none', stroke: col.stroke,
          'stroke-width': isCur ? 3.5 : 2,
          'stroke-opacity': isCur ? 1 : 0.45,
          'stroke-linecap': 'round',
          class: isCur ? 'svg-connector-line' : ''
        });
        arc.style.setProperty('--line-len', 300);
        root.appendChild(arc);

        const pillG = svgEl('g', { class: isCur ? 'svg-pop-badge' : '' });
        const pw = Math.max(34, Math.min(92, stepSpan - 8));
        pillG.appendChild(svgEl('rect', { x: midX - pw / 2, y: baseLineY - arcH - 12, width: pw, height: 24, rx: 12, fill: '#060a13', stroke: col.stroke, 'stroke-width': isCur ? 2 : 1.2 }));
        const pt = svgEl('text', { x: midX, y: baseLineY - arcH + 4, 'text-anchor': 'middle', fill: col.text, 'font-size': fitFont(compactChunk(chunks[i].value).length, pw - 6, 11), 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
        pt.textContent = compactChunk(chunks[i].value);
        pillG.appendChild(pt);
        root.appendChild(pillG);
      }

      for (let k = 0; k <= stepIdx + 1; k++) {
        const nx = baseLineX + k * stepSpan;
        const valStr = compactTotal(k === 0 ? fmtNum(rawA) : fmtNum(steps[k - 1].newTotal));
        const isLatest = k === stepIdx + 1;
        const bw = Math.max(40, Math.min(valStr.length * 11 + 24, Math.max(88, stepSpan - 6)));
        const g = svgEl('g', { class: isLatest ? 'svg-pop-badge' : '' });
        g.appendChild(svgEl('rect', {
          x: nx - bw / 2, y: baseLineY - 22, width: bw, height: 44, rx: 14,
          fill: isLatest ? 'rgba(16,185,129,0.24)' : '#0f172a',
          stroke: isLatest ? '#34d399' : '#38bdf8',
          'stroke-width': isLatest ? 2.8 : 1.6
        }));
        const tx = svgEl('text', { x: nx, y: baseLineY + 6, 'text-anchor': 'middle', fill: isLatest ? '#6ee7b7' : '#f8fafc', 'font-size': fitFont(valStr.length, bw - 6, valStr.length > 8 ? 13 : 16), 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
        tx.textContent = valStr;
        g.appendChild(tx);
        root.appendChild(g);
      }
    }
  };
}

// =========================================================================
// 3. SUBTRACTION ENGINE (Vedic Nikhilam 9-10 + Left-to-Right Chunking)
// =========================================================================
export function buildSubtractionPlan(rawA, rawB, subMode) {
  const bigA = BigInt(rawA);
  const bigB = BigInt(rawB);
  const exactAns = (bigA - bigB).toString();

  if (subMode === 'vedic910') {
    const isPower10 = /^10+$/.test(rawA) && bigA > bigB;
    const baseLen = isPower10 ? rawA.length - 1 : Math.max(rawA.length, rawB.length);
    const baseVal = 10n ** BigInt(baseLen);
    const padB = rawB.padStart(baseLen, '0');
    const digitsB = padB.split('').map(Number);

    let lastNonZeroIdx = baseLen - 1;
    while (lastNonZeroIdx >= 0 && digitsB[lastNonZeroIdx] === 0) lastNonZeroIdx--;

    const steps = digitsB.map((d, idx) => {
      let rule = '';
      let resDig = 0;
      if (idx > lastNonZeroIdx) {
        rule = '0 → 0';
        resDig = 0;
      } else if (idx === lastNonZeroIdx) {
        rule = `10 − ${d} = ${10 - d}`;
        resDig = 10 - d;
      } else {
        rule = `9 − ${d} = ${9 - d}`;
        resDig = 9 - d;
      }
      return {
        title: t('steps.sub910Title', { idx: idx + 1, d, rule }),
        subtitle: idx === lastNonZeroIdx
          ? t('steps.sub910SubLast')
          : idx < lastNonZeroIdx
            ? t('steps.sub910Sub9')
            : t('steps.sub910Sub0'),
        colIdx: idx,
        origDigit: d,
        resDigit: resDig,
        rule,
        items: [
          { label: t('inputs.Subtract'), expr: String(d), color: '#38bdf8' },
          { label: t('outLabels.vedicRule'), expr: rule, color: '#fbbf24' }
        ],
        formulaHtml: idx > lastNonZeroIdx
          ? `<span class="px-2 py-0.5 rounded bg-slate-800 text-slate-300">0 → 0</span>`
          : `<span class="px-2.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">${idx === lastNonZeroIdx ? '10' : '9'}</span><span>−</span><span class="px-2.5 py-0.5 rounded bg-sky-500/20 text-sky-300 font-bold">${d}</span><span>=</span><span class="px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-extrabold">${resDig}</span>`,
        outputLabel: t('outLabels.resultDigit'),
        outputValue: String(resDig),
        auxLabel: t('outLabels.vedicRule'),
        auxValue: idx === lastNonZeroIdx ? '10 − d' : idx < lastNonZeroIdx ? '9 − d' : '0'
      };
    });

    const topStr = baseVal.toString();
    return {
      module: 'subtraction',
      direction: t('dirLabels.ltr'),
      bannerTip: t('tips.sub910', { b: fmtNum(rawB), top: fmtNum(topStr) }),
      bannerBadge: `Base ${fmtNum(topStr)}`,
      exactAnswer: fmtNum((baseVal - bigB).toString()),
      steps,
      renderSvg(stepIdx) {
        const root = getSvgRoot();
        const cols = baseLen;
        const spacing = Math.min(125, Math.floor(720 / Math.max(cols, 1)));
        const boxW = Math.min(78, Math.floor(spacing * 0.75));
        const startX = 460 - ((cols - 1) * spacing) / 2;

        const hdr = svgEl('text', { x: 460, y: 44, 'text-anchor': 'middle', fill: '#e2e8f0', 'font-size': '18', 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
        hdr.textContent = `${fmtNum(topStr)}  −  ${fmtNum(padB)}`;
        root.appendChild(hdr);

        digitsB.forEach((d, idx) => {
          const cx = startX + idx * spacing;
          const isCur = idx === stepIdx;
          const isDone = idx <= stepIdx;
          const isLastNZ = idx === lastNonZeroIdx;
          const isTrail0 = idx > lastNonZeroIdx;

          const topPill = svgEl('g', { class: isCur ? 'svg-pop-badge' : '' });
          topPill.appendChild(svgEl('rect', {
            x: cx - 32, y: 78, width: 64, height: 32, rx: 10,
            fill: isCur ? 'rgba(251,191,36,0.24)' : 'rgba(15,23,42,0.8)',
            stroke: isCur ? '#fbbf24' : '#334155', 'stroke-width': isCur ? 2.2 : 1.2
          }));
          const tt = svgEl('text', { x: cx, y: 99, 'text-anchor': 'middle', fill: isCur ? '#fde68a' : '#94a3b8', 'font-size': '12', 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
          tt.textContent = isTrail0 ? '0' : isLastNZ ? '10 −' : '9 −';
          topPill.appendChild(tt);
          root.appendChild(topPill);

          const bg = svgEl('g', { class: isCur ? 'svg-active-digit' : '' });
          bg.appendChild(svgEl('rect', {
            x: cx - boxW / 2, y: 145, width: boxW, height: 70, rx: 16,
            fill: isCur ? '#1e293b' : '#0f172a',
            stroke: isCur ? '#38bdf8' : '#475569', 'stroke-width': isCur ? 3 : 1.5
          }));
          const bt = svgEl('text', { x: cx, y: 191, 'text-anchor': 'middle', fill: '#fff', 'font-size': '32', 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
          bt.textContent = d;
          bg.appendChild(bt);
          root.appendChild(bg);

          if (isDone) {
            const ln = svgEl('line', { x1: cx, y1: 222, x2: cx, y2: 312, stroke: isCur ? '#34d399' : '#475569', 'stroke-width': isCur ? 3 : 2, class: isCur ? 'svg-connector-line' : '' });
            root.appendChild(ln);
          }

          const rg = svgEl('g', { class: isCur ? 'svg-pop-badge' : '' });
          rg.appendChild(svgEl('rect', {
            x: cx - boxW / 2, y: 318, width: boxW, height: 72, rx: 16,
            fill: isCur ? 'rgba(16,185,129,0.25)' : isDone ? '#1e293b' : 'rgba(15,23,42,0.45)',
            stroke: isCur ? '#34d399' : isDone ? '#475569' : '#1e293b',
            'stroke-width': isCur ? 3 : 1.5,
            'stroke-dasharray': isDone ? 'none' : '4 4'
          }));
          const rt = svgEl('text', { x: cx, y: 365, 'text-anchor': 'middle', fill: isCur ? '#6ee7b7' : isDone ? '#f8fafc' : '#334155', 'font-size': '32', 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
          rt.textContent = isDone ? steps[idx].resDigit : '?';
          rg.appendChild(rt);
          root.appendChild(rg);
        });
      }
    };
  }

  // General Left-to-Right Chunk Subtraction
  const digitsB = rawB.split('').map(Number);
  const lenB = digitsB.length;
  const chunks = [];
  digitsB.forEach((d, idx) => {
    const power = lenB - 1 - idx;
    if (d > 0 || (lenB === 1 && idx === 0)) {
      chunks.push({
        digit: d,
        placeName: `10^${power}`,
        value: BigInt(d) * (10n ** BigInt(power))
      });
    }
  });

  let running = bigA;
  const steps = chunks.map((ch) => {
    const prev = running;
    running = prev - ch.value;
    return {
      title: t('steps.subChunkTitle', { place: ch.placeName, val: fmtNum(ch.value.toString()) }),
      subtitle: t('steps.subChunkSub', { val: fmtNum(ch.value.toString()) }),
      chunk: ch,
      prevTotal: prev.toString(),
      newTotal: running.toString(),
      items: [
        { label: t('outLabels.runningDiff'), expr: fmtNum(prev.toString()), color: '#38bdf8' },
        { label: ch.placeName, expr: `− ${fmtNum(ch.value.toString())}`, color: '#fb7185' }
      ],
      formulaHtml: `<span class="px-2.5 py-0.5 rounded bg-sky-500/20 text-sky-300 font-bold">${fmtNum(prev.toString())}</span><span>−</span><span class="px-2.5 py-0.5 rounded bg-rose-500/20 text-rose-300 font-bold">${fmtNum(ch.value.toString())}</span><span>=</span><span class="px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-extrabold">${fmtNum(running.toString())}</span>`,
      outputLabel: t('outLabels.runningDiff'),
      outputValue: fmtNum(running.toString()),
      auxLabel: t('outLabels.subtracted'),
      auxValue: `−${fmtNum(ch.value.toString())}`
    };
  });

  return {
    module: 'subtraction',
    direction: t('dirLabels.ltr'),
    bannerTip: t('tips.subChunk', { chunks: chunks.map(c => '−' + fmtNum(c.value.toString())).join(' ') }),
    bannerBadge: `${steps.length} Steps`,
    exactAnswer: fmtNum(exactAns),
    steps,
    renderSvg(stepIdx) {
      const root = getSvgRoot();
      const st = steps[stepIdx];
      const hdr = svgEl('text', { x: 460, y: 48, 'text-anchor': 'middle', fill: '#e2e8f0', 'font-size': '18', 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
      hdr.textContent = `${fmtNum(rawA)}  −  ${fmtNum(rawB)}`;
      root.appendChild(hdr);

      const drawCard = (cx, cy, label, valText, strokeCol, bgFill, isPop) => {
        const g = svgEl('g', { class: isPop ? 'svg-pop-badge' : '' });
        g.appendChild(svgEl('rect', { x: cx - 115, y: cy - 48, width: 230, height: 96, rx: 18, fill: bgFill, stroke: strokeCol, 'stroke-width': 2.5 }));
        const l = svgEl('text', { x: cx, y: cy - 16, 'text-anchor': 'middle', fill: '#94a3b8', 'font-size': '11', 'font-weight': '700' });
        l.textContent = label;
        g.appendChild(l);
        const v = svgEl('text', { x: cx, y: cy + 22, 'text-anchor': 'middle', fill: '#fff', 'font-size': fitFont(valText.length, 218, 26), 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
        v.textContent = valText;
        g.appendChild(v);
        root.appendChild(g);
      };

      drawCard(175, 245, t('outLabels.runningDiff'), fmtNum(st.prevTotal), '#38bdf8', '#0f172a', false);
      drawCard(460, 245, st.chunk.placeName, `− ${fmtNum(st.chunk.value.toString())}`, '#fb7185', 'rgba(244,63,94,0.14)', true);
      drawCard(745, 245, t('targetResult'), fmtNum(st.newTotal), '#34d399', 'rgba(16,185,129,0.18)', true);

      root.appendChild(svgEl('line', { x1: 295, y1: 245, x2: 340, y2: 245, stroke: '#64748b', 'stroke-width': 3 }));
      root.appendChild(svgEl('line', { x1: 580, y1: 245, x2: 625, y2: 245, stroke: '#34d399', 'stroke-width': 3 }));
    }
  };
}

// =========================================================================
// 4. DIVISION ENGINE (Vedic Dhvajanka Flag Method & Short Division)
// =========================================================================
export function buildDivisionFlagPlan(dividendStr, divisorStr) {
  const dividend = BigInt(dividendStr);
  const divisor = Number(divisorStr);
  const divisorB = BigInt(divisor);
  const isTwoDigit = divisor >= 10;
  const mainDiv = isTwoDigit ? Math.floor(divisor / 10) : divisor;
  const flagDig = isTwoDigit ? divisor % 10 : 0;

  const digits = dividendStr.split('').map(Number);
  const steps = [];
  let rem = 0;
  const qDigits = [];

  for (let i = 0; i < digits.length; i++) {
    const isFirst = i === 0;
    const isLastDigit = i === digits.length - 1;
    const gross = rem * 10 + digits[i];
    const prevQ = qDigits.length > 0 ? qDigits[qDigits.length - 1] : 0;
    const flagSub = isTwoDigit && !isFirst ? flagDig * prevQ : 0;
    let net = gross - flagSub;

    if (isFirst && gross < mainDiv && digits.length > 1) {
      rem = gross;
      continue;
    }

    if (isTwoDigit && !isLastDigit && net < 0 && qDigits.length > 0) {
      qDigits[qDigits.length - 1] -= 1;
      rem += mainDiv;
      const adjGross = rem * 10 + digits[i];
      const adjFlag = flagDig * qDigits[qDigits.length - 1];
      net = adjGross - adjFlag;
    }

    let qDig = Math.floor(net / mainDiv);
    let nextRem = net % mainDiv;

    if (isTwoDigit && !isLastDigit) {
      while (qDig > 0 && (nextRem * 10 + digits[i + 1]) < flagDig * qDig) {
        qDig -= 1;
        nextRem += mainDiv;
      }
    }

    if (isLastDigit && isTwoDigit) {
      const exactQ = dividend / divisorB;
      const exactR = Number(dividend % divisorB);
      steps.push({
        title: t('steps.divLastTitle', { d: digits[i] }),
        subtitle: `${gross} − (${flagDig} × ${prevQ}) = ${exactR}`,
        digitIdx: i,
        gross,
        flagSub,
        net: exactR,
        qDig: null,
        remOut: exactR,
        qSnapshot: String(exactQ),
        rSnapshot: String(exactR),
        items: [
          { label: t('inputs.Dividend'), expr: `${rem} × 10 + ${digits[i]} = ${gross}`, color: '#38bdf8' },
          { label: `Flag (${flagDig} × ${prevQ})`, expr: `− ${flagSub}`, color: '#fb7185' },
          { label: t('outLabels.remainder'), expr: `${gross} − ${flagSub} = ${exactR}`, color: '#34d399' }
        ],
        formulaHtml: `<span class="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 font-bold">${gross}</span><span>−</span><span class="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 font-bold">${flagSub}</span><span>=</span><span class="px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-extrabold">R: ${exactR}</span>`,
        outputLabel: t('outLabels.remainder'),
        outputValue: String(exactR),
        auxLabel: t('outLabels.quotient'),
        auxValue: String(exactQ)
      });
    } else {
      qDigits.push(qDig);
      rem = nextRem;
      const qNow = qDigits.join('');
      steps.push({
        title: isFirst
          ? t('steps.divFirstTitle', { g: gross, m: mainDiv })
          : t('steps.divNextTitle', { d: digits[i], f: flagSub }),
        subtitle: `${net} ÷ ${mainDiv} = Q:${qDig}, R:${nextRem}`,
        digitIdx: i,
        gross,
        flagSub,
        net,
        qDig,
        remOut: nextRem,
        qSnapshot: qNow,
        rSnapshot: String(nextRem),
        items: [
          { label: t('inputs.Dividend'), expr: String(gross), color: '#38bdf8' },
          ...(isTwoDigit && !isFirst ? [{ label: `Flag (${flagDig} × ${prevQ})`, expr: `− ${flagSub} → ${net}`, color: '#fb7185' }] : []),
          { label: `÷ ${mainDiv}`, expr: `${net} ÷ ${mainDiv} = ${qDig} (R: ${nextRem})`, color: '#34d399' }
        ],
        formulaHtml: `<span class="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 font-bold">${net}</span><span>÷</span><span class="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-bold">${mainDiv}</span><span>=</span><span class="px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-extrabold">Q: ${qDig}</span><span class="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">R: ${nextRem}</span>`,
        outputLabel: t('outLabels.quotientDigit'),
        outputValue: String(qDig),
        auxLabel: t('outLabels.carryRem'),
        auxValue: String(nextRem)
      });
    }
  }

  const finalQ = dividend / divisorB;
  const finalR = Number(dividend % divisorB);
  // Safety net: the flag heuristic must reproduce the true quotient, else caller falls back to long division
  if ((qDigits.join('').replace(/^0+/, '') || '0') !== finalQ.toString() || qDigits.some(q => q < 0 || q > 9)) return null;

  return {
    module: 'division',
    direction: t('dirLabels.ltr'),
    bannerTip: isTwoDigit
      ? t('tips.divFlag', { d: divisor, m: mainDiv, f: flagDig })
      : t('tips.divShort', { a: fmtNum(dividendStr), d: divisor }),
    bannerBadge: isTwoDigit ? `Main: ${mainDiv} | Flag: ${flagDig}` : `÷ ${divisor}`,
    exactAnswer: `Q = ${fmtNum(finalQ)}, R = ${finalR}`,
    steps,
    renderSvg(stepIdx) {
      const root = getSvgRoot();
      const st = steps[stepIdx];

      // Left Divisor Tower
      root.appendChild(svgEl('rect', { x: 42, y: 120, width: 145, height: 155, rx: 18, fill: '#0f172a', stroke: '#334155', 'stroke-width': 1.8 }));
      const mTxt = svgEl('text', { x: 114, y: 235, 'text-anchor': 'middle', fill: '#38bdf8', 'font-size': '44', 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
      mTxt.textContent = mainDiv;
      root.appendChild(mTxt);
      const mSub = svgEl('text', { x: 114, y: 260, 'text-anchor': 'middle', fill: '#94a3b8', 'font-size': '10', 'font-weight': '700' });
      mSub.textContent = 'MAIN DIVISOR';
      root.appendChild(mSub);

      if (isTwoDigit) {
        root.appendChild(svgEl('rect', { x: 96, y: 74, width: 76, height: 48, rx: 12, fill: 'rgba(244,63,94,0.2)', stroke: '#fb7185', 'stroke-width': 2 }));
        const fTxt = svgEl('text', { x: 134, y: 105, 'text-anchor': 'middle', fill: '#fecdd3', 'font-size': '24', 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
        fTxt.textContent = flagDig;
        root.appendChild(fTxt);
      }

      root.appendChild(svgEl('line', { x1: 215, y1: 110, x2: 215, y2: 335, stroke: '#475569', 'stroke-width': 3 }));
      root.appendChild(svgEl('line', { x1: 215, y1: 278, x2: 860, y2: 278, stroke: '#475569', 'stroke-width': 3 }));

      const dCount = digits.length;
      const sp = Math.min(115, Math.floor(580 / Math.max(dCount, 1)));
      const sx = 285;
      const bw = Math.min(64, sp - 6);
      const dFs = Math.max(11, Math.min(32, Math.floor(bw * 0.5)));

      digits.forEach((d, idx) => {
        const cx = sx + idx * sp;
        const isCur = idx === st.digitIdx;
        const g = svgEl('g', { class: isCur ? 'svg-active-digit' : '' });
        g.appendChild(svgEl('rect', {
          x: cx - bw / 2, y: 150, width: bw, height: 68, rx: 14,
          fill: isCur ? '#1e293b' : '#0f172a',
          stroke: isCur ? '#38bdf8' : '#334155', 'stroke-width': isCur ? 3 : 1.5
        }));
        const tx = svgEl('text', { x: cx, y: 196, 'text-anchor': 'middle', fill: '#fff', 'font-size': dFs, 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
        tx.textContent = d;
        g.appendChild(tx);
        root.appendChild(g);
      });

      const qPill = svgEl('g', { class: 'svg-pop-badge' });
      qPill.appendChild(svgEl('rect', { x: 255, y: 305, width: 290, height: 62, rx: 16, fill: 'rgba(16,185,129,0.18)', stroke: '#34d399', 'stroke-width': 2.2 }));
      const qt = svgEl('text', { x: 400, y: 344, 'text-anchor': 'middle', fill: '#6ee7b7', 'font-size': fitFont(String(st.qSnapshot).length + 3, 270, 22), 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
      qt.textContent = `Q: ${st.qSnapshot}`;
      qPill.appendChild(qt);
      root.appendChild(qPill);

      const rPill = svgEl('g', { class: 'svg-pop-badge' });
      rPill.appendChild(svgEl('rect', { x: 575, y: 305, width: 250, height: 62, rx: 16, fill: 'rgba(245,158,11,0.18)', stroke: '#fbbf24', 'stroke-width': 2.2 }));
      const rt = svgEl('text', { x: 700, y: 344, 'text-anchor': 'middle', fill: '#fde68a', 'font-size': '22', 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
      rt.textContent = `R: ${st.rSnapshot}`;
      rPill.appendChild(rt);
      root.appendChild(rPill);
    }
  };
}


// General long division with a divisor times-table. Works for any dividend / divisor size.
export function buildDivisionLongPlan(dividendStr, divisorStr) {
  const D = BigInt(divisorStr);
  const digits = dividendStr.split('').map(Number);
  const table = [];
  for (let k = 1n; k <= 9n; k++) table.push(D * k);
  const steps = [];
  let rem = 0n;
  let qStr = '';
  digits.forEach((d, i) => {
    const cur = rem * 10n + BigInt(d);
    let q = 0n;
    for (let k = 9n; k >= 1n; k--) { if (table[Number(k) - 1] <= cur) { q = k; break; } }
    const sub = D * q;
    rem = cur - sub;
    qStr += String(q);
    steps.push({
      title: `↓ ${d}  →  ${fmtNum(cur)} ÷ ${fmtNum(D)} = ${q}`,
      subtitle: `${fmtNum(cur)} − (${fmtNum(D)} × ${q}) = ${fmtNum(rem)}`,
      digitIdx: i, cur, q, sub, remOut: rem,
      qSnapshot: qStr.replace(/^0+/, '') || '0',
      rSnapshot: rem.toString(),
      items: [
        { label: t('inputs.Dividend'), expr: fmtNum(cur), color: '#38bdf8' },
        { label: `${fmtNum(D)} × ${q}`, expr: fmtNum(sub), color: '#a78bfa' },
        { label: t('outLabels.remainder'), expr: `${fmtNum(cur)} − ${fmtNum(sub)} = ${fmtNum(rem)}`, color: '#fbbf24' }
      ],
      formulaHtml: `<span class="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 font-bold">${fmtNum(cur)}</span><span>−</span><span class="px-2 py-0.5 rounded bg-violet-500/20 text-violet-300 font-bold">${fmtNum(D)} × ${q}</span><span>=</span><span class="px-2.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-extrabold">R: ${fmtNum(rem)}</span>`,
      outputLabel: t('outLabels.quotientDigit'),
      outputValue: String(q),
      auxLabel: t('outLabels.remainder'),
      auxValue: rem.toString()
    });
  });
  const finalQ = BigInt(dividendStr) / D;
  const finalR = BigInt(dividendStr) % D;
  return {
    module: 'division',
    direction: t('dirLabels.ltr'),
    bannerTip: t('eli5.divLong.story'),
    bannerBadge: `÷ ${fmtNum(D)}`,
    exactAnswer: `Q = ${fmtNum(finalQ)}, R = ${fmtNum(finalR)}`,
    steps,
    renderSvg(stepIdx) {
      const root = getSvgRoot();
      const st = steps[stepIdx];
      const mk = (tag, a) => root.appendChild(svgEl(tag, a));
      const txt = (x, y, str, fill, size, anchor = 'middle') => {
        const e = svgEl('text', { x, y, 'text-anchor': anchor, fill, 'font-size': size, 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
        e.textContent = str; root.appendChild(e); return e;
      };
      // Times-table panel
      mk('rect', { x: 20, y: 20, width: 290, height: 450, rx: 18, fill: '#0f172a', stroke: '#334155', 'stroke-width': 1.8 });
      txt(165, 48, '×1 … ×9', '#38bdf8', 18);
      table.forEach((v, k) => {
        const y = 66 + k * 44;
        const hit = BigInt(k + 1) === st.q;
        const big = v > st.cur;
        mk('rect', { x: 32, y, width: 266, height: 38, rx: 10, fill: hit ? 'rgba(16,185,129,0.25)' : 'rgba(15,23,42,0.6)', stroke: hit ? '#34d399' : '#1e293b', 'stroke-width': hit ? 2.5 : 1 });
        const str = `${fmtNum(D)} × ${k + 1} = ${fmtNum(v)}`;
        txt(165, y + 25, str, hit ? '#6ee7b7' : big ? '#475569' : '#cbd5e1', fitFont(str.length, 240, 17));
      });
      // Digits row
      const n = digits.length;
      const sp = Math.min(80, Math.floor(560 / n));
      const bw = Math.min(60, sp - 6);
      digits.forEach((d, idx) => {
        const cx = 340 + sp / 2 + idx * sp;
        const cur = idx === st.digitIdx;
        const g = svgEl('g', { class: cur ? 'svg-active-digit' : '' });
        g.appendChild(svgEl('rect', { x: cx - bw / 2, y: 40, width: bw, height: 60, rx: 12, fill: cur ? '#1e293b' : idx < st.digitIdx ? '#0b1220' : '#0f172a', stroke: cur ? '#38bdf8' : '#334155', 'stroke-width': cur ? 3 : 1.5 }));
        const tx = svgEl('text', { x: cx, y: 79, 'text-anchor': 'middle', fill: idx <= st.digitIdx ? '#fff' : '#64748b', 'font-size': Math.max(11, Math.floor(bw * 0.55)), 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
        tx.textContent = d; g.appendChild(tx); root.appendChild(g);
      });
      // Working panel
      mk('rect', { x: 330, y: 150, width: 570, height: 130, rx: 18, fill: '#0f172a', stroke: '#475569', 'stroke-width': 2 });
      const l1 = `${fmtNum(st.cur)} ÷ ${fmtNum(D)}  →  ${st.q}`;
      txt(615, 200, l1, '#38bdf8', fitFont(l1.length, 540, 28));
      const l2 = `${fmtNum(st.cur)} − ${fmtNum(st.sub)} = ${fmtNum(st.remOut)}`;
      txt(615, 250, l2, '#fbbf24', fitFont(l2.length, 540, 24));
      // Q / R pills
      mk('rect', { x: 330, y: 320, width: 570, height: 62, rx: 16, fill: 'rgba(16,185,129,0.18)', stroke: '#34d399', 'stroke-width': 2.2 });
      const qs = `Q: ${st.qSnapshot}`;
      txt(615, 360, qs, '#6ee7b7', fitFont(qs.length, 540, 24));
      mk('rect', { x: 330, y: 400, width: 570, height: 62, rx: 16, fill: 'rgba(245,158,11,0.18)', stroke: '#fbbf24', 'stroke-width': 2.2 });
      const rs = `R: ${fmtNum(st.rSnapshot)}`;
      txt(615, 440, rs, '#fde68a', fitFont(rs.length, 540, 24));
    }
  };
}

export function buildDivisionPlan(dividendStr, divisorStr) {
  if (divisorStr.length <= 2) {
    const flag = buildDivisionFlagPlan(dividendStr, divisorStr);
    if (flag) { flag.eli5 = divisorStr.length === 1 ? 'divShort' : 'divFlag'; return flag; }
  }
  const longPlan = buildDivisionLongPlan(dividendStr, divisorStr);
  longPlan.eli5 = 'divLong';
  return longPlan;
}

// =========================================================================
// 5. SQUARES ENGINE (Vedic Duplex / Dvandva + Ending-in-5 Shortcut)
// =========================================================================
export function buildSquaresPlan(rawNum) {
  const digits = rawNum.split('').map(Number);
  const L = digits.length;
  const exactAns = (BigInt(rawNum) ** 2n).toString();

  const slices = [];
  for (let len = 1; len <= L; len++) {
    slices.push({ start: L - len, end: L - 1 });
  }
  for (let start = L - 2; start >= 0; start--) {
    slices.push({ start, end: start });
  }

  const duplexList = [];
  for (let s = 1; s <= L; s++) duplexList.push({ start: L - s, end: L - 1 });
  for (let e = L - 2; e >= 0; e--) duplexList.push({ start: 0, end: e });

  const computedSlices = duplexList.map(sl => {
    const sub = digits.slice(sl.start, sl.end + 1);
    const k = sub.length;
    let val = 0;
    const terms = [];
    for (let i = 0; i < Math.floor(k / 2); i++) {
      const a = sub[i];
      const b = sub[k - 1 - i];
      val += 2 * a * b;
      terms.push(`2(${a}×${b})`);
    }
    if (k % 2 === 1) {
      const m = sub[Math.floor(k / 2)];
      val += m * m;
      terms.push(`${m}²`);
    }
    return { ...sl, subDigits: sub, duplexVal: val, expr: terms.join(' + ') };
  });

  let carry = 0;
  const steps = computedSlices.map((sl, idx) => {
    const total = sl.duplexVal + carry;
    const isLast = idx === computedSlices.length - 1;
    const written = isLast ? total : total % 10;
    const nextCarry = isLast ? 0 : Math.floor(total / 10);
    const labelStr = `D(${sl.subDigits.join('')})`;
    const st = {
      title: t('steps.sqTitle', { lbl: labelStr, val: sl.duplexVal }),
      subtitle: t('steps.sqSub'),
      start: sl.start,
      end: sl.end,
      labelStr,
      duplexVal: sl.duplexVal,
      expr: sl.expr,
      incomingCarry: carry,
      total,
      written,
      outgoingCarry: nextCarry,
      items: [
        { label: labelStr, expr: `${sl.expr} = ${sl.duplexVal}`, color: '#a78bfa' },
        ...(carry > 0 ? [{ label: t('outLabels.carryNext'), expr: `+ ${carry}`, color: '#fbbf24' }] : [])
      ],
      formulaHtml: `<span class="px-2.5 py-0.5 rounded bg-violet-500/20 text-violet-300 font-bold">${labelStr} = ${sl.duplexVal}</span>` +
        (carry > 0 ? `<span>+</span><span class="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">${carry}</span>` : '') +
        `<span>=</span><span class="px-2.5 py-0.5 rounded bg-slate-800 text-white font-extrabold">${total}</span>`,
      outputLabel: t('outLabels.writeDigit'),
      outputValue: String(written),
      auxLabel: t('outLabels.carryNext'),
      auxValue: String(nextCarry)
    };
    carry = nextCarry;
    return st;
  });

  const endsIn5 = rawNum.endsWith('5');
  const pref = BigInt(rawNum.slice(0, -1) || '0');
  const tip = endsIn5
    ? t('tips.sqEnd5', { p: pref, n: pref + 1n })
    : t('tips.sqDuplex');

  return {
    module: 'squares',
    direction: t('dirLabels.rtl'),
    bannerTip: tip,
    bannerBadge: `${L}d² • ${steps.length} Duplexes`,
    exactAnswer: fmtNum(exactAns),
    steps,
    renderSvg(stepIdx) {
      const root = getSvgRoot();
      const st = steps[stepIdx];

      const hdr = svgEl('text', { x: 460, y: 46, 'text-anchor': 'middle', fill: '#e2e8f0', 'font-size': '20', 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
      hdr.textContent = `${fmtNum(rawNum)}²`;
      root.appendChild(hdr);

      const sp = Math.min(130, Math.floor(620 / Math.max(L, 1)));
      const boxW = 78;
      const sx = 460 - ((L - 1) * sp) / 2;

      const bx1 = sx + st.start * sp - boxW / 2 - 10;
      const bx2 = sx + st.end * sp + boxW / 2 + 10;
      const brk = svgEl('g', { class: 'svg-pop-badge' });
      brk.appendChild(svgEl('rect', { x: bx1, y: 92, width: bx2 - bx1, height: 112, rx: 20, fill: 'rgba(167,139,250,0.12)', stroke: '#a78bfa', 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }));
      const bt = svgEl('text', { x: (bx1 + bx2) / 2, y: 114, 'text-anchor': 'middle', fill: '#ddd6fe', 'font-size': '13', 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
      bt.textContent = `${st.labelStr} = ${st.expr}`;
      brk.appendChild(bt);
      root.appendChild(brk);

      digits.forEach((d, i) => {
        const cx = sx + i * sp;
        const inGrp = i >= st.start && i <= st.end;
        const g = svgEl('g', { class: inGrp ? 'svg-active-digit' : '' });
        g.appendChild(svgEl('rect', {
          x: cx - boxW / 2, y: 126, width: boxW, height: 68, rx: 16,
          fill: inGrp ? '#1e293b' : '#0f172a',
          stroke: inGrp ? '#a78bfa' : '#334155', 'stroke-width': inGrp ? 3 : 1.5
        }));
        const tx = svgEl('text', { x: cx, y: 171, 'text-anchor': 'middle', fill: inGrp ? '#fff' : '#64748b', 'font-size': '32', 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
        tx.textContent = d;
        g.appendChild(tx);
        root.appendChild(g);
      });

      const nSlots = steps.length;
      const rSp = Math.min(82, Math.floor(800 / Math.max(nSlots, 1)));
      const rBoxW = Math.min(64, Math.floor(rSp * 0.8));
      const rRightX = 460 + ((nSlots - 1) * rSp) / 2;

      root.appendChild(svgEl('line', { x1: 80, y1: 270, x2: 840, y2: 270, stroke: '#475569', 'stroke-width': 3 }));

      for (let s = 0; s < nSlots; s++) {
        const cx = rRightX - s * rSp;
        const filled = s <= stepIdx;
        const cur = s === stepIdx;
        const val = filled ? steps[s].written : '';
        const sw = (s === nSlots - 1 && filled && val >= 10) ? rBoxW + 14 : rBoxW;
        const g = svgEl('g', { class: cur ? 'svg-pop-badge' : '' });
        g.appendChild(svgEl('rect', {
          x: cx - sw / 2, y: 310, width: sw, height: 64, rx: 14,
          fill: cur ? 'rgba(16,185,129,0.24)' : filled ? '#1e293b' : 'rgba(15,23,42,0.45)',
          stroke: cur ? '#34d399' : filled ? '#475569' : '#1e293b',
          'stroke-width': cur ? 2.8 : 1.5,
          'stroke-dasharray': filled ? 'none' : '4 4'
        }));
        const tx = svgEl('text', { x: cx, y: 352, 'text-anchor': 'middle', fill: cur ? '#6ee7b7' : filled ? '#f8fafc' : '#334155', 'font-size': '24', 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
        tx.textContent = filled ? val : '?';
        g.appendChild(tx);
        root.appendChild(g);
      }
    }
  };
}

// =========================================================================
// 6. SQUARE ROOTS ENGINE (3-Second Perfect Square Trick + Digit Pairing)
// =========================================================================
export function buildSqrtPlan(rawNum, subMode) {
  const n = rawNum.length <= 15 ? Number(rawNum) : 0;
  if (subMode === 'mental3s') {
    const rootVal = Math.round(Math.sqrt(n));
    const targetN = rootVal * rootVal;
    const targetStr = String(targetN).padStart(4, '0');
    const leftBlock = Number(targetStr.slice(0, -2));
    const rightTwo = targetStr.slice(-2);
    const lastDigit = Number(rightTwo[1]);

    const unitMap = { 0: [0], 1: [1, 9], 4: [2, 8], 5: [5], 6: [4, 6], 9: [3, 7] };
    const candidates = unitMap[lastDigit] || [rootVal % 10];
    const tensDig = Math.floor(Math.sqrt(leftBlock));
    const tieThreshold = tensDig * (tensDig + 1);
    const chosenUnit = rootVal % 10;

    const steps = [
      {
        title: t('steps.sqrt1Title', { cands: `{${candidates.join(' / ')}}` }),
        subtitle: `${targetN} → ${lastDigit} ⇒ {${candidates.join(', ')}}`,
        items: [
          { label: t('outLabels.unitDigit'), expr: String(lastDigit), color: '#38bdf8' },
          { label: t('outLabels.unitOptions'), expr: candidates.join(' / '), color: '#a78bfa' }
        ],
        formulaHtml: `<span class="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 font-bold">…${lastDigit}</span><span>→</span><span class="px-2.5 py-0.5 rounded bg-violet-500/20 text-violet-300 font-extrabold">{${candidates.join(', ')}}</span>`,
        outputLabel: t('outLabels.unitOptions'),
        outputValue: candidates.join(' / '),
        auxLabel: t('outLabels.leftBlock'),
        auxValue: String(leftBlock)
      },
      {
        title: t('steps.sqrt2Title', { left: leftBlock, t: tensDig }),
        subtitle: `${tensDig}² = ${tensDig * tensDig} ≤ ${leftBlock} < ${(tensDig + 1) * (tensDig + 1)}`,
        items: [
          { label: t('outLabels.leftBlock'), expr: String(leftBlock), color: '#38bdf8' },
          { label: `${tensDig}² ≤ ${leftBlock}`, expr: `${tensDig * tensDig} ≤ ${leftBlock}`, color: '#34d399' }
        ],
        formulaHtml: `<span class="px-2 py-0.5 rounded bg-slate-800">${tensDig}² (${tensDig * tensDig})</span><span>≤</span><span class="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 font-bold">${leftBlock}</span><span><</span><span class="px-2 py-0.5 rounded bg-slate-800">${tensDig + 1}² (${(tensDig + 1) ** 2})</span>`,
        outputLabel: t('outLabels.tensDigit'),
        outputValue: String(tensDig),
        auxLabel: t('outLabels.candidates'),
        auxValue: candidates.map(c => `${tensDig}${c}`).join(' / ')
      },
      {
        title: t('steps.sqrt3Title', { left: leftBlock, t: tensDig, t1: tensDig + 1, th: tieThreshold }),
        subtitle: `√${targetN} = ${rootVal}`,
        items: [
          { label: `${tensDig} × ${tensDig + 1}`, expr: String(tieThreshold), color: '#fbbf24' },
          { label: t('outLabels.squareRoot'), expr: `${leftBlock} ${leftBlock >= tieThreshold ? '≥' : '<'} ${tieThreshold} → ${rootVal}`, color: '#34d399' }
        ],
        formulaHtml: `<span class="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 font-bold">${leftBlock}</span><span>${leftBlock >= tieThreshold ? '≥' : '<'}</span><span class="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">${tieThreshold}</span><span>→</span><span class="px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-extrabold">√${targetN} = ${rootVal}</span>`,
        outputLabel: t('outLabels.squareRoot'),
        outputValue: String(rootVal),
        auxLabel: t('outLabels.check'),
        auxValue: `${rootVal}² = ${targetN}`
      }
    ];

    return {
      module: 'sqrt',
      direction: t('dirLabels.branch2'),
      bannerTip: t('tips.sqrt3s'),
      bannerBadge: `√${targetN} = ${rootVal}`,
      exactAnswer: String(rootVal),
      steps,
      renderSvg(stepIdx) {
        const root = getSvgRoot();
        root.appendChild(svgEl('rect', { x: 250, y: 42, width: 420, height: 74, rx: 18, fill: '#0f172a', stroke: '#38bdf8', 'stroke-width': 2.5 }));
        const t1 = svgEl('text', { x: 375, y: 89, 'text-anchor': 'middle', fill: '#38bdf8', 'font-size': '34', 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
        t1.textContent = leftBlock;
        root.appendChild(t1);
        root.appendChild(svgEl('line', { x1: 465, y1: 52, x2: 465, y2: 106, stroke: '#fbbf24', 'stroke-width': 2.5, 'stroke-dasharray': '5 4' }));
        const t2 = svgEl('text', { x: 560, y: 89, 'text-anchor': 'middle', fill: '#a78bfa', 'font-size': '34', 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
        t2.textContent = rightTwo;
        root.appendChild(t2);

        root.appendChild(svgEl('line', { x1: 375, y1: 118, x2: 240, y2: 195, stroke: stepIdx >= 1 ? '#34d399' : '#334155', 'stroke-width': 3 }));
        root.appendChild(svgEl('line', { x1: 560, y1: 118, x2: 680, y2: 195, stroke: '#a78bfa', 'stroke-width': 3 }));

        const rBox = svgEl('g', { class: 'svg-pop-badge' });
        rBox.appendChild(svgEl('rect', { x: 530, y: 198, width: 300, height: 84, rx: 16, fill: 'rgba(167,139,250,0.16)', stroke: '#a78bfa', 'stroke-width': 2.2 }));
        const rl = svgEl('text', { x: 680, y: 224, 'text-anchor': 'middle', fill: '#ddd6fe', 'font-size': '11', 'font-weight': '700' });
        rl.textContent = `…${lastDigit}`;
        rBox.appendChild(rl);
        const rv = svgEl('text', { x: 680, y: 262, 'text-anchor': 'middle', fill: '#fff', 'font-size': '26', 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
        rv.textContent = candidates.join('  or  ');
        rBox.appendChild(rv);
        root.appendChild(rBox);

        if (stepIdx >= 1) {
          const lBox = svgEl('g', { class: 'svg-pop-badge' });
          lBox.appendChild(svgEl('rect', { x: 90, y: 198, width: 300, height: 84, rx: 16, fill: 'rgba(52,211,153,0.16)', stroke: '#34d399', 'stroke-width': 2.2 }));
          const ll = svgEl('text', { x: 240, y: 224, 'text-anchor': 'middle', fill: '#6ee7b7', 'font-size': '11', 'font-weight': '700' });
          ll.textContent = `${tensDig}² (${tensDig * tensDig}) ≤ ${leftBlock}`;
          lBox.appendChild(ll);
          const lv = svgEl('text', { x: 240, y: 262, 'text-anchor': 'middle', fill: '#fff', 'font-size': '26', 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
          lv.textContent = `${tensDig}_`;
          lBox.appendChild(lv);
          root.appendChild(lBox);
        }

        if (stepIdx >= 2) {
          const fBox = svgEl('g', { class: 'svg-pop-badge' });
          fBox.appendChild(svgEl('rect', { x: 240, y: 335, width: 440, height: 96, rx: 20, fill: 'rgba(16,185,129,0.22)', stroke: '#34d399', 'stroke-width': 3 }));
          const fl = svgEl('text', { x: 460, y: 365, 'text-anchor': 'middle', fill: '#fde68a', 'font-size': '13', 'font-weight': '700' });
          fl.textContent = `${leftBlock} ${leftBlock >= tieThreshold ? '≥' : '<'} ${tieThreshold} (${tensDig}×${tensDig + 1})`;
          fBox.appendChild(fl);
          const fv = svgEl('text', { x: 460, y: 410, 'text-anchor': 'middle', fill: '#6ee7b7', 'font-size': '34', 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
          fv.textContent = `√${targetN} = ${rootVal}`;
          fBox.appendChild(fv);
          root.appendChild(fBox);
        }
      }
    };
  }

  // Digit-Pairing Ladder Method
  const s = rawNum.length % 2 === 1 ? '0' + rawNum : rawNum;
  const pairs = [];
  for (let i = 0; i < s.length; i += 2) pairs.push(BigInt(s.slice(i, i + 2)));

  let curRoot = 0n;
  let rem = 0n;
  const steps = pairs.map((pairVal, idx) => {
    const dividendBlock = rem * 100n + pairVal;
    const baseDiv = curRoot * 20n;
    let x = 9n;
    while (x > 0n && (baseDiv + x) * x > dividendBlock) x--;
    const trialDivisor = baseDiv + x;
    const subVal = trialDivisor * x;
    rem = dividendBlock - subVal;
    curRoot = curRoot * 10n + x;
    return {
      title: t('steps.sqrtPairTitle', { idx: idx + 1, pair: String(pairVal).padStart(2, '0'), x }),
      subtitle: `(${baseDiv} + ${x}) × ${x} = ${subVal} ≤ ${dividendBlock}`,
      pairVal,
      dividendBlock,
      trialDivisor,
      x,
      subVal,
      remAfter: rem,
      rootSoFar: String(curRoot),
      items: [
        { label: t('outLabels.leftBlock'), expr: String(dividendBlock), color: '#38bdf8' },
        { label: `${trialDivisor} × ${x}`, expr: String(subVal), color: '#a78bfa' },
        { label: t('outLabels.remainder'), expr: `${dividendBlock} − ${subVal} = ${rem}`, color: '#fbbf24' }
      ],
      formulaHtml: `<span class="px-2 py-0.5 rounded bg-violet-500/20 text-violet-300 font-bold">(${baseDiv} + ${x}) × ${x} = ${subVal}</span><span>≤</span><span class="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 font-bold">${dividendBlock}</span>`,
      outputLabel: t('outLabels.rootSoFar'),
      outputValue: String(curRoot),
      auxLabel: t('outLabels.remainder'),
      auxValue: String(rem)
    };
  });

  const exactRoot = curRoot;
  return {
    module: 'sqrt',
    direction: t('dirLabels.pairs'),
    bannerTip: t('tips.sqrtPair', { pairs: pairs.map(p => String(p).padStart(2, '0')).join(' | ') }),
    bannerBadge: `${pairs.length} Pairs`,
    exactAnswer: rem === 0 ? String(exactRoot) : `${exactRoot} (R: ${rem})`,
    steps,
    renderSvg(stepIdx) {
      const root = getSvgRoot();
      const st = steps[stepIdx];

      const nP = pairs.length;
      const sp = Math.min(140, Math.floor(820 / Math.max(nP, 1)));
      const pw = Math.min(96, sp - 8);
      const sx = 460 - ((nP - 1) * sp) / 2;

      pairs.forEach((pv, idx) => {
        const cx = sx + idx * sp;
        const cur = idx === stepIdx;
        const g = svgEl('g', { class: cur ? 'svg-active-digit' : '' });
        g.appendChild(svgEl('rect', { x: cx - pw / 2, y: 58, width: pw, height: 64, rx: 14, fill: cur ? '#1e293b' : '#0f172a', stroke: cur ? '#38bdf8' : '#334155', 'stroke-width': cur ? 3 : 1.5 }));
        const tx = svgEl('text', { x: cx, y: 100, 'text-anchor': 'middle', fill: '#fff', 'font-size': Math.max(10, Math.min(28, Math.floor(pw * 0.34))), 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
        tx.textContent = String(pv).padStart(2, '0');
        g.appendChild(tx);
        root.appendChild(g);
      });

      const box = svgEl('g', { class: 'svg-pop-badge' });
      box.appendChild(svgEl('rect', { x: 160, y: 175, width: 600, height: 235, rx: 22, fill: '#0f172a', stroke: '#475569', 'stroke-width': 2 }));
      const l1 = svgEl('text', { x: 460, y: 225, 'text-anchor': 'middle', fill: '#38bdf8', 'font-size': fitFont(String(st.dividendBlock).length * 3 + 20, 570, 22), 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
      l1.textContent = `${st.dividendBlock}  −  (${st.trialDivisor} × ${st.x} = ${st.subVal})  =  R: ${st.remAfter}`;
      box.appendChild(l1);

      const l2 = svgEl('text', { x: 460, y: 315, 'text-anchor': 'middle', fill: '#6ee7b7', 'font-size': fitFont(st.rootSoFar.length + 4, 570, 34), 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
      l2.textContent = `√ ≈ ${st.rootSoFar}`;
      box.appendChild(l2);
      root.appendChild(box);
    }
  };
}

// =========================================================================
// 7. CUBES & CUBE ROOTS ENGINE (2-Second Cube Root + (a+b)³ Expansion)
// =========================================================================
export function buildCubesPlan(rawNum, subMode) {
  const n = Number(rawNum);
  if (subMode === 'cuberoot') {
    const cRoot = Math.max(10, Math.min(99, Math.round(Math.cbrt(n))));
    const targetCube = cRoot ** 3;
    const targetStr = String(targetCube);
    const last3 = targetStr.slice(-3);
    const leftBlock = Number(targetStr.slice(0, -3));
    const lastDig = Number(last3[2]);
    const flipMap = { 2: 8, 8: 2, 3: 7, 7: 3 };
    const unitDig = flipMap[lastDig] !== undefined ? flipMap[lastDig] : lastDig;
    const tensDig = Math.floor(Math.cbrt(leftBlock));

    const steps = [
      {
        title: t('steps.cubeRoot1Title', { last3, u: unitDig }),
        subtitle: `…${lastDig} → ${unitDig}`,
        items: [
          { label: last3, expr: `…${lastDig}`, color: '#a78bfa' },
          { label: t('outLabels.unitDigit'), expr: String(unitDig), color: '#34d399' }
        ],
        formulaHtml: `<span class="px-2 py-0.5 rounded bg-violet-500/20 text-violet-300 font-bold">…${lastDig}</span><span>→</span><span class="px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-extrabold">${unitDig}</span>`,
        outputLabel: t('outLabels.unitDigit'),
        outputValue: String(unitDig),
        auxLabel: t('outLabels.leftBlock'),
        auxValue: String(leftBlock)
      },
      {
        title: t('steps.cubeRoot2Title', { left: leftBlock, t: tensDig }),
        subtitle: `${tensDig}³ = ${tensDig ** 3} ≤ ${leftBlock} < ${(tensDig + 1) ** 3}`,
        items: [
          { label: t('outLabels.leftBlock'), expr: String(leftBlock), color: '#38bdf8' },
          { label: `${tensDig}³ ≤ ${leftBlock}`, expr: `${tensDig ** 3} ≤ ${leftBlock}`, color: '#34d399' }
        ],
        formulaHtml: `<span class="px-2 py-0.5 rounded bg-slate-800">${tensDig}³ (${tensDig ** 3})</span><span>≤</span><span class="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 font-bold">${leftBlock}</span><span>→</span><span class="px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-extrabold">∛${fmtNum(targetCube)} = ${cRoot}</span>`,
        outputLabel: t('outLabels.cubeRoot'),
        outputValue: String(cRoot),
        auxLabel: t('outLabels.verify'),
        auxValue: `${cRoot}³ = ${fmtNum(targetCube)}`
      }
    ];

    return {
      module: 'cubes',
      direction: t('dirLabels.split3'),
      bannerTip: t('tips.cubeRoot'),
      bannerBadge: `∛${fmtNum(targetCube)} = ${cRoot}`,
      exactAnswer: String(cRoot),
      steps,
      renderSvg(stepIdx) {
        const root = getSvgRoot();
        root.appendChild(svgEl('rect', { x: 220, y: 44, width: 480, height: 74, rx: 18, fill: '#0f172a', stroke: '#38bdf8', 'stroke-width': 2.5 }));
        const t1 = svgEl('text', { x: 350, y: 90, 'text-anchor': 'middle', fill: '#38bdf8', 'font-size': '34', 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
        t1.textContent = leftBlock;
        root.appendChild(t1);
        root.appendChild(svgEl('line', { x1: 465, y1: 54, x2: 465, y2: 108, stroke: '#fbbf24', 'stroke-width': 2.5, 'stroke-dasharray': '5 4' }));
        const t2 = svgEl('text', { x: 580, y: 90, 'text-anchor': 'middle', fill: '#a78bfa', 'font-size': '34', 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
        t2.textContent = last3;
        root.appendChild(t2);

        const uBox = svgEl('g', { class: 'svg-pop-badge' });
        uBox.appendChild(svgEl('rect', { x: 520, y: 175, width: 300, height: 90, rx: 18, fill: 'rgba(167,139,250,0.16)', stroke: '#a78bfa', 'stroke-width': 2.4 }));
        const uv = svgEl('text', { x: 670, y: 232, 'text-anchor': 'middle', fill: '#fff', 'font-size': '34', 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
        uv.textContent = `_${unitDig}`;
        uBox.appendChild(uv);
        root.appendChild(uBox);

        if (stepIdx >= 1) {
          const resBox = svgEl('g', { class: 'svg-pop-badge' });
          resBox.appendChild(svgEl('rect', { x: 100, y: 175, width: 360, height: 90, rx: 18, fill: 'rgba(16,185,129,0.22)', stroke: '#34d399', 'stroke-width': 2.8 }));
          const rv = svgEl('text', { x: 280, y: 232, 'text-anchor': 'middle', fill: '#6ee7b7', 'font-size': '34', 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
          rv.textContent = `∛${fmtNum(targetCube)} = ${cRoot}`;
          resBox.appendChild(rv);
          root.appendChild(resBox);
        }

        for (let d = 1; d <= 9; d++) {
          const bx = 65 + (d - 1) * 90;
          const isFlip = [2, 3, 7, 8].includes(d);
          root.appendChild(svgEl('rect', { x: bx, y: 345, width: 78, height: 56, rx: 12, fill: isFlip ? 'rgba(245,158,11,0.14)' : '#0f172a', stroke: isFlip ? '#fbbf24' : '#334155', 'stroke-width': 1.4 }));
          const ct = svgEl('text', { x: bx + 39, y: 378, 'text-anchor': 'middle', fill: isFlip ? '#fde68a' : '#cbd5e1', 'font-size': '14', 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
          ct.textContent = `${d}³=${d ** 3}`;
          root.appendChild(ct);
        }
      }
    };
  }

  // (a + b)³ 4-Column Expansion
  const twoDig = BigInt(rawNum);
  const a = twoDig / 10n;
  const b = twoDig % 10n;
  const cols = [a ** 3n, 3n * (a ** 2n) * b, 3n * a * (b ** 2n), b ** 3n];
  const labels = ['a³', '3a²b', '3ab²', 'b³'];

  let carry = 0n;
  const steps = [];
  for (let i = 3; i >= 0; i--) {
    const total = cols[i] + carry;
    const isFinal = i === 0;
    const written = isFinal ? total : total % 10n;
    const nextCarry = isFinal ? 0n : total / 10n;
    steps.push({
      title: t('steps.cubeExpTitle', { col: 4 - i, lbl: labels[i], val: cols[i] }),
      subtitle: `${cols[i]} + ${carry} = ${total}`,
      colIdx: i,
      rawCol: cols[i],
      incomingCarry: carry,
      total,
      written,
      outgoingCarry: nextCarry,
      items: [
        { label: labels[i], expr: String(cols[i]), color: '#a78bfa' },
        ...(carry > 0n ? [{ label: t('outLabels.carryNext'), expr: `+ ${carry}`, color: '#fbbf24' }] : [])
      ],
      formulaHtml: `<span class="px-2 py-0.5 rounded bg-violet-500/20 text-violet-300 font-bold">${cols[i]}</span>` +
        (carry > 0n ? `<span>+</span><span class="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">${carry}</span>` : '') +
        `<span>=</span><span class="px-2.5 py-0.5 rounded bg-slate-800 text-white font-extrabold">${total}</span>`,
      outputLabel: t('outLabels.keepDigits'),
      outputValue: String(written),
      auxLabel: t('outLabels.carryLeft'),
      auxValue: String(nextCarry)
    });
    carry = nextCarry;
  }

  const exactCube = (twoDig ** 3n).toString();
  return {
    module: 'cubes',
    direction: t('dirLabels.rtl'),
    bannerTip: t('tips.cubeExp', { n: twoDig }),
    bannerBadge: `${twoDig}³ = ${fmtNum(exactCube)}`,
    exactAnswer: fmtNum(exactCube),
    steps,
    renderSvg(stepIdx) {
      const root = getSvgRoot();
      const st = steps[stepIdx];
      const colCenters = [170, 365, 560, 755];

      const hdr = svgEl('text', { x: 460, y: 44, 'text-anchor': 'middle', fill: '#e2e8f0', 'font-size': '19', 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
      hdr.textContent = `${twoDig}³  (a = ${a}, b = ${b})`;
      root.appendChild(hdr);

      cols.forEach((val, cIdx) => {
        const cx = colCenters[cIdx];
        const isCur = cIdx === st.colIdx;
        const g = svgEl('g', { class: isCur ? 'svg-active-digit' : '' });
        g.appendChild(svgEl('rect', { x: cx - 72, y: 95, width: 144, height: 95, rx: 18, fill: isCur ? '#1e293b' : '#0f172a', stroke: isCur ? '#a78bfa' : '#334155', 'stroke-width': isCur ? 3 : 1.5 }));
        const lbl = svgEl('text', { x: cx, y: 124, 'text-anchor': 'middle', fill: '#94a3b8', 'font-size': '13', 'font-weight': '700', 'font-family': 'JetBrains Mono, monospace' });
        lbl.textContent = labels[cIdx];
        g.appendChild(lbl);
        const vt = svgEl('text', { x: cx, y: 168, 'text-anchor': 'middle', fill: '#fff', 'font-size': fitFont(String(val).length, 132, 30), 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
        vt.textContent = val;
        g.appendChild(vt);
        root.appendChild(g);
      });

      root.appendChild(svgEl('line', { x1: 80, y1: 255, x2: 840, y2: 255, stroke: '#475569', 'stroke-width': 3 }));

      for (let s = 0; s < 4; s++) {
        const cIdx = 3 - s;
        const cx = colCenters[cIdx];
        const filled = s <= stepIdx;
        const cur = s === stepIdx;
        const g = svgEl('g', { class: cur ? 'svg-pop-badge' : '' });
        g.appendChild(svgEl('rect', { x: cx - 64, y: 300, width: 128, height: 74, rx: 16, fill: cur ? 'rgba(16,185,129,0.24)' : filled ? '#1e293b' : 'rgba(15,23,42,0.45)', stroke: cur ? '#34d399' : filled ? '#475569' : '#1e293b', 'stroke-width': cur ? 2.8 : 1.5 }));
        const tx = svgEl('text', { x: cx, y: 348, 'text-anchor': 'middle', fill: cur ? '#6ee7b7' : filled ? '#f8fafc' : '#334155', 'font-size': fitFont(filled ? String(steps[s].written).length : 1, 118, 30), 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
        tx.textContent = filled ? steps[s].written : '?';
        g.appendChild(tx);
        root.appendChild(g);
      }
    }
  };
}

// =========================================================================
// 8. FAST POWERS ENGINE (Binary Exponentiation / Squaring Pipeline)
// =========================================================================
export function buildPowersPlan(baseStr, expStr) {
  const base = BigInt(baseStr);
  const exp = Number(expStr);
  const bits = exp.toString(2).split('').map(Number);
  const exactAns = (base ** BigInt(exp)).toString();

  let acc = 1n;
  let curExp = 0;
  const steps = bits.map((bit, idx) => {
    const prevAcc = acc;
    const squared = prevAcc * prevAcc;
    curExp = curExp * 2;
    if (bit === 1) {
      acc = squared * base;
      curExp += 1;
    } else {
      acc = squared;
    }
    return {
      title: bit === 1
        ? t('steps.pow1Title', { idx: idx + 1, b: baseStr })
        : t('steps.pow0Title', { idx: idx + 1 }),
      subtitle: `${baseStr}^${curExp} = ${fmtNum(acc.toString())}`,
      bitIdx: idx,
      bit,
      prevAcc: prevAcc.toString(),
      squared: squared.toString(),
      newAcc: acc.toString(),
      curExp,
      items: [
        { label: '1. Square', expr: `${fmtNum(prevAcc.toString())}² = ${fmtNum(squared.toString())}`, color: '#38bdf8' },
        ...(bit === 1 ? [{ label: `2. × ${baseStr}`, expr: `${fmtNum(squared.toString())} × ${baseStr} = ${fmtNum(acc.toString())}`, color: '#34d399' }] : [])
      ],
      formulaHtml: bit === 1
        ? `<span class="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 font-bold">(${fmtNum(prevAcc.toString())})²</span><span>×</span><span class="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">${baseStr}</span><span>=</span><span class="px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-extrabold">${fmtNum(acc.toString())}</span>`
        : `<span class="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 font-bold">(${fmtNum(prevAcc.toString())})²</span><span>=</span><span class="px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-extrabold">${fmtNum(acc.toString())}</span>`,
      outputLabel: `${baseStr}^${curExp}`,
      outputValue: fmtNum(acc.toString()),
      auxLabel: t('outLabels.binaryBit'),
      auxValue: bit === 1 ? '1 (Sq + ×)' : '0 (Sq)'
    };
  });

  return {
    module: 'powers',
    direction: t('dirLabels.bits'),
    bannerTip: t('tips.powers', { e: exp, bits: bits.join(''), b: baseStr }),
    bannerBadge: `${exp} = ${bits.join('')}₂`,
    exactAnswer: fmtNum(exactAns),
    steps,
    renderSvg(stepIdx) {
      const root = getSvgRoot();
      const st = steps[stepIdx];

      const nB = bits.length;
      const sp = Math.min(115, Math.floor(680 / Math.max(nB, 1)));
      const sx = 460 - ((nB - 1) * sp) / 2;

      bits.forEach((b, idx) => {
        const cx = sx + idx * sp;
        const cur = idx === stepIdx;
        const g = svgEl('g', { class: cur ? 'svg-active-digit' : '' });
        g.appendChild(svgEl('rect', { x: cx - 34, y: 65, width: 68, height: 64, rx: 14, fill: cur ? (b === 1 ? 'rgba(245,158,11,0.25)' : 'rgba(56,189,248,0.22)') : '#0f172a', stroke: cur ? (b === 1 ? '#fbbf24' : '#38bdf8') : '#334155', 'stroke-width': cur ? 3 : 1.5 }));
        const tx = svgEl('text', { x: cx, y: 108, 'text-anchor': 'middle', fill: '#fff', 'font-size': '30', 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
        tx.textContent = b;
        g.appendChild(tx);
        root.appendChild(g);
      });

      const shortNum = (v) => { const d = v.replace(/,/g, ''); return d.length > 18 ? `${d.slice(0, 6)}…${d.slice(-6)} (${d.length}d)` : v; };
      const drawNode = (cx, title, valStr0, stroke, fill) => {
        const valStr = shortNum(valStr0);
        const g = svgEl('g', { class: 'svg-pop-badge' });
        g.appendChild(svgEl('rect', { x: cx - 125, y: 215, width: 250, height: 115, rx: 20, fill, stroke, 'stroke-width': 2.5 }));
        const tt = svgEl('text', { x: cx, y: 248, 'text-anchor': 'middle', fill: '#94a3b8', 'font-size': '12', 'font-weight': '700' });
        tt.textContent = title;
        g.appendChild(tt);
        const vt = svgEl('text', { x: cx, y: 294, 'text-anchor': 'middle', fill: '#fff', 'font-size': valStr.length > 10 ? '18' : '26', 'font-weight': '800', 'font-family': 'JetBrains Mono, monospace' });
        vt.textContent = valStr;
        g.appendChild(vt);
        root.appendChild(g);
      };

      drawNode(170, 'START', fmtNum(st.prevAcc), '#475569', '#0f172a');
      drawNode(460, 'SQUARE', fmtNum(st.squared), '#38bdf8', 'rgba(56,189,248,0.14)');
      drawNode(750, `${baseStr}^${st.curExp}`, fmtNum(st.newAcc), '#34d399', 'rgba(16,185,129,0.2)');
      root.appendChild(svgEl('line', { x1: 300, y1: 272, x2: 330, y2: 272, stroke: '#38bdf8', 'stroke-width': 3 }));
      root.appendChild(svgEl('line', { x1: 590, y1: 272, x2: 620, y2: 272, stroke: '#34d399', 'stroke-width': 3 }));
    }
  };
}

// Every limit has a reason shown to the user (t('limits.*')). Math has no limit; drawing does.
export const LIMITS = { mult: 20, add: 25, sub: 25, divDividend: 30, divDivisor: 15, sq: 10, sqrt: 40, cubeExpand: 5, powExp: 100, powDigits: 300 };

export function checkInputs(mod, A, B, subMode) {
  const tooLong = (v, max, lbl) => v.length > max ? { key: 'digits', vars: { inp: t('inputs.' + lbl), n: v.length, max } } : null;
  if (mod === 'multiplication') {
    if (A === '0' || B === '0') return { key: 'zero' };
    return tooLong(A, LIMITS.mult, 'Top') || tooLong(B, LIMITS.mult, 'Bottom');
  }
  if (mod === 'addition') {
    if (A === '0' || B === '0') return { key: 'zero' };
    return tooLong(A, LIMITS.add, 'First') || tooLong(B, LIMITS.add, 'Add');
  }
  if (mod === 'subtraction') {
    if (B === '0') return { key: 'zero' };
    const e = tooLong(A, LIMITS.sub, 'From') || tooLong(B, LIMITS.sub, 'Subtract');
    if (e) return e;
    return BigInt(A) < BigInt(B) ? { key: 'subNeg' } : null;
  }
  if (mod === 'division') {
    if (B.length === 1 && Number(B) < 2) return { key: 'divBy' };
    const e = tooLong(A, LIMITS.divDividend, 'Dividend') || tooLong(B, LIMITS.divDivisor, 'Divisor');
    if (e) return e;
    return BigInt(A) < BigInt(B) ? { key: 'divSmall' } : null;
  }
  if (mod === 'squares') {
    if (A === '0') return { key: 'zero' };
    return tooLong(A, LIMITS.sq, 'Number');
  }
  if (mod === 'sqrt') {
    if (A.length < 2) return { key: 'sqSmall' };
    const e = tooLong(A, LIMITS.sqrt, 'Number');
    if (e) return e;
    if (subMode === 'mental3s') {
      const r = Math.round(Math.sqrt(Number(A)));
      if (A.length > 4 || r < 10 || r * r !== Number(A)) return { key: 'sq3s' };
    }
    return null;
  }
  if (mod === 'cubes') {
    if (A.length < 2) return { key: 'cubeNum' };
    if (subMode === 'cuberoot') {
      const r = Math.round(Math.cbrt(Number(A)));
      if (A.length > 6 || r < 10 || r > 99 || r ** 3 !== Number(A)) return { key: 'cube2s' };
      return null;
    }
    return tooLong(A, LIMITS.cubeExpand, 'Number');
  }
  if (mod === 'powers') {
    const e = Number(B);
    if (BigInt(A) < 2n) return { key: 'powBase' };
    if (!Number.isInteger(e) || e < 2 || e > LIMITS.powExp) return { key: 'powExp', vars: { max: LIMITS.powExp } };
    const n = (BigInt(A) ** BigInt(e)).toString().length;
    return n > LIMITS.powDigits ? { key: 'powHuge', vars: { n, max: LIMITS.powDigits } } : null;
  }
  return null;
}
