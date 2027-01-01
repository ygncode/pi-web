// Lightweight i18n for pi-web. `t(key, params)` resolves the active locale,
// falling back to English and then the key itself, with {param} interpolation.
//
// It deliberately avoids a framework so it works identically in Svelte
// ({t('key')}) and in the vanilla-JS runtime (el.textContent = t('key')), and
// bundles into the server-less export. The locale is a manual setting
// (pi-web:v1:locale, default English); changing it reloads the page so all
// chrome — Svelte and the once-rendered vanilla-JS DOM alike — re-renders.
import en from './locales/en.js';

export const LOCALE_KEY = 'pi-web:v1:locale';
export const CUSTOM_LANGUAGES_KEY = 'pi-web:v1:custom-languages';
export const DEFAULT_LOCALE = 'en';

// Built-in locales. `en` is the source of truth and the universal fallback. The others
// get their strings from loadLocale(): all of them are half the size of the app.
const BUILTIN = {
  en: { label: 'English', strings: en },
  es: { label: 'Español' },
  fr: { label: 'Français' },
  de: { label: 'Deutsch' },
  zh: { label: '中文' },
  ja: { label: '日本語' },
  id: { label: 'Bahasa Indonesia' },
  ms: { label: 'Bahasa Melayu' },
  vi: { label: 'Tiếng Việt' },
  th: { label: 'ไทย' },
  fil: { label: 'Filipino' },
  my: { label: 'မြန်မာ' },
  km: { label: 'ភាសាខ្មែរ' },
  lo: { label: 'ລາວ' },
};

const localeFiles = import.meta.glob(
  ['./locales/*.js', '!./locales/en.js', '!./locales/*.test.js'],
  {
    import: 'default',
  },
);

/** Fetches the strings of a built-in locale. Without them t() answers in English. */
export async function loadLocale(code) {
  const load = localeFiles[`./locales/${code}.js`];
  if (!load || BUILTIN[code].strings) return;
  try {
    BUILTIN[code].strings = await load();
  } catch (err) {
    console.warn(`pi-web: could not load the language ${code}`, err);
  }
}

// code -> { label, strings, custom? }. User-defined locales are merged in.
const registry = { ...BUILTIN };
let active = null; // resolved lazily from storage on first use
let mounted = null; // raw locale + custom-languages values active was resolved from
let seeded = null; // language settings from the server boot tag; wins over storage

function lsGet(key, storageImpl) {
  try {
    const s = storageImpl || (typeof localStorage !== 'undefined' ? localStorage : null);
    return s ? s.getItem(key) : null;
  } catch {
    return null;
  }
}

/** Parse the pi-web:v1:custom-languages setting into [{ code, label, strings }]. */
export function readCustomLanguages(storageImpl) {
  return parseCustomLanguages(lsGet(CUSTOM_LANGUAGES_KEY, storageImpl));
}

function parseCustomLanguages(raw) {
  if (!raw) return [];
  try {
    const value = JSON.parse(raw);
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

/** Merge user-defined locales into the registry so they are selectable + usable. */
export function registerCustomLocales(list) {
  for (const loc of Array.isArray(list) ? list : []) {
    const code = loc && typeof loc.code === 'string' ? loc.code.trim() : '';
    if (!code) continue;
    registry[code] = {
      label: (loc.label || code).toString().trim() || code,
      strings: loc.strings && typeof loc.strings === 'object' ? loc.strings : {},
      custom: true,
    };
  }
}

/** Active locale code from storage, validated against the registry. */
export function getLocale(storageImpl) {
  const code = lsGet(LOCALE_KEY, storageImpl) || DEFAULT_LOCALE;
  return registry[code] ? code : DEFAULT_LOCALE;
}

/**
 * Use the server-injected language settings instead of localStorage, so the
 * document mounts with them even when storage writes fail (quota, private
 * mode). A missing (null/undefined) value still falls back to storage.
 */
export function seedLanguage({ locale, customLanguages } = {}) {
  resetI18n();
  seeded = { locale, customLanguages };
}

function ensureInit() {
  if (active !== null) return;
  const rawLocale = seeded?.locale ?? lsGet(LOCALE_KEY);
  const rawCustom = seeded?.customLanguages ?? lsGet(CUSTOM_LANGUAGES_KEY);
  mounted = {
    locale: rawLocale ? String(rawLocale) : DEFAULT_LOCALE,
    customLanguages: rawCustom ? String(rawCustom) : '',
  };
  registerCustomLocales(parseCustomLanguages(mounted.customLanguages));
  active = registry[mounted.locale] ? mounted.locale : DEFAULT_LOCALE;
}

/**
 * The raw locale and custom-languages settings this document's translations
 * were built from. Rendered chrome is not reactive, so a server value that
 * differs from these needs a reload.
 */
export function mountedLanguage() {
  ensureInit();
  return { ...mounted };
}

/** Loads what t() needs. Call it before anything is on the page. */
export function loadActiveLocale() {
  ensureInit();
  return registry[active].custom ? Promise.resolve() : loadLocale(active);
}

/** Translate a key. Falls back: active locale → English → the key itself. */
export function t(key, params) {
  ensureInit();
  return tIn(active, key, params);
}

/** t() in another language, for what must be readable right after the language changed. */
export function tIn(locale, key, params) {
  ensureInit();
  const dict = registry[locale]?.strings || en;
  let str = key in dict ? dict[key] : key in en ? en[key] : key;
  if (params && typeof str === 'string') {
    str = str.replace(/\{(\w+)\}/g, (m, name) => (name in params ? String(params[name]) : m));
  }
  return str;
}

/** Locales available for the picker: built-ins plus any custom ones. */
export function availableLocales() {
  ensureInit();
  return Object.entries(registry).map(([code, v]) => ({
    code,
    label: v.label,
    custom: !!v.custom,
  }));
}

/** The full English key → string map, for the "Copy English keys" template. */
export function englishTemplate() {
  return { ...en };
}

/** Reset cached state (after a settings change, or in tests). */
export function resetI18n() {
  for (const code of Object.keys(registry)) {
    if (!(code in BUILTIN)) delete registry[code];
  }
  Object.assign(registry, BUILTIN);
  active = null;
  mounted = null;
  seeded = null;
}
