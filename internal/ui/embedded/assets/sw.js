// Minimal service worker — present so the page is installable as a PWA.
// We intentionally don't cache: pi-web is a live view of local session files
// (SSE for status, streaming chat). Stale cached HTML/JSON would mislead
// the user.
//
// The fetch listener is a no-op (no respondWith) — Chrome accepts that
// for installability and the browser handles every request natively. An
// earlier version called respondWith(fetch(event.request)) which forwarded
// every request through the SW; that added latency to SSE/EventSource and,
// when the server briefly went down, could surface as "Failed to load
// module script: text/html" errors on lazy-loaded JS chunks.

const VERSION = 'v5-purge-caches';

// What must outlive this worker, which the browser stops after seconds without
// work: `texts` and `sound` (notification-state.js writes them too) and, per
// machine, the finished sessions its notification counts, the newest last.
const STATE_CACHE = 'pi-notifications';

async function readState(name) {
  try {
    const saved = await (await caches.open(STATE_CACHE)).match(`/${name}`);
    return saved ? await saved.json() : null;
  } catch (_) {
    return null;
  }
}

async function writeState(name, value) {
  try {
    await (await caches.open(STATE_CACHE)).put(`/${name}`, new Response(JSON.stringify(value)));
  } catch (_) {}
}

// Pushes can arrive together. One at a time, so that each counts the one before.
let lastTurn = Promise.resolve();
function inTurn(work) {
  const turn = lastTurn.then(work);
  lastTurn = turn.catch(() => {});
  return turn;
}

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    // Older service-worker versions cached app assets via the Cache API. A
    // stale entry can pin the page to an outdated bundle, so purge everything
    // when this (no-cache) worker takes over.
    try {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k !== STATE_CACHE).map((k) => caches.delete(k)));
    } catch (_) {}
    await self.clients.claim();
  })());
});

// How long a page has to answer. Must stay below the second in which Firefox
// lets a click on a notification open a window.
const ANSWER_MS = 500;

// Asks a page about a session. WindowClient.url cannot tell: it stays the address
// the page was loaded with while the app moves from session to session. Only a
// page with that session answers, see done-cue.js: { shown, looking, announced }.
function askPage(client, message) {
  return new Promise((resolve) => {
    const { port1, port2 } = new MessageChannel();
    port1.onmessage = (event) => resolve(event.data);
    setTimeout(() => resolve({}), ANSWER_MS);
    // A page the system froze reads this only when the user is back.
    client.postMessage({ ...message, answerBy: Date.now() + ANSWER_MS }, [port2]);
  });
}

// Web Push: show a system notification when the server reports the
// assistant is done. Payload is JSON: { title, body, type } with sessionId for a
// session of this pi-web, or machine and url for one on another machine: two
// machines can have the same session id.
// Nothing is shown while the user looks at exactly that session: its page plays
// the done sound itself. Without an answer the notification is shown, because one
// too many is better than a lost one.
// A machine has one notification, which counts its finished sessions.
// The push service keeps a push for hours for a device that is offline. One that
// comes late says when the run ended, because the system shows when it arrived.
self.addEventListener('push', (event) => {
  event.waitUntil((async () => {
    let data = {};
    try {
      data = event.data ? event.data.json() : {};
    } catch (_) {
      data = { title: 'pi session', body: 'Response ready' };
    }

    // Scheduled runs fire in the background, so they're always shown.
    const isSchedule = data.type === 'schedule-done';
    const isSwarm = data.type === 'swarm';
    const pages = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const message = {
      type: 'pi-session-done',
      machineId: data.machine || '',
      sessionId: data.sessionId || sessionIdIn(data.url),
      alwaysShown: isSchedule,
    };
    // This also tells the pages about the run, so that none announces it again.
    const asked = [message];
    // News of a swarm open its lead, but can be about another session.
    if (isSwarm && data.about && data.about !== message.sessionId) asked.push({ ...message, sessionId: data.about });
    const answered = await Promise.all(pages.flatMap((page) => asked.map((each) => askPage(page, each))));
    if (!isSchedule && answered.some((answer) => answer.looking)) return;

    // Badge the app icon so the user notices even after the banner is gone.
    // Cleared when the app is opened/focused (notificationclick + page
    // visibility handler), so not while it already is. No-op where the Badging
    // API is unsupported.
    const inFront = pages.some((page) => page.focused);
    try {
      if (!inFront && self.navigator && self.navigator.setAppBadge) {
        await self.navigator.setAppBadge(1);
      }
    } catch (_) {}

    await inTurn(async () => {
      const sound = await readState('sound');
      const sinceSound = Date.now() - (sound ? sound.at : 0);
      const isQuietTime = sinceSound >= 0 && sinceSound < SOUND_PAUSE_MS;
      const silent = isQuietTime || answered.some((answer) => answer.announced);
      if (!silent) await writeState('sound', { at: Date.now() });
      const about = {
        title: data.title || 'pi session',
        machine: message.machineId,
        machineName: data.machineName || message.machineId,
        sessionId: message.sessionId,
        isSchedule: isSchedule || isSwarm, // opens its own session, and counts no others
        lateTime: lateTime(Number(data.endedAt)),
        // Work that another computer asks for. Its card is only on the pages of one machine.
        opens: data.type === 'control' ? ownPage(data.url) : '',
      };
      if (isSchedule || isSwarm || !about.sessionId) {
        const kind = about.opens ? 'control' : isSwarm ? 'swarm' : 'schedule';
        const tag = `pi-${kind}-${data.url || about.sessionId}`;
        await show(about, { tag, body: data.body || 'Response ready', silent });
        return;
      }
      // The user can also have dismissed it. Not every browser tells, so look.
      const shown = await shownWith(doneTag(about.machine));
      const isGone = shown && shown.length === 0;
      const counted = (!isGone && (await readState(readyKey(about.machine)))) || [];
      const ready = [...counted.filter((id) => id !== about.sessionId), about.sessionId];
      await writeState(readyKey(about.machine), ready);
      await showReady(about, ready, silent);
    });
  })());
});

const LATE_MS = 5 * 60000;

// "14:05" in the device's own style, or '' for a run that ended just now.
function lateTime(endedAt) {
  if (!endedAt || Date.now() - endedAt < LATE_MS) return '';
  return new Date(endedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

// Notifications make at most one sound in this time.
const SOUND_PAUSE_MS = 30000;

const readyKey = (machine) => `ready-${machine}`;
// The same as the page's own notification has (done-notifier.js).
const doneTag = (machine) => (machine ? `pi-session-done-${machine}` : 'pi-session-done');

// Null without an answer in time. Chromium took 20 seconds on a Linux computer
// without a notification service; showing a notification must not wait for that.
function shownWith(tag) {
  return Promise.race([
    self.registration.getNotifications({ tag }).catch(() => null),
    new Promise((resolve) => setTimeout(() => resolve(null), LIST_MS)),
  ]);
}
const LIST_MS = 1000;

// Until a page has saved the translated ones.
const ENGLISH = {
  responseOne: 'Response ready',
  responseMany: '{count} responses ready',
  responseOnMachineOne: 'Response ready on {machine}',
  responseOnMachineMany: '{count} responses ready on {machine}',
};

async function showReady(about, ready, silent) {
  const texts = { ...ENGLISH, ...(await readState('texts')) };
  const where = about.machine ? 'OnMachine' : '';
  const text = texts[`response${where}${ready.length === 1 ? 'One' : 'Many'}`];
  const values = { count: ready.length, machine: about.machineName };
  const body = text.replace(/\{(\w+)\}/g, (_, name) => values[name]);
  await show(about, { tag: doneTag(about.machine), body, silent });
}

async function show(about, { tag, body, silent }) {
  const shownAt = `${Date.now()}-${Math.random()}`;
  await self.registration.showNotification(about.title, {
    body: about.lateTime ? `${body} · ${about.lateTime}` : body,
    icon: '/icon-192.png',
    // Android takes only the shape of this one, for the bar at the top.
    badge: '/badge-96.png',
    tag,
    // A silent one only changes the text, without popping up again.
    renotify: !silent,
    silent,
    data: { ...about, shownAt },
  });
  // Safari ignores the tag and keeps the old one beside the new one.
  for (const old of (await shownWith(tag)) || []) {
    if (old.data && old.data.shownAt !== shownAt) old.close();
  }
}

// done-cue.js says when the user looks at a session: it is not news any more.
self.addEventListener('message', (event) => {
  const { type, machineId, sessionId } = event.data || {};
  if (type !== 'pi-session-seen') return;
  event.waitUntil(inTurn(async () => {
    const counted = (await readState(readyKey(machineId))) || [];
    if (!counted.includes(sessionId)) return;
    const ready = counted.filter((id) => id !== sessionId);
    await writeState(readyKey(machineId), ready);
    const shown = (await shownWith(doneTag(machineId))) || [];
    if (ready.length === 0) {
      for (const notification of shown) notification.close();
    } else if (shown.length > 0 && 'renotify' in Notification.prototype) {
      // Other browsers would pop it up again. There the next one has the right count.
      await showReady(shown[0].data, ready, true);
    }
  }));
});

// The whole address of a page of this site, '' for any other. Not only its path: that
// can begin with "//" and would then be read as another site.
function ownPage(address) {
  if (typeof address !== 'string') return '';
  try {
    const url = new URL(address, self.location.origin);
    // Not by the origin: a blob: address has that of the site that made it.
    return url.href.startsWith(`${self.location.origin}/`) ? url.href : '';
  } catch (_) {
    return '';
  }
}

function sessionIdIn(url) {
  try {
    return (url && new URL(url, 'http://localhost').searchParams.get('id')) || '';
  } catch (_) {
    return ''; // A push must be shown whatever its address is.
  }
}

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const about = event.notification.data || {};
  const machine = about.machine || '';
  event.waitUntil((async () => {
    try {
      if (self.navigator && self.navigator.clearAppBadge) {
        await self.navigator.clearAppBadge();
      }
    } catch (_) {}
    // An open page can be one of another machine: not that one, and it keeps its place.
    if (about.opens) return self.clients.openWindow && self.clients.openWindow(about.opens);
    // `url` is from a notification shown before this version.
    let sessionId = about.sessionId || sessionIdIn(about.url);
    if (sessionId && !about.isSchedule) {
      await inTurn(async () => {
        const ready = (await readState(readyKey(machine))) || [];
        sessionId = ready.at(-1) || sessionId;
        await writeState(readyKey(machine), []);
      });
    }
    const page = machine ? `/m/${machine}/session` : '/session';
    const target = sessionId ? `${page}?id=${encodeURIComponent(sessionId)}` : '/';
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const message = { type: 'pi-session-shown', machineId: machine, sessionId };
    const answers =
      target === '/'
        ? all.map(() => ({ shown: true }))
        : await Promise.all(all.map((client) => askPage(client, message)));
    const open = all[answers.findIndex((answer) => answer.shown)];
    if (open) return open.focus();
    if (self.clients.openWindow) return self.clients.openWindow(target);
  })());
});
