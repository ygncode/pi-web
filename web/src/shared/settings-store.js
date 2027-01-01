import { t } from './i18n.js';
import { SHORTCUTS_KEY, applyShortcutSetting } from './keybindings.js';
import { apiUrl } from './machine.js';
import { nextSettingsChange } from './settings-change.js';
import { pageMachineId } from './view-machine.svelte.js';
import { machineStorageKey } from './storage.js';
import { showToast } from './toast.js';

/**
 * Write-through cache for server-backed user settings.
 *
 * The server (pi-web.sqlite `settings` table) is the source of truth. These
 * keys are mirrored into localStorage so the UI can read them synchronously and
 * paint without waiting on the network, but every change is written through to
 * the server so it survives a restart and is shared across browsers hitting the
 * same instance.
 *
 * Per-window / live-timer / ephemeral state (sidebar widths, focus countdown,
 * tree toggle state, collapsed groups) is intentionally NOT listed here — it
 * stays in localStorage only and is never synced.
 */

// The localStorage keys that are server-backed. Mirrors settingDefaults in
// internal/server/settings.go.
export const SERVER_SETTING_KEYS = [
  'pi-web-theme',
  'pi-web:v1:locale',
  'pi-web:v1:custom-languages',
  'pi-web:v1:font-ui',
  'pi-web:v1:font-content',
  'pi-web:v1:font-code',
  'pi-web:v1:font-ui-size',
  'pi-web:v1:font-content-size',
  'pi-sessions:spinner-style',
  'pi-share:v1:notify-on-done',
  'pi-share:v1:done-sound',
  'pi-web:v1:show-btw-in-index',
  'pi-web:v1:cat:enabled',
  'pi-web:v1:cat:focus-min',
  'pi-web:v1:cat:break-min',
  'pi-web:v1:cat:bedtime',
  'pi-web:v1:cat:wakeup',
  'pi-web:v1:cat:sleep-min',
  'pi-web:v1:auto-title:enabled',
  'pi-web:v1:auto-title:mode',
  'pi-web:v1:auto-title:model',
  'pi-web:v1:diff:explain-model',
  'pi-web:v1:artifacts:enabled',
  'pi-web:v1:artifacts:include',
  'pi-web:v1:toggle:activity',
  'pi-web:v1:toggle:thinking',
  'pi-web:v1:toggle:tools',
  'pi-web:v1:toggle:tool-outputs',
  'pi-web:v1:terminal-live:enabled',
  'pi-web:v1:system-usage:enabled',
  'pi-web:v1:terminal:enabled',
  'pi-web:v1:files:edit',
  'pi-web:v1:touch-focus:enabled',
  SHORTCUTS_KEY,
  'pi-web:v1:greetings:enabled',
  'pi-web:v1:greetings:seen',
];

// These affect server behavior. The rest (including browser-side artifact
// filters) belong to the hub.
const MACHINE_SETTING_KEYS = new Set([
  'pi-web:v1:auto-title:enabled',
  'pi-web:v1:auto-title:mode',
  'pi-web:v1:auto-title:model',
  'pi-web:v1:diff:explain-model',
  'pi-web:v1:terminal-live:enabled',
  'pi-web:v1:files:edit',
  'pi-web:v1:show-btw-in-index',
]);
const SETTINGS_URL = '/api/settings';
const RETRY_DELAYS_MS = [1000, 4000];

export function settingsForOwner(settings, owner = 'all') {
  if (!settings || typeof settings !== 'object' || Array.isArray(settings)) return null;
  if (owner === 'all') return settings;
  return Object.fromEntries(
    SERVER_SETTING_KEYS.filter(
      (key) => MACHINE_SETTING_KEYS.has(key) === (owner === 'machine') && settings[key] != null,
    ).map((key) => [key, settings[key]]),
  );
}

// In this file `machineId` says whose machine-owned settings are meant. Callers
// that wait for something, or belong to a view, pass the machine they began with.
export function settingStorageKey(key, machineId = pageMachineId()) {
  return MACHINE_SETTING_KEYS.has(key) ? machineStorageKey(key, machineId) : key;
}

export function readStoredSettings({
  storage = defaultStorage(),
  machineId = pageMachineId(),
} = {}) {
  const settings = {};
  for (const key of SERVER_SETTING_KEYS) {
    try {
      const value = storage?.getItem(settingStorageKey(key, machineId));
      if (value != null) settings[key] = value;
    } catch {
      // Storage may be unavailable.
    }
  }
  return settings;
}

function settingsUrl(key, machineId) {
  return MACHINE_SETTING_KEYS.has(key) ? apiUrl(SETTINGS_URL, machineId) : SETTINGS_URL;
}

// Network sync is disabled until a page entrypoint configures it. This keeps
// unit tests (which exercise the pure setters with a fake storage) free of
// network calls.
let syncFetch = null;
// The number of this page's last change, per URL and key.
const lastChanges = new Map();

export function configureSettingsSync({ fetchImpl } = {}) {
  syncFetch = fetchImpl || (typeof fetch !== 'undefined' ? fetch : null);
}

export function resetSettingsSyncForTests() {
  syncFetch = null;
}

function defaultStorage() {
  try {
    return globalThis.localStorage;
  } catch {
    return null;
  }
}

function postSettings(url, body, options) {
  return syncFetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body),
    ...options,
  });
}

// Refused, so trying again would not help. This browser goes on with the value.
function sayNotSaved(answer) {
  const isLimit = answer?.includes('"too_many_changes"');
  showToast(t(isLimit ? 'settings.tooManyChanges' : 'settings.notSaved'), {
    id: 'settings-not-saved',
    duration: 8000,
  }).setAttribute('role', 'alert');
}

// localStorage already holds the values. A save that fails is sent again, or an older one
// that did arrive would stay. The server takes a repeat only in place of such an older one
// of this page, never over what somebody else saved meanwhile.
async function postSettingsInBackground(url, settings, quiet, machineId) {
  if (!syncFetch) return;
  const answered = noteSave(Object.keys(settings).map((key) => settingStorageKey(key, machineId)));
  try {
    await sendUntilAnswered(url, settings, quiet);
  } finally {
    answered();
  }
}

async function sendUntilAnswered(url, settings, quiet) {
  const change = nextSettingsChange();
  const nameOf = (key) => `${url} ${key}`;
  for (const key of Object.keys(settings)) lastChanges.set(nameOf(key), change.number);
  let body = { settings, change };
  for (const delay of [...RETRY_DELAYS_MS, null]) {
    try {
      // Also arrives when the page is closed meanwhile.
      const response = await postSettings(url, body, { keepalive: true });
      // Read to its end: Chrome may otherwise never count the request as finished.
      const answer = await response?.text?.();
      const isRefused = response?.status >= 400 && response.status < 500;
      // A server that does not know `repeat` answers it with 400. The save before may have
      // arrived all the same, so nobody knows.
      if (isRefused && !quiet && !(body.repeat && response.status === 400)) sayNotSaved(answer);
      if (!(response?.status >= 500)) return;
    } catch {
      // No answer.
    }
    if (delay === null) return;
    await new Promise((resolve) => setTimeout(resolve, delay));
    settings = Object.fromEntries(
      Object.entries(settings).filter(([key]) => lastChanges.get(nameOf(key)) === change.number),
    );
    if (!syncFetch || !Object.keys(settings).length) return;
    body = { repeat: { settings, change } };
  }
}

/**
 * Write a single server-backed setting: update the localStorage cache and push
 * it to the server. Unknown keys are written locally but not synced. `quiet`: a refused
 * save is not said, because the user changed nothing.
 */
export function writeSetting(key, value, options) {
  writeSettings({ [key]: value }, options);
}

/**
 * Save a server-backed setting and resolve only once the server accepted it,
 * for callers that reload right after saving (the reloaded shell reads the
 * value back from the server). Rejects on network or HTTP failure, or when the
 * server echoes back a different value (no DB to persist it), leaving
 * localStorage untouched. Without configured sync it only writes locally.
 */
export async function writeSettingAsync(
  key,
  value,
  { storage = defaultStorage(), machineId = pageMachineId() } = {},
) {
  const str = String(value);
  if (syncFetch && SERVER_SETTING_KEYS.includes(key)) {
    const answered = noteSave([settingStorageKey(key, machineId)]);
    try {
      const resp = await postSettings(settingsUrl(key, machineId), {
        settings: { [key]: str },
        change: nextSettingsChange(),
      });
      if (!resp?.ok) throw new Error(`saving ${key} failed: HTTP ${resp?.status}`);
      const data = await resp.json();
      if (data?.settings?.[key] !== str) throw new Error(`saving ${key} failed: not persisted`);
    } finally {
      answered();
    }
  }
  try {
    storage?.setItem(settingStorageKey(key, machineId), str);
  } catch {
    // ignore quota/availability errors
  }
}

/**
 * Write several settings at once (one POST per destination).
 */
export function writeSettings(
  values,
  { storage = defaultStorage(), machineId = pageMachineId(), quiet = false } = {},
) {
  const byUrl = new Map();
  for (const [key, value] of Object.entries(values || {})) {
    const str = String(value);
    try {
      storage?.setItem(settingStorageKey(key, machineId), str);
    } catch {
      // ignore
    }
    if (key === SHORTCUTS_KEY) applyShortcutSetting(str);
    if (SERVER_SETTING_KEYS.includes(key)) {
      const url = settingsUrl(key, machineId);
      if (!byUrl.has(url)) byUrl.set(url, {});
      byUrl.get(url)[key] = str;
    }
  }
  for (const [url, settings] of byUrl)
    void postSettingsInBackground(url, settings, quiet, machineId);
}

// What this page knows of each setting (by storage key), so that an answer that is older
// does not win. Ticks count what happens on this page, not time.
let tick = 0;
const knownSince = new Map();
const unansweredSaves = new Map();
// The value an answer put into storage, `at` which tick: that change is not another tab's.
const storedByAnswer = new Map();

function noteSave(names) {
  for (const name of names) unansweredSaves.set(name, (unansweredSaves.get(name) ?? 0) + 1);
  return () => {
    tick += 1;
    for (const name of names) {
      const left = unansweredSaves.get(name) - 1;
      if (left) unansweredSaves.set(name, left);
      else unansweredSaves.delete(name);
      knownSince.set(name, tick);
    }
  };
}

/** `asOf`: for the answer to a request, the tick at which it was sent. */
export function applySettingsFromServer(
  settings,
  { storage = defaultStorage(), machineId = pageMachineId(), asOf = (tick += 1) } = {},
) {
  if (!settings || typeof settings !== 'object') return null;
  for (const key of SERVER_SETTING_KEYS) {
    if (key in settings && settings[key] != null) {
      const name = settingStorageKey(key, machineId);
      knownSince.set(name, Math.max(knownSince.get(name) ?? 0, asOf));
      const value = String(settings[key]);
      try {
        // A value that readSettings kept is there already, and is not the answer's.
        if (storage?.getItem(name) !== value) storedByAnswer.set(name, { value, asOf, at: tick });
        storage?.setItem(name, value);
      } catch {
        // ignore
      }
    }
  }
  if (settings[SHORTCUTS_KEY] != null) applyShortcutSetting(settings[SHORTCUTS_KEY]);
  return settings;
}

/**
 * The settings of one owner, or null on failure. The answer can be older than what this
 * page knows by then: a value that an event brought meanwhile, that another tab saved, or
 * whose save by this page was still under way, is the one in storage.
 */
export async function readSettings(
  url,
  owner,
  { fetchImpl = globalThis.fetch, storage = defaultStorage(), machineId = pageMachineId() } = {},
) {
  const asOf = (tick += 1);
  const storedAtRequest = readStoredSettings({ storage, machineId });
  try {
    const resp = await fetchImpl(url, { headers: { Accept: 'application/json' } });
    if (!resp.ok) return null;
    const data = await resp.json();
    const settings = settingsForOwner(data?.settings, owner);
    if (!settings) return null;
    const isNewerHere = (key, value) => {
      const name = settingStorageKey(key, machineId);
      const stored = storedByAnswer.get(name);
      const isFromOlderAnswer = stored?.value === value && stored.asOf < asOf && stored.at >= asOf;
      return (
        (value !== storedAtRequest[key] && !isFromOlderAnswer) ||
        unansweredSaves.has(name) ||
        knownSince.get(name) > asOf
      );
    };
    const newerHere = Object.fromEntries(
      Object.entries(readStoredSettings({ storage, machineId })).filter(
        ([key, value]) => key in settings && isNewerHere(key, value),
      ),
    );
    return { settings: { ...settings, ...newerHere }, asOf };
  } catch {
    return null;
  }
}

/**
 * Pull server-backed settings from the server and seed the localStorage cache.
 * Call once on page load. Resolves to the settings object (or null on failure).
 * Writes are done directly to storage (not via writeSetting) so hydration does
 * not echo the values straight back to the server.
 *
 * What is newer here than the reply is kept, and returned instead (readSettings).
 */
export async function hydrateSettings({
  fetchImpl = syncFetch,
  storage = defaultStorage(),
  machineId = pageMachineId(),
} = {}) {
  if (!fetchImpl) return null;
  async function load(url, owner) {
    const read = await readSettings(url, owner, { fetchImpl, storage, machineId });
    return read && applySettingsFromServer(read.settings, { storage, machineId, asOf: read.asOf });
  }

  if (!machineId) return load(SETTINGS_URL, 'all');
  const [hub, machine] = await Promise.all([
    load(SETTINGS_URL, 'hub'),
    load(apiUrl(SETTINGS_URL, machineId), 'machine'),
  ]);
  return hub || machine ? { ...hub, ...machine } : null;
}
