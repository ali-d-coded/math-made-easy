// Pure studio logic shared by the pages and the tests.
import {
  buildMultiplicationPlan, buildAdditionPlan, buildSubtractionPlan, buildDivisionPlan,
  buildSquaresPlan, buildSqrtPlan, buildCubesPlan, buildPowersPlan, checkInputs, MODULE_CONFIGS,
} from './engine.js';
import { randInt } from './practice.js';
import { t } from './runtime.js';

const clean = (v) => String(v ?? '').replace(/[^0-9]/g, '').replace(/^0+/, '') || '0';

export const defaultRequest = (mod) => ({
  vals: MODULE_CONFIGS[mod].inputs.map((i) => i.defaultVal),
  mode: MODULE_CONFIGS[mod].subModes?.[0].id ?? 'default',
});

// Returns { plan, mode, note } or { error }. `note` explains an automatic method switch.
export function buildPlan(mod, { vals, mode }, skipGhost = true) {
  const A = clean(vals[0]);
  const B = clean(vals[1]);
  const bad = checkInputs(mod, A, B, mode);
  if (bad) return { error: t('limits.' + bad.key, bad.vars) };
  let note = null;
  if (mod === 'subtraction' && mode === 'vedic910' && !/^10*$/.test(A)) {
    mode = 'chunk';
    note = t('limits.sub910');
  }
  const plan = {
    multiplication: () => buildMultiplicationPlan(A, B, skipGhost),
    addition: () => buildAdditionPlan(A, B),
    subtraction: () => buildSubtractionPlan(A, B, mode),
    division: () => buildDivisionPlan(A, B),
    squares: () => buildSquaresPlan(A),
    sqrt: () => buildSqrtPlan(A, mode),
    cubes: () => buildCubesPlan(A, mode),
    powers: () => buildPowersPlan(A, String(Number(B))),
  }[mod]();
  return { plan, mode, note };
}

export function randomValues(mod, mode) {
  const r = (a, b) => String(randInt(a, b));
  switch (mod) {
    case 'multiplication': return [r(123, 9876), r(23, 876)];
    case 'addition': return [r(1250, 8950), r(1120, 6890)];
    case 'subtraction': return mode === 'vedic910' ? ['10000', r(1234, 8976)] : [r(5400, 9800), r(1250, 4890)];
    case 'division': return [r(1150, 8950), r(21, 48)];
    case 'squares': return [r(23, 98)];
    case 'sqrt': return [String((mode === 'mental3s' ? randInt(22, 94) : randInt(112, 345)) ** 2)];
    case 'cubes': return mode === 'cuberoot' ? [String(randInt(21, 89) ** 3)] : [r(14, 56)];
    default: return [r(2, 6), r(7, 14)];
  }
}

export function lessonKey(mod, mode, plan) {
  if (plan?.eli5) return plan.eli5;
  return {
    multiplication: 'mult', addition: 'add', squares: 'sq', powers: 'powers',
    subtraction: mode === 'chunk' ? 'subChunk' : 'subNikhilam',
    sqrt: mode === 'pairing' ? 'sqrtPair' : 'sqrt3s',
    cubes: mode === 'expand' ? 'cubeExpand' : 'cubeRoot',
  }[mod];
}
