import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadActiveLocale, seedLanguage, resetI18n } from './i18n.js';
import {
  noteDoneSound,
  notificationJustSounded,
  saveNotificationTexts,
} from './notification-state.js';

describe('notification state', () => {
  let stored;
  beforeEach(() => {
    stored = new Map();
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.stubGlobal('caches', {
      open: async () => ({
        put: async (key, response) => void stored.set(key, response),
        match: async (key) => stored.get(key)?.clone(),
      }),
    });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    resetI18n();
  });

  it("saves the texts in the user's language, placeholders included", async () => {
    seedLanguage({ locale: 'de' });
    await loadActiveLocale();
    await saveNotificationTexts();
    expect(await stored.get('/texts').json()).toMatchObject({
      responseOne: 'Antwort bereit',
      responseOnMachineMany: '{count} Antworten bereit auf {machine}',
    });
  });

  it('knows a sound of a notification for 30 seconds, but not one of a page', async () => {
    expect(await notificationJustSounded()).toBe(false);
    await noteDoneSound();
    expect(await notificationJustSounded()).toBe(false);
    stored.set('/sound', new Response(JSON.stringify({ at: Date.now() })));
    expect(await notificationJustSounded()).toBe(true);
    vi.setSystemTime(Date.now() + 30_000);
    expect(await notificationJustSounded()).toBe(false);
  });

  it('does nothing without a cache', async () => {
    vi.stubGlobal('caches', undefined);
    await saveNotificationTexts();
    expect(await notificationJustSounded()).toBe(false);
  });
});
