// Server only. Cloud Firestore when configured, otherwise a JSON file for local development.
//
// Built to stay inside the free (Spark) quota of 50,000 reads and 20,000 writes a day:
//  - all boards live in ONE document, so showing the leaderboard costs one read;
//  - that read is cached, so it happens at most once a minute, however many visitors;
//  - a time too slow to make a board is turned away from the cache, without touching the database.
import { getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';

export const TTL_MS = 60_000;

const useFirestore = () => Boolean(process.env.GOOGLE_APPLICATION_CREDENTIALS || process.env.FIRESTORE_EMULATOR_HOST);

// Picks up the service account key file named by GOOGLE_APPLICATION_CREDENTIALS.
const app = () => getApps()[0] ?? initializeApp();
const db = () => getFirestore(app());
const doc = () => db().doc('leaderboard/boards');

// The signed-in player's id, or null if the token is missing, forged or expired.
export async function verifyUser(request) {
  const token = request.headers.get('authorization')?.match(/^Bearer (.+)$/)?.[1];
  if (!token) return null;
  try {
    return (await getAuth(app()).verifyIdToken(token)).uid;
  } catch (e) {
    console.error(e.code ?? e);
    return null;
  }
}

export const readProfile = async (uid) => (await db().doc(`users/${uid}`).get()).data() ?? null;
export const writeProfile = (uid, profile) => db().doc(`users/${uid}`).set(profile);

function file() {
  // A deployed server without Firebase settings must fail loudly, not show an empty board.
  if (process.env.NODE_ENV === 'production' && !process.env.SCORES_FILE) {
    throw new Error('GOOGLE_APPLICATION_CREDENTIALS is not set');
  }
  return /* turbopackIgnore: true */ process.env.SCORES_FILE || path.join(/* turbopackIgnore: true */ process.cwd(), '.data', 'scores.json');
}

async function load() {
  if (useFirestore()) return (await doc().get()).data() ?? {};
  try {
    return JSON.parse(await readFile(file(), 'utf8'));
  } catch (e) {
    if (e.code === 'ENOENT') return {};
    throw e; // never overwrite a file we could not read
  }
}

let cache; // { at, boards: Promise }

export async function readBoards() {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.boards;
  const stale = cache?.boards;
  // Caching the promise means simultaneous visitors share one read.
  const boards = load().catch((e) => {
    if (!stale) { cache = undefined; throw e; }
    console.error(e); // e.g. quota used up: keep showing what we last had
    return stale;
  });
  cache = { at: Date.now(), boards };
  return boards;
}

let queue = Promise.resolve();

// `change(list)` returns { list, improved, ...result }. Safe against two players finishing at once.
export async function updateBoard(topic, change) {
  // Boards only ever get faster, so "not good enough" from a cached copy is still true.
  const early = change((await readBoards())[topic] ?? []);
  if (!early.improved) return early;

  if (useFirestore()) {
    const ref = doc();
    const { result, boards } = await ref.firestore.runTransaction(async (tx) => {
      const boards = (await tx.get(ref)).data() ?? {};
      const result = change(boards[topic] ?? []);
      if (result.improved) tx.set(ref, { [topic]: result.list }, { merge: true });
      return { result, boards: { ...boards, [topic]: result.list } };
    });
    cache = { at: Date.now(), boards: Promise.resolve(boards) };
    return result;
  }

  const job = queue.then(async () => {
    const boards = await load();
    const result = change(boards[topic] ?? []);
    const next = { ...boards, [topic]: result.list };
    await mkdir(path.dirname(file()), { recursive: true });
    await writeFile(`${file()}.tmp`, JSON.stringify(next));
    await rename(`${file()}.tmp`, file());
    cache = { at: Date.now(), boards: Promise.resolve(next) };
    return result;
  });
  queue = job.catch(() => {});
  return job;
}
