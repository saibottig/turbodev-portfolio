import de from './de.json';
import en from './en.json';

export const languages = { de: 'Deutsch', en: 'English' } as const;
export type Lang = keyof typeof languages;
export const defaultLang: Lang = 'de';

const dictionaries = { de, en } as const;

export type Dictionary = typeof de;

/** Base URL with a guaranteed trailing slash, e.g. "/turbodev-portfolio/" or "/". */
const BASE = import.meta.env.BASE_URL.endsWith('/')
  ? import.meta.env.BASE_URL
  : import.meta.env.BASE_URL + '/';

/** Prefix a site-absolute path ("/en/projects/x") with the configured base. */
export function withBase(path: string): string {
  return BASE + path.replace(/^\//, '');
}

/** Determine the language from a request URL, accounting for the base path. */
export function getLangFromUrl(url: URL): Lang {
  const path = url.pathname.startsWith(BASE) ? url.pathname.slice(BASE.length) : url.pathname.replace(/^\//, '');
  const [first] = path.split('/');
  if (first in languages) return first as Lang;
  return defaultLang;
}

/** Full dictionary for a language. */
export function getDictionary(lang: Lang): Dictionary {
  return dictionaries[lang];
}

/**
 * Dot-path translation lookup, e.g. t('hero.pitch').
 * Falls back to the default language, then to the key itself.
 */
export function useTranslations(lang: Lang) {
  return function t(key: string): string {
    const resolve = (dict: unknown): unknown =>
      key.split('.').reduce<unknown>(
        (node, part) => (node && typeof node === 'object' ? (node as Record<string, unknown>)[part] : undefined),
        dict,
      );
    const value = resolve(dictionaries[lang]) ?? resolve(dictionaries[defaultLang]);
    return typeof value === 'string' ? value : key;
  };
}

/** Same as useTranslations but for array values (e.g. skill item lists). */
export function useTranslationList(lang: Lang) {
  return function tl(key: string): string[] {
    const resolve = (dict: unknown): unknown =>
      key.split('.').reduce<unknown>(
        (node, part) => (node && typeof node === 'object' ? (node as Record<string, unknown>)[part] : undefined),
        dict,
      );
    const value = resolve(dictionaries[lang]) ?? resolve(dictionaries[defaultLang]);
    return Array.isArray(value) ? value : [];
  };
}

/**
 * Canonical (language-neutral) route ids mapped to their localized paths.
 * Used by the language toggle to keep the visitor on the equivalent page.
 */
export const routes = {
  home: { de: '/', en: '/en/' },
  project: { de: '/projekte/', en: '/en/projects/' },
  imprint: { de: '/impressum/', en: '/en/imprint/' },
  privacy: { de: '/datenschutz/', en: '/en/privacy/' },
} as const;

export type RouteId = keyof typeof routes;

/** Localized, base-prefixed path for a route (optionally with a project slug). */
export function localizedPath(route: RouteId, lang: Lang, slug = ''): string {
  return withBase(routes[route][lang] + slug + (slug ? '/' : ''));
}
