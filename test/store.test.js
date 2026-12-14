// Runs against the Firestore emulator: npm run test:firestore
import test from 'node:test';
import assert from 'node:assert/strict';
import { addScore } from '../lib/scores.js';
import { allow } from '../lib/limit.js';

const skip = !process.env.FIRESTORE_EMULATOR_HOST && 'needs the Firestore emulator';

test('flood guard', () => {
  for (let i = 0; i < 3; i++) assert.ok(allow('a', 3, 1000, 0));
  assert.equal(allow('a', 3, 1000, 1), false);
  assert.ok(allow('a', 3, 1000, 2000));
});

test('Firestore keeps the fastest times and skips needless reads and writes', { skip }, async () => {
  const { readBoards, updateBoard } = await import('../lib/store.js');
  const { getFirestore } = await import('firebase-admin/firestore');
  const post = (topic, name, ms) => updateBoard(topic, (list) => addScore(list, { name, ms, q: 'q', at: 1 }));

  await Promise.all(Array.from({ length: 12 }, (_, i) => post('squares', `p${i}`, 1000 + i)));
  await post('addition', 'അനു', 900);

  const ref = getFirestore().doc('leaderboard/boards');
  const saved = await ref.get();
  assert.equal(saved.data().squares.length, 10);
  assert.equal(saved.data().addition[0].name, 'അനു');
  assert.equal((await readBoards()).squares[0].name, 'p0');

  assert.equal((await post('squares', 'slow', 5000)).improved, false);
  assert.equal((await ref.get()).updateTime.isEqual(saved.updateTime), true);
});
