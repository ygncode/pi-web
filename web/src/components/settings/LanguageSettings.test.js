import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { tick } from 'svelte';
import { render, cleanup, fireEvent } from '@testing-library/svelte';
import LanguageSettings from './LanguageSettings.svelte';
import { configureSettingsSync, resetSettingsSyncForTests } from '../../shared/settings-store.js';
import { resetI18n } from '../../shared/i18n.js';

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
    expect(JSON.parse(fetchImpl.mock.calls[0][1].body)).toEqual({ settings: body });
    expect(reload).not.toHaveBeenCalled();

    pending[0].resolve({ ok: true });
    await flush();
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it.each(saveActions)(
    '%s does not reload and shows an error when the POST fails',
    async (_name, act) => {
      const { pending } = deferredFetch();
      const { container } = render(LanguageSettings);
      await act(container);
      await flush();
      pending[0].resolve({ ok: false, status: 500 });
      await flush();
      expect(reload).not.toHaveBeenCalled();
      expect(statusText(container)).toBe(
        'Could not save the language setting. Check the connection and try again.',
      );
      expect(
        container.querySelector('[data-custom-languages-status]').classList.contains('is-error'),
      ).toBe(true);
    },
  );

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
