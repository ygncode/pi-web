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

// Web Push: show a system notification when the server reports the
// assistant is done. Payload is JSON: { title, body, type } with sessionId for a
// session of this pi-web, or machine and url for one on another machine: two
// machines can have the same session id.
// If the app is already open and visible, suppress the system push: the page
// handles the foreground "done" cue itself (including done.mp3). When the
// screen is locked/backgrounded or the app is closed, no visible client exists,
// so the push notification is shown normally.
self.addEventListener('push', (event) => {
  event.waitUntil((async () => {
    let data = {};
    try {
      data = event.data ? event.data.json() : {};
    } catch (_) {
      data = { title: 'pi session', body: 'Response ready' };
    }

    // Scheduled runs fire in the background regardless of whether the app is
    // open, so they're always shown. The "response ready" cue for a session the
    // user is actively watching is suppressed when a foreground client exists —
    // the page handles that cue itself (including done.mp3).
    const isSchedule = data.type === 'schedule-done';
    if (!isSchedule) {
      const clientsList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      const hasForegroundClient = clientsList.some((client) => {
        // WindowClient.visibilityState is the ideal signal. Some browsers expose
        // WindowClient.focused instead/also, so treat either as foreground.
        return client.visibilityState === 'visible' || client.focused === true;
      });
      if (hasForegroundClient) return;
    }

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
      data: { sessionId: data.sessionId || '', url: data.url || '' },
      // Phones play their default notification sound when this fires.
      silent: false,
    };
    // Badge the app icon so the user notices even after the banner is gone.
    // Cleared when the app is opened/focused (notificationclick + page
    // visibility handler). No-op where the Badging API is unsupported.
    try {
      if (self.navigator && self.navigator.setAppBadge) {
        await self.navigator.setAppBadge(1);
      }
    } catch (_) {}
    await self.registration.showNotification(title, options);
  })());
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const { sessionId, url } = event.notification.data || {};
  const target = url || (sessionId ? `/session?id=${encodeURIComponent(sessionId)}` : '/');
  event.waitUntil((async () => {
    try {
      if (self.navigator && self.navigator.clearAppBadge) {
        await self.navigator.clearAppBadge();
      }
    } catch (_) {}
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of all) {
      // The path counts too: /m/<id>/session?id=… is another machine's.
      const { pathname, searchParams, origin } = new URL(client.url);
      const wanted = new URL(target, origin);
      const showsTarget =
        target === '/' ||
        (pathname === wanted.pathname && searchParams.get('id') === wanted.searchParams.get('id'));
      if (showsTarget && 'focus' in client) {
        return client.focus();
      }
    }
    if (self.clients.openWindow) return self.clients.openWindow(target);
  })());
});
