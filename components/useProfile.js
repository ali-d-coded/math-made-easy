'use client';
import { useEffect, useRef, useState } from 'react';
import { EMPTY, pickProfile, toProfile } from '@/lib/profile';
import { beforeSignOut, useAuth } from './auth';

// One save at most every 20s while playing, to stay well inside the free write quota.
const SAVE_AFTER = 20_000;

const readLocal = () => {
  const local = { ...EMPTY, name: '' };
  try {
    Object.assign(local, JSON.parse(localStorage.getItem('mathStats')));
    local.name = localStorage.getItem('mathName') ?? '';
  } catch {}
  return local;
};

const writeLocal = ({ name, ...stats }) => {
  try {
    localStorage.setItem('mathStats', JSON.stringify(stats));
    localStorage.setItem('mathName', name);
  } catch {}
};

// Stats and player name: kept in this browser, and in the account when signed in.
export default function useProfile() {
  const { user, authHeader } = useAuth();
  const [profile, setProfile] = useState({ ...EMPTY, name: '' });
  const [saved, setSaved] = useState(false); // the account copy is loaded and syncing
  const latest = useRef(profile);
  const account = useRef(null); // { uid, header } once it is safe to write to it
  const timer = useRef(null);
  const dirty = useRef(false); // changes the account doesn't have yet

  function show(next) {
    latest.current = next;
    setProfile(next);
    writeLocal(next);
  }

  // Resolves false if the account may be missing changes.
  async function push() {
    clearTimeout(timer.current);
    timer.current = null;
    if (!dirty.current) return true;
    const to = account.current;
    const body = toProfile(latest.current);
    if (!to || !body) return false;
    dirty.current = false;
    try {
      const res = await fetch('/api/me', {
        method: 'PUT',
        keepalive: true,
        headers: { 'content-type': 'application/json', ...(await to.header()) },
        body: JSON.stringify(body),
      });
      if (res.ok) return true;
    } catch {} // the browser copy is still there and wins next time if it is ahead
    dirty.current = true;
    return false;
  }

  function schedule() {
    dirty.current = true;
    timer.current ??= setTimeout(push, SAVE_AFTER);
  }

  function update(change) {
    show({ ...latest.current, ...change });
    if (account.current) schedule();
  }

  useEffect(() => {
    if (user === undefined) return;
    const local = readLocal();
    account.current = null;
    setSaved(false);
    if (!user) return show(local);
    let gone = false;
    (async () => {
      try {
        const res = await fetch('/api/me', { headers: await authHeader() });
        if (!res.ok || gone) return;
        const { profile: cloud } = await res.json();
        const next = { ...pickProfile(readLocal(), cloud, user.uid), uid: user.uid };
        show(next);
        account.current = { uid: user.uid, header: authHeader };
        setSaved(true);
        if (!cloud || next.attempts !== cloud.attempts) schedule();
      } catch {}
    })();
    return () => { gone = true; };
  }, [user]);

  useEffect(() => {
    const onHide = () => document.visibilityState === 'hidden' && push();
    document.addEventListener('visibilitychange', onHide);
    beforeSignOut.add(push);
    return () => {
      push();
      document.removeEventListener('visibilitychange', onHide);
      beforeSignOut.delete(push);
    };
  }, []);

  return { profile, update, saved };
}
