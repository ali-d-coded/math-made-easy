import test from 'node:test';
import assert from 'node:assert/strict';
import { pickProfile, toProfile } from '../lib/profile.js';
import { addScore } from '../lib/scores.js';

const stats = (attempts, extra) => ({ streak: 0, solved: attempts, attempts, name: 'a', ...extra });

test('accepts only sensible stats', () => {
  assert.deepEqual(toProfile(stats(3, { name: '<b>', extra: 1 })), { streak: 0, solved: 3, attempts: 3, name: '' });
  for (const bad of [null, stats(-1), stats(1.5), stats(1, { solved: 2 }), stats(1, { streak: 9 })]) {
    assert.equal(toProfile(bad), null);
  }
});

test('which copy survives sign-in', () => {
  assert.equal(pickProfile(stats(9), stats(2), 'u').attempts, 2); // saved account beats guest play
  assert.equal(pickProfile(stats(9, { uid: 'u' }), stats(2), 'u').attempts, 9); // unsaved progress
  assert.equal(pickProfile(stats(5), null, 'u').attempts, 5); // first sign-in adopts guest play
  assert.equal(pickProfile(stats(5, { uid: 'other' }), null, 'u').attempts, 0); // never someone else's
});

test('a guest cannot replace an account row by using its name', () => {
  const list = addScore([], { name: 'Anu', id: 'x1', ms: 2000 }).list;
  assert.equal(addScore(list, { name: 'Anu', ms: 900 }).list.length, 2);
  assert.equal(addScore(list, { name: 'Renamed', id: 'x1', ms: 900 }).list.length, 1);
});
