import { afterEach, describe, expect, it } from 'vitest';
import { applySettingsBoot, SETTINGS_BOOT_ID } from './settings-boot.js';
import { CUSTOM_LANGUAGES_KEY, LOCALE_KEY, availableLocales, resetI18n, t } from './i18n.js';

function bootDocument(text) {
  const doc = document.implementation.createHTMLDocument('boot');
  if (text !== undefined) {
    const script = doc.createElement('script');
    script.id = SETTINGS_BOOT_ID;
    script.type = 'application/json';
    script.textContent = text;
    doc.head.appendChild(script);
  }
  return doc;
}

afterEach(() => {
  localStorage.clear();
  resetI18n();
});

describe('applySettingsBoot', () => {
  it('is a no-op when the boot tag is missing', () => {
    localStorage.setItem(LOCALE_KEY, 'es');
    expect(applySettingsBoot({ documentImpl: bootDocument() })).toBeNull();
    expect(localStorage.getItem(LOCALE_KEY)).toBe('es');
  });

  it('is a no-op for invalid or non-object JSON', () => {
    for (const text of ['{not json', '["es"]', 'null', '']) {
      expect(applySettingsBoot({ documentImpl: bootDocument(text) })).toBeNull();
    }
    expect(localStorage.getItem(LOCALE_KEY)).toBeNull();
  });

  it('applies the saved locale before the first translation', () => {
    expect(t('settings.title')).toBe('Settings');
    applySettingsBoot({
      documentImpl: bootDocument(
        JSON.stringify({ [LOCALE_KEY]: 'es', [CUSTOM_LANGUAGES_KEY]: '' }),
      ),
    });
    expect(localStorage.getItem(LOCALE_KEY)).toBe('es');
    expect(t('settings.title')).toBe('Ajustes');
  });

  it('registers custom languages from the server', () => {
    const custom = [
      { code: 'pt', label: 'Português', strings: { 'settings.title': 'Definições' } },
    ];
    applySettingsBoot({
      documentImpl: bootDocument(
        JSON.stringify({ [LOCALE_KEY]: 'pt', [CUSTOM_LANGUAGES_KEY]: JSON.stringify(custom) }),
      ),
    });
    expect(t('settings.title')).toBe('Definições');
    expect(availableLocales().map((l) => l.code)).toContain('pt');
  });

  it('overwrites a stale cached value with the server value, including ""', () => {
    localStorage.setItem(CUSTOM_LANGUAGES_KEY, '[{"code":"pt"}]');
    applySettingsBoot({
      documentImpl: bootDocument(
        JSON.stringify({ [LOCALE_KEY]: 'en', [CUSTOM_LANGUAGES_KEY]: '' }),
      ),
    });
    expect(localStorage.getItem(CUSTOM_LANGUAGES_KEY)).toBe('');
    expect(availableLocales().map((l) => l.code)).not.toContain('pt');
  });

  it('writes to an injected storage', () => {
    const values = new Map();
    const storage = { setItem: (k, v) => values.set(k, v), getItem: (k) => values.get(k) ?? null };
    applySettingsBoot({
      documentImpl: bootDocument(JSON.stringify({ [LOCALE_KEY]: 'de' })),
      storage,
    });
    expect(values.get(LOCALE_KEY)).toBe('de');
    expect(localStorage.getItem(LOCALE_KEY)).toBeNull();
  });

  it('seeds the saved home view before the first render', () => {
    const storage = new Map();
    const documentImpl = {
      getElementById: () => ({ textContent: JSON.stringify({ 'pi-web:v1:home-view': 'session' }) }),
    };
    applySettingsBoot({
      documentImpl,
      storage: { setItem: (k, v) => storage.set(k, v), getItem: (k) => storage.get(k) ?? null },
    });
    expect(storage.get('pi-web:v1:home-view')).toBe('session');
  });
});
