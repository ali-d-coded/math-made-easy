import test from 'node:test';
import assert from 'node:assert/strict';
import { addScore, cleanName, overall, toEntry, KEEP, TOPIC_IDS } from '../lib/scores.js';
import { generatePracticeProblem } from '../lib/practice.js';

const post = (p, extra) => toEntry({ name: 'Anu', topic: p.topicId, args: p.animArgs, answer: p.answer, ms: 2000, ...extra });

test('accepts every problem practice can ask, and nothing tampered', () => {
  for (const topic of TOPIC_IDS) {
    for (let i = 0; i < 2000; i++) {
      const p = generatePracticeProblem(topic);
      assert.ok(post(p), `${topic} ${p.animArgs}`);
    }
    const p = generatePracticeProblem(topic);
    assert.equal(post(p, { answer: p.answer + '1' }), null);
    assert.equal(post(p, { ms: 100 }), null);
    assert.equal(post(p, { args: ['1', '1'] }), null);
  }
  assert.equal(toEntry({ name: 'x', topic: '__proto__', args: [], answer: '', ms: 1000 }), null);
  assert.equal(toEntry(null), null);
});

test('names', () => {
  assert.equal(cleanName('  Anu   K '), 'Anu K');
  assert.equal(cleanName('അനു'), 'അനു');
  for (const bad of ['', '   ', '...', '<b>x</b>', 'a'.repeat(21)]) assert.equal(cleanName(bad), null);
});

test('one best per player, fastest first', () => {
  let list = [];
  for (let i = 15; i > 0; i--) list = addScore(list, { name: `p${i}`, ms: i * 100 }).list;
  assert.equal(list.length, KEEP);
  assert.equal(addScore(list, { name: 'P1', ms: 900 }).improved, false);
  const better = addScore(list, { name: 'P2', ms: 50 });
  assert.deepEqual([better.rank, better.improved, better.list.length], [1, true, KEEP]);
  assert.equal(addScore(list, { name: 'slow', ms: 9999 }).rank, 0);
  assert.equal(overall({ a: list, b: better.list })[0].topic, 'b');
});
