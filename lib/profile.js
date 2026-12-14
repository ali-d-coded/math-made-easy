// A player's saved stats: what the server accepts and which copy the browser keeps.
import { cleanName } from './scores.js';

export const EMPTY = { streak: 0, solved: 0, attempts: 0 };

const count = (n) => Number.isInteger(n) && n >= 0 && n <= 1_000_000;

export function toProfile(body) {
  const { streak, solved, attempts } = body ?? {};
  if (![streak, solved, attempts].every(count) || streak > solved || solved > attempts) return null;
  return { streak, solved, attempts, name: cleanName(body.name) ?? '' };
}

// local: what this browser has ({...stats, name, uid?}); cloud: the account's saved copy, if any.
export function pickProfile(local, cloud, uid) {
  const mine = local.uid === uid;
  // Unsaved progress of this same account wins over an older saved copy.
  if (cloud && !(mine && local.attempts > cloud.attempts)) return { ...EMPTY, name: '', ...cloud };
  // A first sign-in takes over what was played as a guest, never another account's numbers.
  const { streak, solved, attempts, name } = !local.uid || mine ? local : { ...EMPTY, name: '' };
  return { streak, solved, attempts, name };
}
