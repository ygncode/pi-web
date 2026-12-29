import { describe, expect, it, vi } from 'vitest';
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
  vm.runInNewContext(
    code,
    { self, URL, MessageChannel, setTimeout },
    { filename: 'internal/ui/embedded/assets/sw.js' },
  );
  return { listeners, notifications, badge, opened };
}

// A page of the app. `answer` is what done-cue.js on it says; null for a page
// that has another session, or none.
function page(answer = null, { visibilityState = 'visible', focused = true } = {}) {
  const asked = [];
  return {
    visibilityState,
    focused,
    asked,
    focus: vi.fn(),
    postMessage(message, [port]) {
      const { answerBy, ...question } = message;
      expect(answerBy).toBeGreaterThan(Date.now() - 1000);
      asked.push(question);
      if (answer) port.postMessage(answer);
    },
  };
}
const LOOKING = { shown: true, looking: true };
const HIDDEN = { visibilityState: 'hidden', focused: false };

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
  it('shows nothing while the user looks at the session', async () => {
    const open = page(LOOKING);
    const { listeners, notifications, badge } = loadServiceWorker({
      clients: [page(), page({ shown: true, looking: false }, HIDDEN), open],
    });
    await dispatchPush(listeners.push);
    expect(notifications).toEqual([]);
    expect(badge.set).toEqual([]);
    expect(open.asked).toEqual([
      { type: 'pi-session-done', machineId: '', sessionId: 's1', alwaysShown: false },
    ]);
  });

  it.each([
    ['another session, Settings or Schedules is on screen', page()],
    ['the session is open behind another app', page({ shown: true, looking: false }, HIDDEN)],
  ])('shows one when %s', async (_, open) => {
    const { listeners, notifications } = loadServiceWorker({ clients: [open] });
    await dispatchPush(listeners.push);
    expect(notifications).toHaveLength(1);
    expect(notifications[0]).toMatchObject({
      title: 'pi session',
      options: { body: 'Response ready', silent: false, data: { sessionId: 's1' } },
    });
  });

  it('asks for the machine too', async () => {
    const open = page();
    const { listeners } = loadServiceWorker({ clients: [open] });
    await dispatchPush(listeners.push, { machine: 'pirc', url: '/m/pirc/session?id=a%26b' });
    expect(open.asked[0]).toMatchObject({ machineId: 'pirc', sessionId: 'a&b' });
  });

  it('makes no second sound when the page has announced the run', async () => {
    const { listeners, notifications } = loadServiceWorker({
      clients: [page({ shown: true, looking: false, announced: true }, HIDDEN)],
    });
    await dispatchPush(listeners.push);
    expect(notifications[0].options.silent).toBe(true);
  });

  it('always shows a scheduled run, and tells the page so', async () => {
    const open = page(LOOKING);
    const { listeners, notifications } = loadServiceWorker({ clients: [open] });
    await dispatchPush(listeners.push, { type: 'schedule-done', sessionId: 's1', title: 'N' });
    expect(notifications).toHaveLength(1);
    expect(open.asked[0].alwaysShown).toBe(true);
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

  it('does not badge the app the user is in', async () => {
    const { listeners, notifications, badge } = loadServiceWorker({ clients: [page()] });
    await dispatchPush(listeners.push);
    expect(notifications).toHaveLength(1);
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

  async function tap(clients, payload) {
    const worker = loadServiceWorker({ clients: [] });
    await dispatchPush(worker.listeners.push, payload);
    const { options } = worker.notifications[0];
    const tapped = loadServiceWorker({ clients });
    const waits = [];
    tapped.listeners.notificationclick({
      notification: { close() {}, data: options.data },
      waitUntil: (promise) => waits.push(promise),
    });
    await Promise.all(waits);
    return { opened: tapped.opened, options };
  }
  const remote = {
    type: 'session-done',
    machine: 'pirc',
    url: '/m/pirc/session?id=s1',
    title: 'pi session',
    body: 'Response ready on Office PC',
  };

  it('a tap focuses the page that shows the session', async () => {
    const [other, shows] = [page(), page({ shown: true, looking: false })];
    const { opened, options } = await tap([other, shows], remote);
    expect(options).toMatchObject({ body: remote.body, tag: 'pi-session-done-pirc' });
    expect(shows.asked).toEqual([{ type: 'pi-session-shown', machineId: 'pirc', sessionId: 's1' }]);
    expect(shows.focus).toHaveBeenCalledOnce();
    expect(other.focus).not.toHaveBeenCalled();
    expect(opened).toEqual([]);
  });

  it('a tap opens the session when no page shows it', async () => {
    const leaving = page({ shown: false, looking: false });
    expect((await tap([page(), leaving], remote)).opened).toEqual(['/m/pirc/session?id=s1']);
    expect((await tap([page()], { sessionId: 's1' })).opened).toEqual(['/session?id=s1']);
    expect(leaving.focus).not.toHaveBeenCalled();
  });
});
