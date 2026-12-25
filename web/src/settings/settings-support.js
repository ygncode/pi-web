import { apiUrl } from '../shared/machine.js';
import { reloadIfLanguageChanged } from '../shared/settings-live.js';
import {
  configureSettingsSync,
  hydrateSettings,
  settingStorageKey,
  writeSetting,
  writeSettingAsync,
} from '../shared/settings-store.js';

export async function loadSettings({ windowImpl = window } = {}) {
  const fetchImpl = windowImpl.fetch ? windowImpl.fetch.bind(windowImpl) : undefined;
  configureSettingsSync({ fetchImpl });
  const storage = windowImpl.localStorage;
  const settings = await hydrateSettings({ fetchImpl, storage });
  reloadIfLanguageChanged(settings, { windowImpl });
  return settings || {};
}

export function valueFor(settings, key, fallback = '', { storage = localStorage } = {}) {
  if (settings && key in settings) return settings[key];
  try {
    const stored = storage?.getItem(settingStorageKey(key));
    if (stored != null) return stored;
  } catch {}
  return fallback;
}

export function boolFor(settings, key, fallback = false, opts = {}) {
  return String(valueFor(settings, key, fallback ? 'true' : 'false', opts)) === 'true';
}

export function persistSetting(key, value, { storage = localStorage } = {}) {
  writeSetting(key, value, { storage });
}

export function persistSettingAsync(key, value, { storage = localStorage } = {}) {
  return writeSettingAsync(key, value, { storage });
}

export async function fetchModelGroups({ fetchImpl = fetch } = {}) {
  let models;
  try {
    const resp = await fetchImpl(apiUrl('/api/models'), {
      headers: { Accept: 'application/json' },
    });
    if (!resp.ok) return [];
    const data = await resp.json();
    models = Array.isArray(data?.models) ? data.models : null;
  } catch {
    return [];
  }
  if (!models?.length) return [];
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
