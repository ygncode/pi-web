import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import vm from 'node:vm';

function loadServiceWorker({ clients = [] } = {}) {
  const listeners = {};
  const notifications = [];
  const badge = { set: [], cleared: 0 };
  const opened = [];
  const self = {
    addEventListener(type, handler) {
      listeners[type] = handler;
    },
    skipWaiting() {},
    navigator: {
      setAppBadge: async (n) => {
        badge.set.push(n);
      },
      clearAppBadge: async () => {
        badge.cleared += 1;
      },
    },
    clients: {
      claim() {},
      matchAll: async () => clients,
      openWindow: async (url) => void opened.push(url),
    },
    registration: {
      showNotification: async (title, options) => {
        notifications.push({ title, options });
      },
    },
  };
  const code = readFileSync(resolve(process.cwd(), '../internal/ui/embedded/assets/sw.js'), 'utf8');
  vm.runInNewContext(code, { self, URL }, { filename: 'internal/ui/embedded/assets/sw.js' });
  return { listeners, notifications, badge, opened };
}

async function dispatchPush(
  listener,
  payload = { title: 'pi session', body: 'Response ready', sessionId: 's1' },
) {
  const waits = [];
  listener({
    data: { json: () => payload },
    waitUntil: (promise) => waits.push(promise),
  });
  await Promise.all(waits);
}

describe('push service worker notifications', () => {
  it('suppresses system push notifications while an app window is visible', async () => {
    const { listeners, notifications } = loadServiceWorker({
      clients: [{ visibilityState: 'visible', url: 'http://localhost/session?id=s1' }],
    });

    await dispatchPush(listeners.push);

    expect(notifications).toEqual([]);
  });

  it('suppresses system push notifications while an app window is focused', async () => {
    const { listeners, notifications } = loadServiceWorker({
      clients: [{ focused: true, url: 'http://localhost/session?id=s1' }],
    });

    await dispatchPush(listeners.push);

    expect(notifications).toEqual([]);
  });

  it('shows system push notifications when the app is backgrounded or locked', async () => {
    const { listeners, notifications } = loadServiceWorker({
      clients: [{ visibilityState: 'hidden', url: 'http://localhost/session?id=s1' }],
    });

    await dispatchPush(listeners.push);

    expect(notifications).toHaveLength(1);
    expect(notifications[0]).toMatchObject({
      title: 'pi session',
      options: { body: 'Response ready', silent: false, data: { sessionId: 's1' } },
    });
  });

  it('shows system push notifications when the app is closed', async () => {
    const { listeners, notifications } = loadServiceWorker({ clients: [] });

    await dispatchPush(listeners.push);

    expect(notifications).toHaveLength(1);
  });

  it('sets an app-icon badge when showing a background notification', async () => {
    const { listeners, badge } = loadServiceWorker({ clients: [] });

    await dispatchPush(listeners.push);

    expect(badge.set).toEqual([1]);
  });

  it('does not badge when a foreground window suppresses the notification', async () => {
    const { listeners, badge } = loadServiceWorker({
      clients: [{ visibilityState: 'visible', url: 'http://localhost/session?id=s1' }],
    });

    await dispatchPush(listeners.push);

    expect(badge.set).toEqual([]);
  });

  it('clears the app-icon badge when a notification is clicked', async () => {
    const { listeners, badge } = loadServiceWorker({ clients: [] });

    const waits = [];
    listeners.notificationclick({
      notification: { close() {}, data: { sessionId: 's1' } },
      waitUntil: (promise) => waits.push(promise),
    });
    await Promise.all(waits);

    expect(badge.cleared).toBe(1);
  });

  it('focuses the tab of this pi-web, not the same session id on another machine', async () => {
    const focused = [];
    const tab = (url) => ({ url, focus: async () => focused.push(url) });
    const { listeners } = loadServiceWorker({
      clients: [
        tab('http://localhost/m/pirc/session?id=s1'),
        tab('http://localhost/session?id=s1&leafId=x'),
      ],
    });
    const waits = [];
    listeners.notificationclick({
      notification: { close() {}, data: { sessionId: 's1' } },
      waitUntil: (promise) => waits.push(promise),
    });
    await Promise.all(waits);
    expect(focused).toEqual(['http://localhost/session?id=s1&leafId=x']);
  });

  describe('for a session on another machine', () => {
    const payload = {
      type: 'session-done',
      machine: 'pirc',
      url: '/m/pirc/session?id=s1',
      title: 'pi session',
      body: 'Response ready on Office PC',
    };
    const focused = [];
    const tab = (url) => ({ url, focus: async () => focused.push(url) });
    async function tap(clients) {
      const worker = loadServiceWorker({ clients });
      await dispatchPush(worker.listeners.push, payload);
      const { options } = worker.notifications[0];
      const waits = [];
      worker.listeners.notificationclick({
        notification: { close() {}, data: options.data },
        waitUntil: (promise) => waits.push(promise),
      });
      await Promise.all(waits);
      return { ...worker, options };
    }

    it('opens it on that machine, although the hub has the same session id', async () => {
      const { opened, options } = await tap([tab('http://localhost/session?id=s1')]);
      expect(options).toMatchObject({
        body: 'Response ready on Office PC',
        tag: 'pi-session-done-pirc',
      });
      expect(opened).toEqual(['/m/pirc/session?id=s1']);
      expect(focused).toEqual([]);
    });

    it('focuses the tab that shows it', async () => {
      const { opened } = await tap([
        tab('http://localhost/m/work/session?id=s1'),
        tab('http://localhost/m/pirc/session?id=s1'),
      ]);
      expect(opened).toEqual([]);
      expect(focused).toEqual(['http://localhost/m/pirc/session?id=s1']);
    });
  });
});
