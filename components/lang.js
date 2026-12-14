'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import { studioState, t, get, en } from '@/lib/runtime';

export const LANGUAGES = {
  en: 'English', ml: 'മലയാളം', ta: 'தமிழ்', hi: 'हिन्दी', te: 'తెలుగు',
  kn: 'ಕನ್ನಡ', ar: 'العربية', es: 'Español', fr: 'Français',
};

// Module names in the dictionaries carry a "1. " prefix.
export const moduleName = (id) => t(`modules.${id}`).replace(/^\d+\.\s*/, '');

const Ctx = createContext(null);
export const useLang = () => useContext(Ctx);

export function LangProvider({ children }) {
  const [lang, setLang] = useState('en');

  // Each non-English dictionary is its own chunk, fetched only when picked.
  async function change(code) {
    if (!LANGUAGES[code]) return;
    const dict = code === 'en' ? en : (await import(`@/lib/i18n/${code}.json`)).default;
    Object.assign(studioState, { lang: code, dict });
    document.documentElement.lang = code;
    document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
    try { localStorage.setItem('fastMathLang', code); } catch {}
    setLang(code);
  }

  useEffect(() => {
    let saved;
    try { saved = localStorage.getItem('fastMathLang'); } catch {}
    if (saved && saved !== 'en') change(saved);
  }, []);

  return <Ctx.Provider value={{ lang, setLang: change, t, get }}>{children}</Ctx.Provider>;
}
