import { CUSTOM_LANGUAGES_KEY, LOCALE_KEY, seedLanguage } from './i18n.js';
import { currentMachineId } from './machine.js';
import { applySettingsFromServer, settingsForOwner } from './settings-store.js';

export const SETTINGS_BOOT_ID = 'pi-web-settings-boot';

/**
 * Seed localStorage with the server-backed settings the Go shell injected into
 * <script id="pi-web-settings-boot" type="application/json">, so the first
 * render on a fresh origin already uses the saved locale. Synchronous, no
 * network. Empty strings are written as-is: the server is the source of truth,
 * so a stale cached value must not survive when the server holds "".
 * i18n is seeded from the payload itself, so a failed storage write cannot
 * leave the page mounted with a stale language (and reloading forever).
 */
export function applySettingsBoot({ documentImpl = globalThis.document, storage } = {}) {
  const raw = documentImpl?.getElementById(SETTINGS_BOOT_ID)?.textContent;
  if (!raw) return null;
  let settings;
  try {
    settings = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!settings || typeof settings !== 'object' || Array.isArray(settings)) return null;
  const applied = applySettingsFromServer(
    settingsForOwner(settings, currentMachineId() ? 'hub' : 'all'),
    { storage },
  );
  seedLanguage({ locale: settings[LOCALE_KEY], customLanguages: settings[CUSTOM_LANGUAGES_KEY] });
  return applied;
}
