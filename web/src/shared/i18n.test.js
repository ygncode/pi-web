import { afterEach, describe, expect, it } from 'vitest';
import {
  t,
  getLocale,
  loadActiveLocale,
  availableLocales,
  readCustomLanguages,
  englishTemplate,
  resetI18n,
  mountedLanguage,
  seedLanguage,
  LOCALE_KEY,
  CUSTOM_LANGUAGES_KEY,
} from './i18n.js';

afterEach(() => {
  localStorage.clear();
  resetI18n();
});

describe('i18n', () => {
  it('translates a known key and falls back to the key for unknown ones', () => {
    expect(t('settings.title')).toBe('Settings');
    expect(t('nope.missing')).toBe('nope.missing');
  });

  it('interpolates params', () => {
    expect(t('index.sessionsCount', { count: 7 })).toBe('7 sessions');
  });

  it('defaults to English and ignores an unknown stored locale', () => {
    expect(getLocale()).toBe('en');
    localStorage.setItem(LOCALE_KEY, 'xx');
    resetI18n();
    expect(getLocale()).toBe('en');
  });

  it('uses a built-in locale when selected, and English until it has arrived', async () => {
    localStorage.setItem(LOCALE_KEY, 'es');
    resetI18n();
    expect(t('settings.title')).toBe('Settings');
    await loadActiveLocale();
    expect(t('settings.title')).toBe('Ajustes');
    expect(t('composer.send')).toBe('Enviar');
  });

  it('registers and uses a custom locale from the setting', () => {
    localStorage.setItem(
      CUSTOM_LANGUAGES_KEY,
      JSON.stringify([
        { code: 'pt', label: 'Português', strings: { 'settings.title': 'Definições' } },
      ]),
    );
    localStorage.setItem(LOCALE_KEY, 'pt');
    resetI18n();
    expect(t('settings.title')).toBe('Definições');
    // missing custom key falls back to English
    expect(t('composer.send')).toBe('Send');
    expect(availableLocales().map((l) => l.code)).toContain('pt');
  });

  it('restores a built-in locale that a custom language overrode once reset', async () => {
    localStorage.setItem(
      CUSTOM_LANGUAGES_KEY,
      JSON.stringify([{ code: 'es', label: 'Mine', strings: { 'settings.title': 'Override' } }]),
    );
    localStorage.setItem(LOCALE_KEY, 'es');
    expect(t('settings.title')).toBe('Override');
    localStorage.setItem(CUSTOM_LANGUAGES_KEY, '');
    resetI18n();
    await loadActiveLocale();
    expect(t('settings.title')).toBe('Ajustes');
    expect(availableLocales().find((l) => l.code === 'es')).toEqual({
      code: 'es',
      label: 'Español',
      custom: false,
    });
  });

  it('has a file for every built-in locale', async () => {
    const english = t('settings.title');
    for (const { code } of availableLocales().filter(({ code }) => code !== 'en')) {
      seedLanguage({ locale: code });
      await loadActiveLocale();
      expect(t('settings.title'), code).not.toBe(english);
    }
  }, 30_000);

  it('reports the language settings the translations were mounted with', () => {
    expect(mountedLanguage()).toEqual({ locale: 'en', customLanguages: '' });
    localStorage.setItem(LOCALE_KEY, 'ja');
    expect(mountedLanguage()).toEqual({ locale: 'en', customLanguages: '' });
    resetI18n();
    expect(mountedLanguage()).toEqual({ locale: 'ja', customLanguages: '' });
  });

  it('mounts seeded language settings instead of storage', () => {
    localStorage.setItem(LOCALE_KEY, 'es');
    const custom = JSON.stringify([{ code: 'pt', strings: { 'settings.title': 'Definições' } }]);
    seedLanguage({ locale: 'pt', customLanguages: custom });
    expect(t('settings.title')).toBe('Definições');
    expect(mountedLanguage()).toEqual({ locale: 'pt', customLanguages: custom });
  });

  it('normalises an empty seeded locale and keeps an unknown one raw', () => {
    seedLanguage({ locale: '', customLanguages: '' });
    expect(mountedLanguage()).toEqual({ locale: 'en', customLanguages: '' });
    seedLanguage({ locale: 'xx-unknown', customLanguages: '' });
    expect(t('settings.title')).toBe('Settings');
    expect(mountedLanguage()).toEqual({ locale: 'xx-unknown', customLanguages: '' });
  });

  it('parses custom languages and exposes the English template', () => {
    localStorage.setItem(CUSTOM_LANGUAGES_KEY, '[{"code":"pt"}]');
    expect(readCustomLanguages()).toEqual([{ code: 'pt' }]);
    expect(englishTemplate()['settings.title']).toBe('Settings');
  });
});
