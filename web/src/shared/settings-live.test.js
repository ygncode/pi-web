import { describe, expect, it, vi } from 'vitest';
import { SHORTCUTS_KEY } from './keybindings.js';
import { shortcuts } from './shortcut-overrides.svelte.js';
import { loadActiveLocale, resetI18n, t } from './i18n.js';
import { applySettingsBoot, SETTINGS_BOOT_ID } from './settings-boot.js';
import { applySettingsFromServer } from './settings-store.js';
import { applyRemoteSettings, reloadIfLanguageChanged } from './settings-live.js';

function fakeStorage(seed = {}) {
  const map = new Map(Object.entries(seed));
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
  };
}

function fakeDocument() {
  const props = {};
  return {
    documentElement: {
      dataset: {},
      style: { setProperty: vi.fn((k, v) => (props[k] = v)), _props: props },
    },
    cookie: '',
  };
}

function bootDocument(settings) {
  const doc = document.implementation.createHTMLDocument('boot');
  const script = doc.createElement('script');
  script.id = SETTINGS_BOOT_ID;
  script.type = 'application/json';
  script.textContent = JSON.stringify(settings);
  doc.head.appendChild(script);
  return doc;
}

const mountedEn = { locale: 'en', customLanguages: '' };

describe('applyRemoteSettings', () => {
  it('applies theme and fonts without reloading', () => {
    const storage = fakeStorage({ 'pi-web:v1:locale': 'en' });
    const documentImpl = fakeDocument();
    const reload = vi.fn();
    applyRemoteSettings(
      {
        settings: {
          'pi-web-theme': 'nord',
          'pi-web:v1:locale': 'en',
          'pi-web:v1:font-ui': 'sans',
        },
      },
      { storage, documentImpl, windowImpl: {}, mounted: mountedEn, reload },
    );
    expect(documentImpl.documentElement.dataset.theme).toBe('nord');
    expect(documentImpl.documentElement.style._props['--font-sans']).toContain('Inter');
    expect(reload).not.toHaveBeenCalled();
  });

  it('takes over a keyboard shortcut that was changed elsewhere', () => {
    const change = (value) =>
      applyRemoteSettings(
        { settings: { [SHORTCUTS_KEY]: value } },
        {
          storage: fakeStorage(),
          documentImpl: fakeDocument(),
          windowImpl: {},
          mounted: mountedEn,
        },
      );
    change('{"open-settings":"mod+j"}');
    expect(shortcuts.overrides).toEqual({ 'open-settings': 'mod+j' });
    change('');
    expect(shortcuts.overrides).toEqual({});
  });

  it('fetches a seasonal theme chosen in another tab before switching to it', () => {
    const doc = document.implementation.createHTMLDocument('live');
    doc.documentElement.dataset.theme = 'dark';
    applyRemoteSettings(
      { settings: { 'pi-web-theme': '2027-new-year', 'pi-web:v1:locale': 'en' } },
      { storage: fakeStorage(), documentImpl: doc, windowImpl: {}, mounted: mountedEn },
    );
    const link = doc.querySelector('link[data-builtin-theme="2027-new-year"]');
    expect(link.getAttribute('href')).toBe('/themes/2027-new-year.css');
    expect(doc.documentElement.dataset.theme).toBe('dark');

    link.dispatchEvent(new Event('load'));
    expect(doc.documentElement.dataset.theme).toBe('2027-new-year');
  });

  it('reloads when locale changes, matching the Settings language picker', () => {
    const storage = fakeStorage({ 'pi-web:v1:locale': 'en' });
    const reload = vi.fn();
    applyRemoteSettings(
      { settings: { 'pi-web:v1:locale': 'ja' } },
      { storage, documentImpl: fakeDocument(), windowImpl: {}, mounted: mountedEn, reload },
    );
    expect(storage.getItem('pi-web:v1:locale')).toBe('ja');
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('does not reload when locale is unchanged', () => {
    const storage = fakeStorage({ 'pi-web:v1:locale': 'ja' });
    const reload = vi.fn();
    applyRemoteSettings(
      { settings: { 'pi-web:v1:locale': 'ja', 'pi-web-theme': 'dark' } },
      {
        storage,
        documentImpl: fakeDocument(),
        windowImpl: {},
        mounted: { locale: 'ja', customLanguages: '' },
        reload,
      },
    );
    expect(reload).not.toHaveBeenCalled();
  });

  it('reloads when hydration already stored the new locale but the page mounted another', () => {
    const storage = fakeStorage({ 'pi-web:v1:locale': 'en' });
    const reload = vi.fn();
    const settings = { 'pi-web:v1:locale': 'ja', 'pi-web:v1:custom-languages': '' };
    applySettingsFromServer(settings, { storage });
    applyRemoteSettings({ settings }, { storage, windowImpl: {}, mounted: mountedEn, reload });
    expect(reload).toHaveBeenCalledTimes(1);
  });
});

describe('reloadIfLanguageChanged', () => {
  it.each([
    ['boot en, hydrate ja', mountedEn, { 'pi-web:v1:locale': 'ja' }, true],
    [
      'boot ja, hydrate ja',
      { locale: 'ja', customLanguages: '' },
      { 'pi-web:v1:locale': 'ja' },
      false,
    ],
    [
      'unchanged empty custom languages',
      mountedEn,
      { 'pi-web:v1:locale': 'en', 'pi-web:v1:custom-languages': '' },
      false,
    ],
    [
      'custom languages changed',
      mountedEn,
      { 'pi-web:v1:custom-languages': '[{"code":"pt"}]' },
      true,
    ],
    ['no language keys', mountedEn, { 'pi-web-theme': 'nord' }, false],
    ['empty server locale means English', mountedEn, { 'pi-web:v1:locale': '' }, false],
    [
      'empty mounted locale means English',
      { locale: '', customLanguages: '' },
      { 'pi-web:v1:locale': 'en' },
      false,
    ],
    ['hydration failed', mountedEn, null, false],
  ])('%s', (_name, mounted, settings, shouldReload) => {
    const reload = vi.fn();
    expect(reloadIfLanguageChanged(settings, { windowImpl: {}, mounted, reload })).toBe(
      shouldReload,
    );
    expect(reload).toHaveBeenCalledTimes(shouldReload ? 1 : 0);
  });

  it('defaults to the language i18n was mounted with', () => {
    localStorage.setItem('pi-web:v1:locale', 'ja');
    resetI18n();
    const reload = vi.fn();
    expect(reloadIfLanguageChanged({ 'pi-web:v1:locale': 'ja' }, { reload })).toBe(false);
    expect(reloadIfLanguageChanged({ 'pi-web:v1:locale': 'en' }, { reload })).toBe(true);
    localStorage.clear();
    resetI18n();
  });

  it.each([
    ['empty locale', ''],
    ['unknown locale', 'xx-unknown'],
  ])('boot %s then hydrate the same value does not reload', (_name, locale) => {
    const boot = { 'pi-web:v1:locale': locale, 'pi-web:v1:custom-languages': '' };
    applySettingsBoot({ documentImpl: bootDocument(boot) });
    const reload = vi.fn();
    expect(reloadIfLanguageChanged({ ...boot }, { reload })).toBe(false);
    expect(reload).not.toHaveBeenCalled();
    localStorage.clear();
    resetI18n();
  });

  it('does not loop when storage writes fail', async () => {
    const storage = {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };
    const boot = { 'pi-web:v1:locale': 'ja', 'pi-web:v1:custom-languages': '' };
    applySettingsBoot({ documentImpl: bootDocument(boot), storage });
    await loadActiveLocale();
    expect(t('settings.title')).toBe('設定');
    const reload = vi.fn();
    expect(applySettingsFromServer({ ...boot }, { storage })).toEqual(boot);
    expect(reloadIfLanguageChanged({ ...boot }, { reload })).toBe(false);
    expect(reload).not.toHaveBeenCalled();
    resetI18n();
  });
});
