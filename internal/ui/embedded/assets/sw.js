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
      await Promise.all(keys.map((k) => caches.delete(k)));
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
    const pages = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const message = {
      type: 'pi-session-done',
      machineId: data.machine || '',
      sessionId: data.sessionId || sessionIdIn(data.url),
      alwaysShown: isSchedule,
    };
    // This also tells the pages about the run, so that none announces it again.
    const answered = await Promise.all(pages.map((page) => askPage(page, message)));
    if (!isSchedule && answered.some((answer) => answer.looking)) return;

    const title = data.title || 'pi session';
    // One per machine, and the same as the page's own (done-notifier.js), so that
    // the two replace each other.
    const doneTag = data.machine ? `pi-session-done-${data.machine}` : 'pi-session-done';
    const options = {
      body: data.body || 'Response ready',
      icon: '/icon.svg',
      badge: '/icon.svg',
      tag: isSchedule ? `pi-schedule-${data.sessionId || data.url || ''}` : doneTag,
      renotify: true,
      data: {
        machine: data.machine || '',
        sessionId: data.sessionId || '',
        url: data.url || '',
      },
      // Phones play their default notification sound when this fires.
      silent: answered.some((answer) => answer.announced),
    };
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
    await self.registration.showNotification(title, options);
  })());
});

function sessionIdIn(url) {
  return (url && new URL(url, 'http://localhost').searchParams.get('id')) || '';
}

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const { machine, sessionId, url } = event.notification.data || {};
  const target = url || (sessionId ? `/session?id=${encodeURIComponent(sessionId)}` : '/');
  event.waitUntil((async () => {
    try {
      if (self.navigator && self.navigator.clearAppBadge) {
        await self.navigator.clearAppBadge();
      }
    } catch (_) {}
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const message = {
      type: 'pi-session-shown',
      machineId: machine || '',
      sessionId: sessionId || sessionIdIn(url),
    };
    const answers =
      target === '/'
        ? all.map(() => ({ shown: true }))
        : await Promise.all(all.map((client) => askPage(client, message)));
    const page = all[answers.findIndex((answer) => answer.shown)];
    if (page) return page.focus();
    if (self.clients.openWindow) return self.clients.openWindow(target);
  })());
});
