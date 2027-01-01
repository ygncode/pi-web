import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import vm from 'node:vm';

// The part of the Cache API that sw.js uses. It outlives the service worker.
function fakeCaches() {
  const stored = new Map();
  return {
    stored,
    save: (name, value) => stored.set(`/${name}`, JSON.stringify(value)),
    open: async () => ({
      match: async (key) => stored.has(key) && { json: async () => JSON.parse(stored.get(key)) },
      put: async (key, response) => void stored.set(key, await response.text()),
    }),
  };
}

// `replaces: false` is Safari, which ignores the tag; `renotify: false` also Firefox.
function loadServiceWorker({
  clients = [],
  caches = fakeCaches(),
  shown = [],
  replaces = true,
  renotify = true,
  setTimeout = globalThis.setTimeout,
} = {}) {
  const listeners = {};
  const notifications = [];
  const badge = { set: [], cleared: 0 };
  const opened = [];
  const self = {
    location: { origin: 'https://app.test' },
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
        const same = shown.findIndex(({ tag }) => tag === options.tag);
        if (replaces && same >= 0) shown.splice(same, 1);
        const notification = {
          title,
          ...options,
          close: () => shown.splice(shown.indexOf(notification), 1),
        };
        shown.push(notification);
      },
      getNotifications: async ({ tag }) => shown.filter((n) => n.tag === tag),
    },
  };
  const code = readFileSync(resolve(process.cwd(), '../internal/ui/embedded/assets/sw.js'), 'utf8');
  vm.runInNewContext(
    code,
    {
      ...{ self, URL, MessageChannel, setTimeout, caches, Date, Response },
      Notification: { prototype: renotify ? { renotify: false } : {} },
    },
    { filename: 'internal/ui/embedded/assets/sw.js' },
  );
  const { registration } = self;
  return { listeners, notifications, badge, opened, shown, caches, registration };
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

  it('names the swarm, and is quiet for who looks at the lead or at the one that asked', async () => {
    const news = { type: 'swarm', sessionId: 'lead', about: 's1', title: 'R', body: 'R needs you' };
    const away = loadServiceWorker({ clients: [page()] });
    await dispatchPush(away.listeners.push, news);
    await dispatchPush(away.listeners.push, { type: 'session-done', sessionId: 'x' });
    expect(away.shown.map(({ body }) => body)).toEqual(['R needs you', 'Response ready']);

    const asker = page();
    asker.postMessage = ({ sessionId }, [port]) =>
      port.postMessage(sessionId === 's1' ? LOOKING : {});
    const looking = loadServiceWorker({ clients: [asker] });
    await dispatchPush(looking.listeners.push, news);
    expect(looking.notifications).toEqual([]);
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
    machineName: 'Office PC',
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

  describe('counting', () => {
    beforeEach(() => void vi.useFakeTimers({ toFake: ['Date'] }));
    afterEach(() => void vi.useRealTimers());

    const later = (seconds) => vi.setSystemTime(Date.now() + seconds * 1000);
    const own = (sessionId) => ({ type: 'session-done', title: 'pi session', sessionId });
    const onPC = (id) => ({
      ...{ type: 'session-done', machine: 'pc', machineName: 'Office PC', title: 'pi session' },
      url: `/m/pc/session?id=${id}`,
    });
    const nightly = { type: 'schedule-done', title: 'Nightly', body: 'Done', sessionId: 'n1' };
    const texts = ({ shown }) => shown.map(({ body }) => body);
    const push = (worker, payload) => dispatchPush(worker.listeners.push, payload);
    async function send(worker, type, event) {
      const waits = [];
      worker.listeners[type]({ ...event, waitUntil: (promise) => waits.push(promise) });
      await Promise.all(waits);
    }
    const see = (worker, machineId, sessionId) =>
      send(worker, 'message', { data: { type: 'pi-session-seen', machineId, sessionId } });

    it('has one notification per machine, which counts sessions and not runs', async () => {
      const worker = loadServiceWorker();
      for (const id of ['a', 'b', 'a']) await push(worker, own(id));
      await push(worker, onPC('a'));
      expect(texts(worker)).toEqual(['2 responses ready', 'Response ready on Office PC']);
      await push(worker, onPC('b'));
      await push(worker, onPC('c'));
      expect(texts(worker)).toEqual(['2 responses ready', '3 responses ready on Office PC']);
    });

    it('counts pushes that arrive together, also after the browser stopped the worker', async () => {
      const { caches, shown } = loadServiceWorker();
      const worker = loadServiceWorker({ caches, shown });
      await Promise.all([push(worker, own('a')), push(worker, own('b'))]);
      const restarted = loadServiceWorker({ caches, shown });
      await push(restarted, own('c'));
      expect(texts(restarted)).toEqual(['3 responses ready']);
    });

    it('makes one sound in 30 seconds, over all machines, and still changes the text', async () => {
      const worker = loadServiceWorker();
      const sounds = () => worker.notifications.map(({ options }) => !options.silent);
      await push(worker, own('a'));
      later(29);
      await push(worker, onPC('a'));
      await push(worker, nightly);
      await push(worker, own('b'));
      expect(sounds()).toEqual([true, false, false, false]);
      expect(worker.notifications.at(-1).options).toMatchObject({
        body: '2 responses ready',
        renotify: false,
      });
      later(2);
      await push(worker, own('c'));
      expect(sounds().at(-1)).toBe(true);
      expect(worker.notifications.at(-1).options.renotify).toBe(true);
    });

    describe('a push that comes late', () => {
      const ended = (payload, minutesAgo) => ({
        ...payload,
        endedAt: String(Date.now() - minutesAgo * 60000),
      });
      const clock = (minutesAgo) =>
        new Date(Date.now() - minutesAgo * 60000).toLocaleTimeString([], {
          hour: 'numeric',
          minute: '2-digit',
        });

      it('says when the run ended', async () => {
        const worker = loadServiceWorker();
        await push(worker, ended(own('a'), 4));
        expect(texts(worker)).toEqual(['Response ready']);
        await push(worker, ended(own('b'), 200));
        await push(worker, ended(nightly, 90));
        expect(texts(worker)).toEqual([`2 responses ready · ${clock(200)}`, `Done · ${clock(90)}`]);
        await push(worker, ended(own('c'), 0));
        expect(texts(worker)).toEqual([`Done · ${clock(90)}`, '3 responses ready']);
      });

      it('counts several that arrive together, with one sound', async () => {
        const worker = loadServiceWorker();
        await Promise.all(
          [200, 120, 30].map((minutes, i) => push(worker, ended(onPC(`s${i}`), minutes))),
        );
        expect(texts(worker)).toEqual([`3 responses ready on Office PC · ${clock(30)}`]);
        expect(worker.notifications.filter(({ options }) => !options.silent)).toHaveLength(1);
      });
    });

    it('is silent right after a sound of the page', async () => {
      const worker = loadServiceWorker();
      worker.caches.save('sound', { at: Date.now(), byPage: true });
      await push(worker, own('a'));
      expect(worker.notifications[0].options.silent).toBe(true);
    });

    it('is not silent for hours after the clock was set back', async () => {
      const worker = loadServiceWorker();
      await push(worker, own('a'));
      later(-3600);
      await push(worker, own('b'));
      expect(worker.notifications.at(-1).options.silent).toBe(false);
    });

    it('does not bring a dismissed notification back', async () => {
      const worker = loadServiceWorker();
      await push(worker, own('a'));
      await push(worker, own('b'));
      worker.shown.length = 0;
      await see(worker, '', 'a');
      expect(worker.shown).toEqual([]);
    });

    it('leaves scheduled runs out of the count', async () => {
      const worker = loadServiceWorker();
      await push(worker, own('a'));
      await push(worker, nightly);
      await push(worker, own('b'));
      expect(texts(worker)).toEqual(['Done', '2 responses ready']);
      await send(worker, 'notificationclick', { notification: { ...worker.shown[0], close() {} } });
      expect(worker.opened).toEqual(['/session?id=n1']);
      await push(worker, own('c'));
      expect(texts(worker)).toEqual(['Done', '3 responses ready']);
    });

    it('opens the newest session on a tap and starts again', async () => {
      const worker = loadServiceWorker();
      for (const id of ['a', 'b', 'c', 'a']) await push(worker, onPC(id));
      const [notification] = worker.shown;
      await send(worker, 'notificationclick', { notification });
      expect(worker.opened).toEqual(['/m/pc/session?id=a']);
      expect(worker.shown).toEqual([]);
      await push(worker, onPC('d'));
      expect(texts(worker)).toEqual(['Response ready on Office PC']);
    });

    it('starts again after the notification was dismissed', async () => {
      const worker = loadServiceWorker();
      await push(worker, own('a'));
      await push(worker, own('b'));
      worker.shown.length = 0;
      await push(worker, own('c'));
      expect(texts(worker)).toEqual(['Response ready']);
    });

    it('leaves out a session the user has opened meanwhile', async () => {
      const worker = loadServiceWorker();
      for (const id of ['a', 'b', 'c']) await push(worker, onPC(id));
      await see(worker, '', 'c');
      await see(worker, 'pc', 'other');
      expect(worker.notifications).toHaveLength(3);
      await see(worker, 'pc', 'c');
      expect(texts(worker)).toEqual(['2 responses ready on Office PC']);
      expect(worker.notifications.at(-1).options).toMatchObject({ silent: true, renotify: false });
      await see(worker, 'pc', 'a');
      const [notification] = worker.shown;
      await send(worker, 'notificationclick', { notification });
      expect(worker.opened).toEqual(['/m/pc/session?id=b']);
    });

    it('goes away when the user has opened every session', async () => {
      const worker = loadServiceWorker();
      await push(worker, own('a'));
      await see(worker, '', 'a');
      expect(worker.shown).toEqual([]);
    });

    it('pops nothing up for an opened session where a change would', async () => {
      const worker = loadServiceWorker({ renotify: false });
      for (const id of ['a', 'b', 'c']) await push(worker, own(id));
      await see(worker, '', 'a');
      expect(worker.notifications).toHaveLength(3);
      await push(worker, own('d'));
      expect(texts(worker)).toEqual(['3 responses ready']);
    });

    it('removes the old notification where the browser does not replace it', async () => {
      const worker = loadServiceWorker({ replaces: false });
      await push(worker, own('a'));
      await push(worker, onPC('a'));
      await push(worker, own('b'));
      expect(texts(worker)).toEqual(['Response ready on Office PC', '2 responses ready']);
    });

    it('does not wait long for a browser that cannot list its notifications', async () => {
      const limits = [];
      const setTimeout = (done, ms) => limits.push(ms) && queueMicrotask(done);
      const worker = loadServiceWorker({ setTimeout });
      worker.registration.getNotifications = () => new Promise(() => {});
      await push(worker, own('a'));
      await push(worker, own('b'));
      expect(texts(worker)).toEqual(['2 responses ready']);
      const [notification] = worker.shown;
      await send(worker, 'notificationclick', { notification });
      await push(worker, own('c'));
      expect(texts(worker)).toEqual(['Response ready']);
      expect(Math.max(...limits)).toBeLessThanOrEqual(1000);
    });

    it("uses the user's language", async () => {
      const worker = loadServiceWorker();
      worker.caches.save('texts', {
        responseOne: 'Antwort bereit',
        responseOnMachineMany: '{count} Antworten bereit auf {machine}',
      });
      await push(worker, own('a'));
      await push(worker, { ...onPC('a'), machineName: 'PC {count}' });
      await push(worker, { ...onPC('b'), machineName: 'PC {count}' });
      expect(texts(worker)).toEqual(['Antwort bereit', '2 Antworten bereit auf PC {count}']);
    });
  });

  it('a tap on a notification from before the update opens its session', async () => {
    const worker = loadServiceWorker();
    const waits = [];
    worker.listeners.notificationclick({
      notification: {
        close() {},
        data: { machine: 'pirc', sessionId: '', url: '/m/pirc/session?id=s1' },
      },
      waitUntil: (promise) => waits.push(promise),
    });
    await Promise.all(waits);
    expect(worker.opened).toEqual(['/m/pirc/session?id=s1']);
  });

  it('keeps the count when a new version takes over, and drops other caches', async () => {
    const deleted = [];
    const caches = {
      keys: async () => ['old-assets', 'pi-notifications'],
      delete: async (key) => void deleted.push(key),
    };
    const { listeners } = loadServiceWorker({ caches });
    const waits = [];
    listeners.activate({ waitUntil: (promise) => waits.push(promise) });
    await Promise.all(waits);
    expect(deleted).toEqual(['old-assets']);
  });

  it.each([
    ['/m/mini/', 'https://app.test/m/mini/'],
    ['//evil.example/', ''],
    ['/\\evil.example/', ''],
    ['/\t/evil.example/', ''],
    ['https://evil.example/m/mini/', ''],
    ['javascript:alert(1)', ''],
    ['blob:https://app.test/0a1b', ''], // has the origin of this site
    ['https://', ''],
    // The path alone would be read anew as the address of another site.
    ['/.//evil.example/', 'https://app.test//evil.example/'],
    ['/m/..//evil.example/', 'https://app.test//evil.example/'],
    ['https://app.test//evil.example/', 'https://app.test//evil.example/'],
    [undefined, ''],
    [null, ''],
  ])('a push of another computer with the address %j opens only this site', async (url, target) => {
    const { listeners, notifications } = loadServiceWorker();
    const body = 'win wants to start work on mini';
    await dispatchPush(listeners.push, { type: 'control', title: 'win', body, url });
    expect(notifications).toHaveLength(1);
    expect(notifications[0].options.body).toBe(body);
    expect(notifications[0].options.data.opens).toBe(target);
  });

  it('opens the machine where another computer asks for work, not an open page', async () => {
    const open = page(); // of another machine
    const { listeners, opened, shown } = loadServiceWorker({ clients: [open] });
    await dispatchPush(listeners.push, {
      type: 'control',
      title: 'win',
      body: 'x',
      url: '/m/mini/',
    });
    const waits = [];
    listeners.notificationclick({
      notification: shown[0],
      waitUntil: (promise) => waits.push(promise),
    });
    await Promise.all(waits);
    expect(opened).toEqual(['https://app.test/m/mini/']);
    expect(open.focus).not.toHaveBeenCalled();
  });
});
