import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { shortcutCombo } from './keybindings.js';
import {
  SERVER_SETTING_KEYS,
  configureSettingsSync,
  resetSettingsSyncForTests,
  writeSetting,
  writeSettings,
  writeSettingAsync,
  hydrateSettings,
  readStoredSettings,
  settingStorageKey,
  applySettingsFromServer,
} from './settings-store.js';

it('mirrors every server-backed setting', () => {
  const readServerFile = (file) => readFileSync(`../internal/server/${file}`, 'utf8');
  const source = readServerFile('settings.go');
  const defaults = source.match(/var settingDefaults = map\[string\]string\{([\s\S]*?)\n\}/)[1];
  const constants = Object.fromEntries(
    Array.from(
      (source + readServerFile('auto_title.go')).matchAll(
        /^\s*(?:const )?(setting\w+)\s*=\s*"([^"]+)"/gm,
      ),
      ([, name, key]) => [name, key],
    ),
  );
  const keys = Array.from(
    defaults.matchAll(/^\s*(?:"([^"]+)"|(setting\w+)):\s*"/gm),
    ([, literal, constant]) => literal || constants[constant],
  );
  expect([...SERVER_SETTING_KEYS].sort()).toEqual(keys.sort());
});

function fakeStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    _map: map,
  };
}

afterEach(() => {
  resetSettingsSyncForTests();
  window.history.replaceState({}, '', '/');
});

describe('settings on a remote page', () => {
  const autoTitle = 'pi-web:v1:auto-title:enabled';
  const artifacts = 'pi-web:v1:artifacts:include';
  const theme = 'pi-web-theme';

  it('hydrates each setting only from its owner and leaves hub machine values untouched', async () => {
    const storage = fakeStorage();
    storage.setItem(autoTitle, 'hub-only');
    window.history.replaceState({}, '', '/m/pirc/settings');
    expect(readStoredSettings({ storage })[autoTitle]).toBeUndefined();
    const fetchImpl = vi.fn(async (url) => ({
      ok: true,
      json: async () => ({
        settings:
          url === '/api/settings'
            ? { [theme]: 'light', [autoTitle]: 'hub-only', [artifacts]: '*.md' }
            : { [theme]: 'dark', [autoTitle]: 'remote-only', [artifacts]: '*.html' },
      }),
    }));
    await expect(hydrateSettings({ fetchImpl, storage })).resolves.toEqual({
      [theme]: 'light',
      [autoTitle]: 'remote-only',
      [artifacts]: '*.md',
    });
    expect(fetchImpl.mock.calls.map(([url]) => url)).toEqual([
      '/api/settings',
      '/m/pirc/api/settings',
    ]);
    expect(readStoredSettings({ storage })).toEqual({
      [theme]: 'light',
      [autoTitle]: 'remote-only',
      [artifacts]: '*.md',
    });
    expect(storage.getItem(settingStorageKey(autoTitle))).toBe('remote-only');
    expect(storage.getItem(autoTitle)).toBe('hub-only');
    window.history.replaceState({}, '', '/settings');
    expect(readStoredSettings({ storage })[autoTitle]).toBe('hub-only');
    writeSetting(autoTitle, 'changed-on-hub', { storage });
    window.history.replaceState({}, '', '/m/pirc/settings');
    expect(readStoredSettings({ storage })[autoTitle]).toBe('remote-only');
  });

  it('keeps hub settings usable when the remote request fails', async () => {
    window.history.replaceState({}, '', '/m/pirc/settings');
    const storage = fakeStorage();
    const fetchImpl = vi.fn(async (url) => {
      if (url !== '/api/settings') throw new Error('offline');
      return Response.json({ settings: { [theme]: 'light', [autoTitle]: 'true' } });
    });
    await expect(hydrateSettings({ fetchImpl, storage })).resolves.toEqual({ [theme]: 'light' });
    expect(readStoredSettings({ storage })).toEqual({ [theme]: 'light' });
  });

  it('writes mixed batches and awaited single keys only to their owners', async () => {
    window.history.replaceState({}, '', '/m/pirc/settings');
    const storage = fakeStorage();
    const fetchImpl = vi.fn(async (_url, init) => Response.json(JSON.parse(init.body)));
    configureSettingsSync({ fetchImpl });
    writeSettings({ [theme]: 'light', [autoTitle]: 'false', [artifacts]: '*.md' }, { storage });
    await writeSettingAsync(autoTitle, 'true', { storage });
    await writeSettingAsync(theme, 'dark', { storage });
    expect(
      fetchImpl.mock.calls.map(([url, init]) => [url, JSON.parse(init.body).settings]),
    ).toEqual([
      ['/api/settings', { [theme]: 'light', [artifacts]: '*.md' }],
      ['/m/pirc/api/settings', { [autoTitle]: 'false' }],
      ['/m/pirc/api/settings', { [autoTitle]: 'true' }],
      ['/api/settings', { [theme]: 'dark' }],
    ]);
    expect(storage.getItem(autoTitle)).toBeNull();
    expect(readStoredSettings({ storage })[autoTitle]).toBe('true');
  });
});

describe('writeSetting', () => {
  it('writes to localStorage without posting when sync is not configured', () => {
    const storage = fakeStorage();
    writeSetting('pi-web-theme', 'nord', { storage });
    expect(storage.getItem('pi-web-theme')).toBe('nord');
  });

  it('posts a server-backed key through to /api/settings when sync is configured', () => {
    const storage = fakeStorage();
    const fetchImpl = vi.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve({}) }));
    configureSettingsSync({ fetchImpl });

    writeSetting('pi-web-theme', 'light', { storage });

    expect(storage.getItem('pi-web-theme')).toBe('light');
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    const [url, opts] = fetchImpl.mock.calls[0];
    expect(url).toBe('/api/settings');
    expect(opts.method).toBe('POST');
    expect(JSON.parse(opts.body)).toMatchObject({ settings: { 'pi-web-theme': 'light' } });
  });

  it('does not post unknown (non-server-backed) keys', () => {
    const storage = fakeStorage();
    const fetchImpl = vi.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve({}) }));
    configureSettingsSync({ fetchImpl });

    writeSetting('pi-web:v1:right-sidebar-width', '320', { storage });

    expect(storage.getItem('pi-web:v1:right-sidebar-width')).toBe('320');
    expect(fetchImpl).not.toHaveBeenCalled();
  });
});

describe('writeSettingAsync', () => {
  it('resolves after the server accepts the value, then updates storage', async () => {
    const storage = fakeStorage();
    let respond;
    const fetchImpl = vi.fn(() => new Promise((resolve) => (respond = resolve)));
    configureSettingsSync({ fetchImpl });
    let done = false;
    const saved = writeSettingAsync('pi-web:v1:locale', 'ja', { storage }).then(() => {
      done = true;
    });
    await Promise.resolve();
    expect(done).toBe(false);
    expect(JSON.parse(fetchImpl.mock.calls[0][1].body)).toMatchObject({
      settings: { 'pi-web:v1:locale': 'ja' },
    });
    respond({
      ok: true,
      json: () => Promise.resolve({ settings: { 'pi-web:v1:locale': 'ja' } }),
    });
    await saved;
    expect(storage.getItem('pi-web:v1:locale')).toBe('ja');
  });

  it.each([
    ['HTTP error', () => Promise.resolve({ ok: false, status: 500 })],
    ['network error', () => Promise.reject(new Error('offline'))],
    [
      'server not persisting the value',
      () =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ ok: true, settings: { 'pi-web:v1:locale': 'en' } }),
        }),
    ],
  ])('rejects on %s and leaves storage untouched', async (_name, fetchResult) => {
    const storage = fakeStorage();
    configureSettingsSync({ fetchImpl: vi.fn(fetchResult) });
    await expect(writeSettingAsync('pi-web:v1:locale', 'ja', { storage })).rejects.toThrow();
    expect(storage.getItem('pi-web:v1:locale')).toBeNull();
  });

  it('writes locally without sync configured', async () => {
    const storage = fakeStorage();
    await writeSettingAsync('pi-web:v1:locale', 'ja', { storage });
    expect(storage.getItem('pi-web:v1:locale')).toBe('ja');
  });
});

describe('two quick changes', () => {
  const theme = 'pi-web-theme';
  const bodies = (fetchImpl) => fetchImpl.mock.calls.map(([, init]) => JSON.parse(init.body));

  afterEach(() => vi.useRealTimers());

  it('are numbered, also between the ways to save, and survive closing the page', async () => {
    const fetchImpl = vi.fn(async (_url, init) => Response.json(JSON.parse(init.body)));
    configureSettingsSync({ fetchImpl });
    writeSetting(theme, 'light', { storage: fakeStorage() });
    writeSetting(theme, 'nord', { storage: fakeStorage() });
    await writeSettingAsync(theme, 'dark', { storage: fakeStorage() });
    const changes = bodies(fetchImpl).map(({ change }) => change);
    expect(new Set(changes.map(({ page }) => page)).size).toBe(1);
    expect(changes[1].number).toBeGreaterThan(changes[0].number);
    expect(changes[2].number).toBeGreaterThan(changes[1].number);
    expect(fetchImpl.mock.calls[0][1].keepalive).toBe(true);
  });

  it.each([
    ['no answer', () => Promise.reject(new TypeError('Failed to fetch'))],
    ['a server error', async () => Response.json({}, { status: 500 })],
  ])('the last one is sent again after %s, with its number', async (_name, fail) => {
    vi.useFakeTimers();
    const fetchImpl = vi.fn(async () => Response.json({}));
    configureSettingsSync({ fetchImpl });
    writeSetting(theme, 'light', { storage: fakeStorage() });
    fetchImpl.mockImplementationOnce(fail);
    writeSetting(theme, 'nord', { storage: fakeStorage() });
    await vi.advanceTimersByTimeAsync(10_000);
    const [, failed, again, ...more] = bodies(fetchImpl);
    expect(failed.settings).toEqual({ [theme]: 'nord' });
    // Not as a new save: only the server knows whether somebody else saved meanwhile.
    expect(again).toEqual({ repeat: failed });
    expect(more).toEqual([]);
  });

  it.each([
    [429, { code: 'too_many_changes' }, /too many changes today/],
    [400, { error: 'x' }, /was not saved/],
  ])(
    'one that the server refuses with %i is not sent again, and the page says so',
    async (status, body, text) => {
      vi.useFakeTimers();
      const fetchImpl = vi.fn(async () => Response.json(body, { status }));
      configureSettingsSync({ fetchImpl });
      writeSetting(theme, 'nord', { storage: fakeStorage() });
      await vi.advanceTimersByTimeAsync(5000);
      expect(fetchImpl).toHaveBeenCalledTimes(1);
      const notice = document.getElementById('settings-not-saved');
      expect(notice.textContent).toMatch(text);
      expect(notice.classList.contains('visible')).toBe(true);
      notice.remove();
    },
  );

  it.each([
    ['its answer is lost and the server does not know repeats', 400, false],
    ['its repeat is refused for another reason', 429, true],
  ])('says it was not saved only when that is known: %s', async (_name, status, isSaid) => {
    vi.useFakeTimers();
    const fetchImpl = vi.fn(async () =>
      Response.json({ error: 'settings is required' }, { status }),
    );
    fetchImpl.mockImplementationOnce(() => Promise.reject(new TypeError('Failed to fetch')));
    configureSettingsSync({ fetchImpl });
    writeSetting(theme, 'nord', { storage: fakeStorage() });
    await vi.advanceTimersByTimeAsync(5000);
    expect(fetchImpl).toHaveBeenCalledTimes(2);
    expect(!!document.getElementById('settings-not-saved')).toBe(isSaid);
    document.getElementById('settings-not-saved')?.remove();
  });

  it('says nothing about a save that the user did not make', async () => {
    vi.useFakeTimers();
    configureSettingsSync({ fetchImpl: async () => Response.json({}, { status: 429 }) });
    writeSetting(theme, 'nord', { storage: fakeStorage(), quiet: true });
    await vi.advanceTimersByTimeAsync(5000);
    expect(document.getElementById('settings-not-saved')).toBeNull();
  });

  it('a failed one that was changed again is not sent again', async () => {
    vi.useFakeTimers();
    const fetchImpl = vi.fn(async () => Response.json({}));
    configureSettingsSync({ fetchImpl });
    fetchImpl.mockImplementationOnce(() => Promise.reject(new TypeError('Failed to fetch')));
    writeSettings(
      { [theme]: 'light', 'pi-sessions:spinner-style': 'braille' },
      { storage: fakeStorage() },
    );
    writeSetting(theme, 'nord', { storage: fakeStorage() });
    await vi.advanceTimersByTimeAsync(10_000);
    expect(bodies(fetchImpl).map(({ settings, repeat }) => settings || repeat.settings)).toEqual([
      { [theme]: 'light', 'pi-sessions:spinner-style': 'braille' },
      { [theme]: 'nord' },
      { 'pi-sessions:spinner-style': 'braille' },
    ]);
  });
});

describe('writeSettings', () => {
  it('batches server-backed keys into a single POST', () => {
    const storage = fakeStorage();
    const fetchImpl = vi.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve({}) }));
    configureSettingsSync({ fetchImpl });

    writeSettings(
      { 'pi-web-theme': 'dracula', 'pi-sessions:spinner-style': 'braille' },
      { storage },
    );

    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(JSON.parse(fetchImpl.mock.calls[0][1].body)).toMatchObject({
      settings: { 'pi-web-theme': 'dracula', 'pi-sessions:spinner-style': 'braille' },
    });
  });
});

describe('hydrateSettings', () => {
  it('seeds localStorage from the server response', async () => {
    const storage = fakeStorage();
    const settings = {};
    for (const k of SERVER_SETTING_KEYS) settings[k] = 'x';
    settings['pi-web-theme'] = 'nord';
    const fetchImpl = vi.fn(() =>
      Promise.resolve({ ok: true, json: () => Promise.resolve({ settings }) }),
    );

    const result = await hydrateSettings({ fetchImpl, storage });

    expect(result['pi-web-theme']).toBe('nord');
    expect(storage.getItem('pi-web-theme')).toBe('nord');
    expect(storage.getItem('pi-sessions:spinner-style')).toBe('x');
  });

  describe('when a setting changes while the request is in flight', () => {
    const enabled = 'pi-web:v1:artifacts:enabled';
    const theme = 'pi-web-theme';

    function hydrateWithHeldReply(storage) {
      let reply;
      const fetchImpl = vi.fn((_url, init) =>
        init.method === 'POST'
          ? Promise.resolve(Response.json({}))
          : new Promise((resolve) => (reply = resolve)),
      );
      configureSettingsSync({ fetchImpl });
      const hydrated = hydrateSettings({ storage });
      return (settings) => {
        reply(Response.json({ settings }));
        return hydrated;
      };
    }

    it.each([
      ['this tab', (storage) => writeSetting(enabled, 'false', { storage })],
      ['another tab', (storage) => storage.setItem(enabled, 'false')],
    ])('keeps the value saved by %s over the older reply', async (_name, save) => {
      const storage = fakeStorage();
      storage.setItem(enabled, 'true');
      storage.setItem(theme, 'dark');
      const reply = hydrateWithHeldReply(storage);
      save(storage);
      await expect(reply({ [enabled]: 'true', [theme]: 'nord' })).resolves.toEqual({
        [enabled]: 'false',
        [theme]: 'nord',
      });
      expect(storage.getItem(enabled)).toBe('false');
      expect(storage.getItem(theme)).toBe('nord');
    });

    it('keeps a value saved before anything was cached', async () => {
      const storage = fakeStorage();
      const reply = hydrateWithHeldReply(storage);
      writeSetting(enabled, 'false', { storage });
      await reply({ [enabled]: 'true' });
      expect(storage.getItem(enabled)).toBe('false');
    });

    it('takes the reply when the cached value was cleared', async () => {
      const storage = fakeStorage();
      storage.setItem(enabled, 'false');
      const reply = hydrateWithHeldReply(storage);
      storage.removeItem(enabled);
      await reply({ [enabled]: 'true' });
      expect(storage.getItem(enabled)).toBe('true');
    });
  });

  describe('two reads that overlap', () => {
    const theme = 'pi-web-theme';
    function twoReads() {
      const storage = fakeStorage();
      storage.setItem(theme, 'dark');
      const replies = [];
      const fetchImpl = () => new Promise((resolve) => replies.push(resolve));
      const reads = [
        hydrateSettings({ fetchImpl, storage }),
        hydrateSettings({ fetchImpl, storage }),
      ];
      const answer = (nth, value) => {
        replies[nth](Response.json({ settings: { [theme]: value } }));
        return reads[nth];
      };
      return { storage, answer };
    }

    it.each([
      ['in order', [0, 1]],
      ['the other way round', [1, 0]],
    ])('end with what the later one says, answered %s', async (_name, order) => {
      const { storage, answer } = twoReads();
      for (const nth of order) await answer(nth, ['nord', 'dracula'][nth]);
      expect(storage.getItem(theme)).toBe('dracula');
    });

    it('keeps what another tab saved, also when an answer once said the same', async () => {
      const { storage, answer } = twoReads();
      await answer(0, 'nord');
      await answer(1, 'nord');
      storage.setItem(theme, 'dark');
      let reply;
      const fetchImpl = () => new Promise((resolve) => (reply = resolve));
      const read = hydrateSettings({ fetchImpl, storage });
      storage.setItem(theme, 'nord');
      reply(Response.json({ settings: { [theme]: 'dark' } }));
      await read;
      expect(storage.getItem(theme)).toBe('nord');
    });

    it('both keep what another tab saved meanwhile', async () => {
      const { storage, answer } = twoReads();
      storage.setItem(theme, 'light');
      await answer(0, 'dark');
      await answer(1, 'dark');
      expect(storage.getItem(theme)).toBe('light');
    });
  });

  it('returns null and leaves storage untouched on failure', async () => {
    const storage = fakeStorage();
    const fetchImpl = vi.fn(() => Promise.resolve({ ok: false }));
    const result = await hydrateSettings({ fetchImpl, storage });
    expect(result).toBeNull();
    expect(storage._map.size).toBe(0);
  });

  it('no-ops without a fetch impl', async () => {
    const storage = fakeStorage();
    const result = await hydrateSettings({ fetchImpl: null, storage });
    expect(result).toBeNull();
  });
});

describe('applySettingsFromServer', () => {
  it('hands changed keyboard shortcuts to the page', () => {
    const storage = fakeStorage();
    const shortcuts = (value) =>
      applySettingsFromServer({ 'pi-web:v1:shortcuts': value }, { storage });
    shortcuts('{"open-palette":"mod+j"}');
    expect(shortcutCombo('open-palette')).toBe('mod+j');
    shortcuts('');
    expect(shortcutCombo('open-palette')).toBe('mod+k');
  });

  it('writes known keys without posting', () => {
    const storage = fakeStorage();
    const fetchImpl = vi.fn();
    configureSettingsSync({ fetchImpl });
    applySettingsFromServer({ 'pi-web-theme': 'light', unknown: 'x' }, { storage });
    expect(storage.getItem('pi-web-theme')).toBe('light');
    expect(storage.getItem('unknown')).toBeNull();
    expect(fetchImpl).not.toHaveBeenCalled();
  });
});
