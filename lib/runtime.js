// The three things the ported engines need from the outside: translations, settings and an SVG root.
import en from './i18n/en.json' with { type: 'json' };

export { en };
export const studioState = { lang: 'en', speed: 1, dict: en, svgRoot: null };

const lookup = (dict, path) => path.split('.').reduce((o, k) => o?.[k], dict);

export const get = (path) => lookup(studioState.dict, path) ?? lookup(en, path);

export function t(path, vars = {}) {
  let str = String(get(path) ?? path);
  for (const [k, v] of Object.entries(vars)) str = str.replaceAll(`{${k}}`, String(v));
  return str;
}

export function getSvgRoot() {
  studioState.svgRoot.innerHTML = '';
  return studioState.svgRoot;
}
