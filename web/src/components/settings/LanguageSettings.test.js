import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { tick } from 'svelte';
import { render, cleanup, fireEvent } from '@testing-library/svelte';
import LanguageSettings from './LanguageSettings.svelte';
import { configureSettingsSync, resetSettingsSyncForTests } from '../../shared/settings-store.js';
import { resetI18n } from '../../shared/i18n.js';
import { reloadIfLanguageChanged } from '../../shared/settings-live.js';

const realLocation = window.location;
let reload;

beforeEach(() => {
  localStorage.clear();
  resetI18n();
  reload = vi.fn();
  Object.defineProperty(window, 'location', {
    configurable: true,
    value: { ...realLocation, reload },
  });
});

afterEach(() => {
  cleanup();
  resetSettingsSyncForTests();
  Object.defineProperty(window, 'location', { configurable: true, value: realLocation });
});

function deferredFetch() {
  const pending = [];
  const fetchImpl = vi.fn(
    () => new Promise((resolve, reject) => pending.push({ resolve, reject })),
  );
  configureSettingsSync({ fetchImpl });
  return { fetchImpl, pending };
}

function okResponse(settings) {
  return { ok: true, json: () => Promise.resolve({ ok: true, settings }) };
}

async function flush() {
  for (let i = 0; i < 5; i++) await tick();
}

function statusText(container) {
  const el = container.querySelector('[data-custom-languages-status]');
  return el.hidden ? '' : el.textContent.trim();
}

const saveActions = [
  [
    'changing the locale',
    async (container) => {
      const select = container.querySelector('[data-setting-locale]');
      select.value = 'ja';
      await fireEvent.change(select);
    },
    { 'pi-web:v1:locale': 'ja' },
  ],
  [
    'saving custom languages',
    async (container) => {
      const textarea = container.querySelector('[data-custom-languages]');
      await fireEvent.input(textarea, { target: { value: '[{"code":"pt"}]' } });
      await fireEvent.click(container.querySelector('[data-save-custom-languages]'));
    },
    { 'pi-web:v1:custom-languages': '[{"code":"pt"}]' },
  ],
  [
    'clearing custom languages',
    async (container) => {
      await fireEvent.click(container.querySelector('[data-save-custom-languages]'));
    },
    { 'pi-web:v1:custom-languages': '' },
  ],
];

describe('LanguageSettings', () => {
  it.each(saveActions)('%s reloads only after the POST succeeds', async (_name, act, body) => {
    const { fetchImpl, pending } = deferredFetch();
    const { container } = render(LanguageSettings);
    await act(container);
    await flush();
    expect(JSON.parse(fetchImpl.mock.calls[0][1].body)).toMatchObject({ settings: body });
    expect(reload).not.toHaveBeenCalled();

    pending[0].resolve(okResponse(body));
    await flush();
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it.each(
    saveActions.flatMap(([name, act]) => [
      [`${name} (HTTP error)`, act, { ok: false, status: 500 }],
      [`${name} (not persisted, no DB)`, act, okResponse({ 'pi-web:v1:locale': 'en' })],
    ]),
  )('%s does not reload and shows an error when the save fails', async (_name, act, response) => {
    const { pending } = deferredFetch();
    const { container } = render(LanguageSettings);
    await act(container);
    await flush();
    pending[0].resolve(response);
    await flush();
    expect(reload).not.toHaveBeenCalled();
    expect(statusText(container)).toBe(
      'Could not save the language setting. Check the connection and try again.',
    );
    expect(
      container.querySelector('[data-custom-languages-status]').classList.contains('is-error'),
    ).toBe(true);
  });

  // The server announces the change before it answers the save.
  const announced = (body) =>
    reloadIfLanguageChanged(body, {
      windowImpl: window,
      mounted: { locale: 'en', customLanguages: 'before' },
    });

  it.each(saveActions)(
    '%s waits for the answer when the change is announced first',
    async (_name, act, body) => {
      const { pending } = deferredFetch();
      const { container } = render(LanguageSettings);
      await act(container);
      await flush();
      announced(body);
      await flush();
      expect(reload).not.toHaveBeenCalled();

      pending[0].resolve(okResponse(body));
      await flush();
      expect(reload).toHaveBeenCalledTimes(1);
      expect(statusText(container)).toBe('');
    },
  );

  it('still reloads for an announced change when the answer is lost, and for later ones', async () => {
    const [, act, body] = saveActions[0];
    const { pending } = deferredFetch();
    const { container } = render(LanguageSettings);
    await act(container);
    await flush();
    announced(body);
    pending[0].reject(new Error('offline'));
    await flush();
    expect(reload).toHaveBeenCalledTimes(1);
    announced(body);
    expect(reload).toHaveBeenCalledTimes(2);
  });

  it('puts the picker back on the mounted locale when saving fails', async () => {
    const { pending } = deferredFetch();
    const { container } = render(LanguageSettings);
    const select = container.querySelector('[data-setting-locale]');
    select.value = 'ja';
    await fireEvent.change(select);
    pending[0].reject(new Error('offline'));
    await flush();
    expect(select.value).toBe('en');
    expect(localStorage.getItem('pi-web:v1:locale')).toBeNull();
  });
});
