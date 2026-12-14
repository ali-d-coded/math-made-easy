import { allow } from '@/lib/limit';
import { addScore, toEntry } from '@/lib/scores';
import { readBoards, updateBoard, verifyUser } from '@/lib/store';
import { createHash } from 'node:crypto';

export const dynamic = 'force-dynamic';

const fail = (status, error) => Response.json({ error }, { status });

export async function GET() {
  try {
    return Response.json({ boards: await readBoards() });
  } catch (e) {
    console.error(e);
    return fail(503, 'unavailable');
  }
}

export async function POST(request) {
  // Requiring JSON stops other sites from posting here with a plain form.
  if (!request.headers.get('content-type')?.startsWith('application/json')) return fail(415, 'json only');
  // The last address is the one your reverse proxy saw; earlier ones can be faked by the caller.
  const ip = request.headers.get('x-forwarded-for')?.split(',').pop().trim() ?? 'local';
  if (!allow(ip)) return fail(429, 'slow down');
  const text = await request.text();
  if (text.length > 1000) return fail(413, 'too large');
  let scored;
  try {
    scored = toEntry(JSON.parse(text));
  } catch {
    scored = null;
  }
  if (!scored) return fail(400, 'invalid score');
  if (request.headers.has('authorization')) {
    const uid = await verifyUser(request);
    if (!uid) return fail(401, 'sign in again');
    // Published with the board, so store a fingerprint rather than the account id itself.
    scored.entry.id = createHash('sha256').update(uid).digest('hex').slice(0, 16);
  }
  try {
    const { rank, improved } = await updateBoard(scored.topic, (list) => addScore(list, scored.entry));
    return Response.json({ rank, improved });
  } catch (e) {
    console.error(e);
    return fail(503, 'unavailable');
  }
}
