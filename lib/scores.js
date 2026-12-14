// Shared leaderboard rules, used by the server, the pages and the tests.
export const KEEP = 10;

const nines = (e) => e >= 5 && e <= 9;
const within = (n, a, b) => Number.isInteger(n) && n >= a && n <= b;

// Each rule accepts only what practice can actually ask, and works out the answer itself.
const RULES = {
  multiplication: ([a, b]) => within(a, 12, 98) && within(b, 12, 98) && [`${a} × ${b}`, a * b],
  addition: ([a, b]) => within(a, 240, 890) && within(b, 135, 685) && [`${a} + ${b}`, a + b],
  subtraction: ([a, b]) => a === 10000 && within(b, 1234, 8765) && [`10,000 − ${fmt(b)}`, a - b],
  division: ([a, b]) => within(b, 21, 43) && within(a / b, 24, 68) && [`${fmt(a)} ÷ ${b}`, a / b],
  squares: ([a]) => within(a, 25, 95) && a % 10 === 5 && [`${a}²`, a * a],
  sqrt: ([a]) => within(Math.sqrt(a), 22, 88) && [`√${fmt(a)}`, Math.sqrt(a)],
  cubes: ([a]) => within(Math.cbrt(a), 22, 78) && [`∛${fmt(a)}`, Math.cbrt(a)],
  powers: ([b, e]) => within(b, 2, 5) && nines(e) && [`${b}^${e}`, b ** e],
};

export const TOPIC_IDS = Object.keys(RULES);

const fmt = (n) => n.toLocaleString('en-US');

export function cleanName(raw) {
  const name = String(raw ?? '').normalize('NFC').trim().replace(/\s+/g, ' ');
  // Letters of any script (with their marks and joiners), digits and a little punctuation.
  return /^[\p{L}\p{M}\p{N}\u200C\u200D _.-]{1,20}$/u.test(name) && /[\p{L}\p{N}]/u.test(name) ? name : null;
}

// Turns a request body into a leaderboard entry, or null if anything is off.
export function toEntry(body) {
  const { topic, args, answer, ms } = body ?? {};
  const name = cleanName(body?.name);
  if (!name || !Object.hasOwn(RULES, topic) || !Array.isArray(args)) return null;
  if (!within(ms, 300, 600_000)) return null; // under 0.3s is not a human reading and typing
  const solved = RULES[topic](args.map(Number));
  if (!solved || String(answer) !== String(solved[1])) return null;
  return { topic, entry: { name, ms, q: `${solved[0]} = ${fmt(solved[1])}`, at: Date.now() } };
}

const fastest = (list) => [...list].sort((a, b) => a.ms - b.ms).slice(0, KEEP);

// One row per player in each topic: their best. Accounts carry an id, so a guest
// typing the same name can't replace their row.
const player = (e) => e.id ?? `name:${e.name.toLowerCase()}`;
export function addScore(list, entry) {
  const same = (e) => player(e) === player(entry);
  const old = list.find(same);
  if (old && old.ms <= entry.ms) return { list, improved: false, rank: list.indexOf(old) + 1 };
  const next = fastest([...list.filter((e) => !same(e)), entry]);
  return { list: next, improved: next.includes(entry), rank: next.indexOf(entry) + 1 };
}

export const overall = (boards) =>
  fastest(Object.entries(boards).flatMap(([topic, list]) => list.map((e) => ({ ...e, topic }))));

export const seconds = (ms) => `${(ms / 1000).toFixed(2)}s`;
