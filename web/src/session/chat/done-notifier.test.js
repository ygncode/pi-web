import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  notifyDone,
  setupAppBadgeClearing,
  clearAppBadge,
  DONE_NOTIFY_STORAGE_KEY,
  renewPushSubscription,
} from './done-notifier.js';

function makeStorage(enabled = true) {
  const map = { [DONE_NOTIFY_STORAGE_KEY]: String(enabled) };
  return {
    getItem: (k) => map[k] ?? null,
    setItem: (k, v) => {
      map[k] = v;
    },
  };
}

function makeWindow({ badgeApi = true } = {}) {
  const badge = { set: [], cleared: 0 };
  const nav = badgeApi
    ? {
        setAppBadge: vi.fn(async (n) => {
          badge.set.push(n);
        }),
        clearAppBadge: vi.fn(async () => {
          badge.cleared += 1;
        }),
      }
    : {};
  return {
    windowImpl: { navigator: nav, Audio: null, Notification: null, addEventListener: vi.fn() },
    badge,
  };
}

describe('notifyDone — app badge', () => {
  it('sets badge when document is hidden', () => {
    const { windowImpl, badge } = makeWindow();
    notifyDone({ windowImpl, documentImpl: { hidden: true }, storage: makeStorage(true) });
    expect(badge.set).toEqual([1]);
  });

  it('does not set badge when document is visible', () => {
    const { windowImpl, badge } = makeWindow();
    notifyDone({ windowImpl, documentImpl: { hidden: false }, storage: makeStorage(true) });
    expect(badge.set).toEqual([]);
  });

  it('does not set badge when notifications are disabled', () => {
    const { windowImpl, badge } = makeWindow();
    notifyDone({ windowImpl, documentImpl: { hidden: true }, storage: makeStorage(false) });
    expect(badge.set).toEqual([]);
  });

  it('does nothing when Badging API is unavailable', () => {
    const { windowImpl } = makeWindow({ badgeApi: false });
    expect(() =>
      notifyDone({ windowImpl, documentImpl: { hidden: true }, storage: makeStorage(true) }),
    ).not.toThrow();
  });
});

describe('notifyDone — desktop notification', () => {
  function shown(options) {
    const Notification = vi.fn(function () {});
    Notification.permission = 'granted';
    notifyDone({
      windowImpl: { Notification, navigator: {} },
      documentImpl: { hidden: true },
      storage: makeStorage(true),
      ...options,
    });
    const [title, { body, tag }] = Notification.mock.calls[0];
    return { title, body, tag };
  }

  it('says the same as the push for the same run', () => {
    expect(shown({})).toEqual({
      title: 'pi session',
      body: 'Response ready',
      tag: 'pi-session-done',
    });
    expect(shown({ machineId: 'pirc', machineName: 'Office PC' })).toEqual({
      title: 'pi session',
      body: 'Response ready on Office PC',
      tag: 'pi-session-done-pirc',
    });
  });
});

describe('notifyDone — sound', () => {
  afterEach(() => void vi.unstubAllGlobals());

  async function finish({ sound, play = vi.fn(async () => {}), hidden = false } = {}) {
    const put = vi.fn(async () => {});
    const match = async () => sound && new Response(JSON.stringify({ at: Date.now(), ...sound }));
    vi.stubGlobal('caches', { open: async () => ({ match, put }) });
    const Notification = Object.assign(function () {}, { permission: 'granted' });
    const Audio = function () {
      return { play };
    };
    const noticed = await notifyDone({
      windowImpl: { Audio, Notification, navigator: {} },
      documentImpl: { hidden },
      storage: makeStorage(true),
    });
    return { played: play.mock.calls.length, noted: put.mock.calls.length, noticed };
  }
  const refused = () => vi.fn(async () => Promise.reject(new Error('NotAllowedError')));

  it('is left out right after one of a notification', async () => {
    expect(await finish({ sound: {} })).toEqual({ played: 0, noted: 0, noticed: false });
  });

  it('is played and noted, also right after another one of the page', async () => {
    expect(await finish()).toEqual({ played: 1, noted: 1, noticed: true });
    expect(await finish({ sound: { byPage: true } })).toEqual({
      played: 1,
      noted: 1,
      noticed: true,
    });
  });

  it('does not count when the browser refused to play it', async () => {
    expect(await finish({ play: refused() })).toEqual({ played: 1, noted: 0, noticed: false });
    expect(await finish({ play: refused(), hidden: true })).toMatchObject({
      noted: 0,
      noticed: true, // by the notification of the page
    });
  });
});

describe('clearAppBadge', () => {
  it('calls navigator.clearAppBadge', () => {
    const { windowImpl, badge } = makeWindow();
    clearAppBadge({ windowImpl });
    expect(badge.cleared).toBe(1);
  });

  it('does nothing when Badging API is unavailable', () => {
    const { windowImpl } = makeWindow({ badgeApi: false });
    expect(() => clearAppBadge({ windowImpl })).not.toThrow();
  });
});

describe('setupAppBadgeClearing', () => {
  it('stops clearing the badge once cleaned up', () => {
    const clearAppBadge = vi.fn(() => Promise.resolve());
    const documentImpl = Object.assign(new EventTarget(), { hidden: false });
    const windowImpl = Object.assign(new EventTarget(), { navigator: { clearAppBadge } });
    const cleanup = setupAppBadgeClearing({ documentImpl, windowImpl });
    cleanup();
    clearAppBadge.mockClear();
    documentImpl.dispatchEvent(new Event('visibilitychange'));
    windowImpl.dispatchEvent(new Event('focus'));
    expect(clearAppBadge).not.toHaveBeenCalled();
  });

  it('clears badge immediately if document is already visible', () => {
    const { windowImpl, badge } = makeWindow();
    const listeners = {};
    const documentImpl = {
      hidden: false,
      addEventListener: (type, fn) => {
        listeners[type] = fn;
      },
    };
    windowImpl.addEventListener = (type, fn) => {
      listeners[type] = fn;
    };

    setupAppBadgeClearing({ documentImpl, windowImpl });

    expect(badge.cleared).toBe(1);
  });

  it('clears badge on visibilitychange when page becomes visible', () => {
    const { windowImpl, badge } = makeWindow();
    const listeners = {};
    const documentImpl = {
      hidden: true,
      addEventListener: (type, fn) => {
        listeners[type] = fn;
      },
    };
    windowImpl.addEventListener = (type, fn) => {
      listeners[type] = fn;
    };

    setupAppBadgeClearing({ documentImpl, windowImpl });
    expect(badge.cleared).toBe(0);

    documentImpl.hidden = false;
    listeners['visibilitychange']();
    expect(badge.cleared).toBe(1);
  });

  it('clears badge on window focus', () => {
    const { windowImpl, badge } = makeWindow();
    const listeners = {};
    const documentImpl = {
      hidden: false,
      addEventListener: (type, fn) => {
        listeners[type] = fn;
      },
    };
    windowImpl.addEventListener = (type, fn) => {
      listeners[type] = fn;
    };

    setupAppBadgeClearing({ documentImpl, windowImpl });
    badge.cleared = 0; // reset after the initial clear

    listeners['focus']();
    expect(badge.cleared).toBe(1);
  });
});

describe('renewPushSubscription', () => {
  afterEach(() => {
    localStorage.clear();
    vi.unstubAllGlobals();
  });

  it.each([
    ['true', ['/api/push/vapid', '/api/push/subscribe']],
    ['false', []],
  ])('with the setting %s asks for %j', async (setting, asked) => {
    localStorage.setItem('pi-share:v1:notify-on-done', setting);
    const fetchImpl = vi.fn(async () => ({ ok: true, json: async () => ({ publicKey: 'AAAA' }) }));
    vi.stubGlobal('fetch', fetchImpl);
    const pushManager = { getSubscription: async () => ({ endpoint: 'https://push.test/1' }) };
    const navigator = { serviceWorker: { ready: Promise.resolve({ pushManager }) } };
    renewPushSubscription({ windowImpl: { navigator, PushManager: class {} } });
    await new Promise((resolve) => setTimeout(resolve));
    expect(fetchImpl.mock.calls.map(([url]) => url)).toEqual(asked);
  });
});
