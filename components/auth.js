'use client';
import { createContext, useContext, useEffect, useRef, useState } from 'react';

// These are public identifiers, not secrets. Without them the app simply has no sign-in.
const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
};
const emulator = process.env.NEXT_PUBLIC_AUTH_EMULATOR;
export const authEnabled = Boolean(config.apiKey);

// Saves that must finish while we still hold a token.
export const beforeSignOut = new Set();

// The Firebase SDK is loaded after the page, so it never slows the first paint.
async function load() {
  const [{ initializeApp, getApps }, sdk] = await Promise.all([import('firebase/app'), import('firebase/auth')]);
  const auth = sdk.getAuth(getApps()[0] ?? initializeApp(config));
  if (emulator && !auth.emulatorConfig) sdk.connectAuthEmulator(auth, emulator, { disableWarnings: true });
  return { auth, sdk };
}

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined); // undefined until Firebase has restored the session
  const [failed, setFailed] = useState(false);
  const firebase = useRef(null);

  useEffect(() => {
    if (!authEnabled) return setUser(null);
    let stop;
    load().then((f) => {
      firebase.current = f;
      stop = f.sdk.onAuthStateChanged(f.auth, setUser);
    }, () => setUser(null));
    return () => stop?.();
  }, []);

  // No awaits before the popup, or the browser blocks it.
  function signIn() {
    const f = firebase.current;
    if (!f) return;
    setFailed(false);
    f.sdk.signInWithPopup(f.auth, new f.sdk.GoogleAuthProvider()).catch((e) => {
      if (!['auth/popup-closed-by-user', 'auth/cancelled-popup-request'].includes(e.code)) setFailed(true);
    });
  }

  async function signOut() {
    const done = await Promise.all([...beforeSignOut].map((save) => save()));
    // Clear this account's numbers from a shared computer, unless some never reached the account.
    if (done.every(Boolean)) {
      try {
        localStorage.removeItem('mathStats');
        localStorage.removeItem('mathName');
      } catch {}
    }
    await firebase.current?.sdk.signOut(firebase.current.auth);
  }

  const authHeader = async () => (user ? { authorization: `Bearer ${await user.getIdToken()}` } : {});

  return <Ctx.Provider value={{ user, failed, signIn, signOut, authHeader }}>{children}</Ctx.Provider>;
}
