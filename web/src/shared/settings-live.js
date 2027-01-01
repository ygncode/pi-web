import { applyFonts } from './fonts.js';
import { CUSTOM_LANGUAGES_KEY, DEFAULT_LOCALE, LOCALE_KEY, mountedLanguage } from './i18n.js';
import { applySettingsFromServer } from './settings-store.js';
import { showTheme } from './theme.js';

const reloadWindow = (win) => win?.location?.reload?.();

let languageSave = null;

/**
 * The server announces a saved language before it answers the save. Reloading on
 * that announcement would cancel the answer, and the page would report a failed
 * save. So while `save` is under way, reloadIfLanguageChanged() leaves the reload
 * to its caller, and does it only if the save fails after all.
 */
export function holdLanguageReload(save) {
  languageSave = save;
  const letGo = () => {
    if (languageSave === save) languageSave = null;
  };
  save.then(letGo, letGo);
  return save;
}

/**
 * Reload once when server settings name a different locale or custom
 * languages than this document was mounted with. Compares against the mounted
 * values rather than localStorage, because hydration or another tab may have
 * already written the new value to storage without re-rendering this page.
 * The reloaded shell boots with the server value, so it matches and stops.
 * Empty values are normalised the way i18n mounts them ("" locale = English),
 * otherwise a stored "" would never match and reload forever.
 */
export function reloadIfLanguageChanged(
  settings,
  { windowImpl, mounted = mountedLanguage(), reload = reloadWindow } = {},
) {
  if (!settings || !mounted) return false;
  const nextLocale = settings[LOCALE_KEY];
  const nextCustom = settings[CUSTOM_LANGUAGES_KEY];
  const localeChanged =
    nextLocale != null &&
    (String(nextLocale) || DEFAULT_LOCALE) !== (mounted.locale || DEFAULT_LOCALE);
  const customChanged =
    nextCustom != null && String(nextCustom) !== (mounted.customLanguages || '');
  if (!localeChanged && !customChanged) return false;
  if (languageSave) languageSave.catch(() => reload(windowImpl));
  else reload(windowImpl);
  return true;
}

/** Theme and fonts as in `settings`, also when storage has them already: the page may not. */
export function showSettings(settings, { documentImpl, windowImpl }) {
  const theme = settings?.['pi-web-theme'];
  if (!documentImpl || !settings) return;
  if (theme && documentImpl.documentElement) {
    showTheme(windowImpl ?? globalThis, documentImpl, theme);
    try {
      documentImpl.cookie = `pi-web-theme=${theme};path=/;SameSite=Lax;max-age=31536000`;
    } catch {
      // ignore
    }
  }
  applyFonts(documentImpl, {
    ui: settings['pi-web:v1:font-ui'],
    content: settings['pi-web:v1:font-content'],
    code: settings['pi-web:v1:font-code'],
    uiSize: settings['pi-web:v1:font-ui-size'],
    contentSize: settings['pi-web:v1:font-content-size'],
  });
}

/**
 * Apply a settings SSE payload the same way the Settings UI does:
 * theme and fonts update live; locale/custom-languages reload the page
 * because i18n chrome is not reactive (see i18n.js).
 */
export function applyRemoteSettings(
  payload,
  {
    storage,
    machineId,
    documentImpl,
    windowImpl,
    mounted = mountedLanguage(),
    reload = reloadWindow,
  } = {},
) {
  const settings = payload?.settings;
  const applied = applySettingsFromServer(settings, { storage, machineId, asOf: payload?.asOf });
  if (!applied) return null;

  showSettings(applied, { documentImpl, windowImpl });
  reloadIfLanguageChanged(applied, { windowImpl, mounted, reload });
  return applied;
}
