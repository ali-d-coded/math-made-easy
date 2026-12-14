import { allow } from '@/lib/limit';
import { toProfile } from '@/lib/profile';
import { readProfile, verifyUser, writeProfile } from '@/lib/store';

export const dynamic = 'force-dynamic';

const fail = (status, error) => Response.json({ error }, { status });

async function handle(request, action) {
  const uid = await verifyUser(request);
  if (!uid) return fail(401, 'sign in');
  if (!allow(`me:${uid}`)) return fail(429, 'slow down');
  try {
    return await action(uid);
  } catch (e) {
    console.error(e);
    return fail(503, 'unavailable');
  }
}

export const GET = (request) => handle(request, async (uid) => Response.json({ profile: await readProfile(uid) }));

export const PUT = (request) =>
  handle(request, async (uid) => {
    const text = await request.text();
    let profile = null;
    try {
      if (text.length <= 500) profile = toProfile(JSON.parse(text));
    } catch {}
    if (!profile) return fail(400, 'invalid profile');
    await writeProfile(uid, profile);
    return Response.json({ ok: true });
  });
