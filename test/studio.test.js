// Every preset, random input and practice problem, in all nine languages: right answer, every step draws.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MODULE_CONFIGS } from '../lib/engine.js';
import { buildPlan, defaultRequest, lessonKey, randomValues } from '../lib/studio.js';
import { generatePracticeProblem } from '../lib/practice.js';
import { studioState, get } from '../lib/runtime.js';

const node = () => ({ setAttribute() {}, appendChild(c) { return c; }, set innerHTML(v) {}, style: { setProperty() {} } });
globalThis.document = { createElementNS: node };
studioState.svgRoot = node();

function check(mod, req) {
  const { plan, mode, error } = buildPlan(mod, req);
  assert.ifError(error);
  for (let i = 0; i < plan.steps.length; i++) plan.renderSvg(i);
  assert.ok(get(`eli5.${lessonKey(mod, mode, plan)}`), `lesson for ${mod}`);

  const [a, b] = req.vals.map((v) => BigInt(v));
  const answer = String(plan.exactAnswer).replace(/,/g, '');
  const has = (n) => assert.ok(answer.includes(String(n)), `${mod} ${req.vals}: got "${answer}", want ${n}`);
  if (mod === 'multiplication') has(a * b);
  if (mod === 'addition') has(a + b);
  if (mod === 'subtraction') has(a - b);
  if (mod === 'division') has(a / b);
  if (mod === 'squares') has(a * a);
  if (mod === 'powers') has(a ** b);
  if (mod === 'sqrt') has(Math.floor(Math.sqrt(Number(a))));
  if (mod === 'cubes') has(mode === 'expand' ? a ** 3n : Math.round(Math.cbrt(Number(a))));
}

for (const lang of ['en', 'ml', 'ta', 'hi', 'te', 'kn', 'ar', 'es', 'fr']) {
  test(`all modules in ${lang}`, () => {
    studioState.dict = JSON.parse(readFileSync(new URL(`../lib/i18n/${lang}.json`, import.meta.url)));
    for (const [mod, cfg] of Object.entries(MODULE_CONFIGS)) {
      check(mod, defaultRequest(mod));
      for (const p of cfg.presets) check(mod, { vals: p.vals, mode: p.mode ?? defaultRequest(mod).mode });
      for (const mode of cfg.subModes?.map((s) => s.id) ?? ['default']) {
        for (let i = 0; i < 25; i++) check(mod, { vals: randomValues(mod, mode), mode });
      }
    }
  });
}

test('practice problems animate', () => {
  for (const mod of Object.keys(MODULE_CONFIGS)) {
    for (let i = 0; i < 100; i++) {
      const p = generatePracticeProblem(mod);
      check(mod, { vals: p.animArgs, mode: p.animSubMode });
    }
  }
});

test('bad input is rejected', () => {
  assert.ok(buildPlan('division', { vals: ['10', '0'], mode: 'default' }).error);
  assert.ok(buildPlan('subtraction', { vals: ['5', '9'], mode: 'chunk' }).error);
  assert.ok(buildPlan('powers', { vals: ['99', '101'], mode: 'default' }).error);
  assert.equal(buildPlan('subtraction', { vals: ['500', '9'], mode: 'vedic910' }).mode, 'chunk');
});
