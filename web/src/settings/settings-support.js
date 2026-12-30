import { getJSON, postJSON } from '../shared/api.js';
import { t } from '../shared/i18n.js';
import { apiUrl } from '../shared/machine.js';
import { nextSettingsChange } from '../shared/settings-change.js';
import { reloadIfLanguageChanged } from '../shared/settings-live.js';
import {
  configureSettingsSync,
  hydrateSettings,
  settingsForOwner,
  settingStorageKey,
  writeSetting,
  writeSettingAsync,
} from '../shared/settings-store.js';

export async function loadSettings({ windowImpl = window, machineId } = {}) {
  const fetchImpl = windowImpl.fetch ? windowImpl.fetch.bind(windowImpl) : undefined;
  configureSettingsSync({ fetchImpl });
  const storage = windowImpl.localStorage;
  const settings = await hydrateSettings({ fetchImpl, storage, machineId });
  reloadIfLanguageChanged(settings, { windowImpl });
  return settings || {};
}

export function valueFor(settings, key, fallback = '', { storage = localStorage } = {}) {
  if (settings?.[key] !== undefined) return settings[key];
  try {
    const stored = storage?.getItem(settingStorageKey(key));
    if (stored != null) return stored;
  } catch {}
  return fallback;
}

export function boolFor(settings, key, fallback = false, opts = {}) {
  return String(valueFor(settings, key, fallback ? 'true' : 'false', opts)) === 'true';
}

export function persistSetting(key, value, { storage = localStorage, machineId } = {}) {
  writeSetting(key, value, { storage, machineId });
}

export function persistSettingAsync(key, value, { storage = localStorage } = {}) {
  return writeSettingAsync(key, value, { storage });
}

// Settings of a machine other than the page's own. They never touch this page's
// localStorage cache.
export async function fetchMachineSettings(machineId, opts) {
  const data = await getJSON(apiUrl('/api/settings', machineId), opts);
  const settings = settingsForOwner(data?.settings, 'machine');
  if (!settings) throw new Error('invalid settings response');
  return settings;
}

/** Rejects unless the machine confirms the value. */
export async function saveMachineSetting(key, value, machineId, opts) {
  const data = await postJSON(
    apiUrl('/api/settings', machineId),
    { settings: { [key]: value }, change: nextSettingsChange() },
    { keepalive: true, ...opts },
  );
  if (data?.settings?.[key] !== value) throw new Error('not persisted');
}

// An older pi-web answers an endpoint it doesn't have with a plain 404.
export function machineLoadError(name, err) {
  const error = err.message === 'HTTP 404' ? t('machines.status.outdated') : err.message;
  return t('settings.machineLoadFailed', { name, error });
}

/** Rejects when the list cannot be loaded. */
export async function fetchModelGroups({ fetchImpl = fetch, machineId } = {}) {
  const data = await getJSON(apiUrl('/api/models', machineId), { fetchImpl });
  const models = Array.isArray(data?.models) ? data.models : [];
  const byProvider = new Map();
  for (const m of models) {
    const id = m.id || m.modelId || '';
    const provider = m.provider || '';
    if (!id || !provider) continue;
    if (!byProvider.has(provider)) byProvider.set(provider, []);
    byProvider.get(provider).push({ id, name: m.name || id, value: `${provider}/${id}` });
  }
  return Array.from(byProvider.keys())
    .sort((a, b) => a.localeCompare(b))
    .map((provider) => ({
      provider,
      models: byProvider.get(provider),
    }));
}
