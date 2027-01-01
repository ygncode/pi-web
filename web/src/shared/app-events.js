import { ACCOUNT_CHANGED, isServiceMode } from './line-events.js';
import { apiUrl } from './machine.js';
import { readSettings, settingsForOwner } from './settings-store.js';
import { fetchThemes } from './user-themes.js';
import { pageMachineId } from './view-machine.svelte.js';

// Shared subscriptions for named SSE events. Consumers share one EventSource
// per URL (machine and topic): browsers cap parallel
// HTTP/1.1 connections per host at six, and a session tab already holds the
// per-session stream, so a stream per consumer starves fetches once a couple of
// tabs are open. For the same reason a page on another machine opens no stream
// to the hub: it fetches the hub's settings and themes when it is shown again.
function parseJSON(data) {
  try {
    return JSON.parse(data);
  } catch {
    return null;
  }
}

const streamsByImpl = new Map();

function topicsFor(EventSourceImpl) {
  let topics = streamsByImpl.get(EventSourceImpl);
  if (!topics) {
    topics = new Map();
    streamsByImpl.set(EventSourceImpl, topics);
  }
  return topics;
}

function attachDispatcher(entry, event) {
  if (entry.attached.has(event)) return;
  entry.attached.add(event);
  const stream = entry.stream;
  stream.addEventListener(event, (message) => {
    if (entry.stream !== stream) return;
    const payload = event === 'message' ? message.data : parseJSON(message.data);
    for (const handler of entry.listeners.get(event) ?? []) handler(payload);
  });
}

// Whether the __all__ stream also carries the other machines' events, as
// `machine-event`. Set by other-machines.svelte.js, which this file must not
// import: it subscribes here.
let allMachines = false;

// The one machine whose __all__ stream may be open. A page that is on its way out
// still subscribes to the machine it was built for; without this it would hold a
// third stream, or reopen one after the switch. Null until the router sets it.
let streamedMachine = null;

/** Closes every other machine's __all__ stream and opens this one's, if wanted. */
export function streamMachine(machineId) {
  streamedMachine = machineId;
  for (const [, topics] of streamsByImpl) {
    for (const entry of topics.values()) if (!mayStream(entry)) closeStream(entry);
  }
  for (const [EventSourceImpl, topics] of streamsByImpl) {
    for (const [url, entry] of topics) {
      if (!entry.stream) openStream(EventSourceImpl, url, entry);
    }
  }
}

function mayStream({ topic, machineId }) {
  return topic !== '__all__' || streamedMachine === null || machineId === streamedMachine;
}

/** Swaps the open __all__ stream in place; its subscribers stay. */
export function streamAllMachines(on) {
  if (allMachines === on) return;
  allMachines = on;
  for (const [EventSourceImpl, topics] of streamsByImpl) {
    for (const [url, entry] of topics) {
      if (entry.topic !== '__all__' || !entry.stream) continue;
      closeStream(entry);
      openStream(EventSourceImpl, url, entry);
    }
  }
}

function openStream(EventSourceImpl, url, entry) {
  if (!mayStream(entry)) return;
  if (!entry.stream) {
    const merged = allMachines && entry.topic === '__all__';
    const stream = (entry.stream = new EventSourceImpl(
      merged ? `/api/machines/events?page=${entry.machineId}` : url,
    ));
    entry.attached = new Set();
    // Not `open`: the merged stream is open before the server listens for its own events.
    // The snapshot is sent when it does, and again when events were dropped.
    stream.addEventListener('status-snapshot', () => catchUpWithSettings(entry, stream));
    bindPageLifecycle(EventSourceImpl, url, entry);
    if (entry.machineId) {
      stream.addEventListener('error', () => {
        // A proxy HTTP error closes the EventSource permanently. A normal
        // interruption leaves it reconnecting; don't compete with the browser.
        if (entry.stream !== stream || stream.readyState !== 2 || entry.retry) return;
        entry.retry = setTimeout(() => {
          closeStream(entry);
          openStream(EventSourceImpl, url, entry);
        }, 5000);
      });
    }
  }
  for (const event of entry.listeners.keys()) attachDispatcher(entry, event);
}

// What was saved while this stream was not there, or not yet, came as no event. One request
// for all that listen.
async function catchUpWithSettings(entry, stream) {
  if (entry.stream !== stream || !entry.listeners.has('settings')) return;
  const { machineId } = entry;
  const request = (entry.settingsRequest = {});
  const read = await readSettings(
    apiUrl('/api/settings', machineId),
    machineId ? 'machine' : 'all',
    { machineId },
  );
  if (!read || entry.settingsRequest !== request || entry.stream !== stream) return;
  for (const handler of entry.listeners.get('settings') ?? []) handler(read);
}

function closeStream(entry) {
  clearTimeout(entry.retry);
  entry.retry = null;
  if (!entry.stream) return;
  entry.stream.close();
  entry.stream = null;
  entry.attached = new Set();
}

// `beforeunload` would opt the page out of the bfcache; `pagehide`/`pageshow`
// drop and restore the stream without hurting back/forward navigation.
function bindPageLifecycle(EventSourceImpl, url, entry) {
  const windowImpl = entry.windowImpl;
  if (!windowImpl?.addEventListener || entry.pagehideHandler) return;
  entry.pagehideHandler = () => closeStream(entry);
  entry.pageshowHandler = () => {
    if (!entry.stream) openStream(EventSourceImpl, url, entry);
  };
  windowImpl.addEventListener('pagehide', entry.pagehideHandler);
  windowImpl.addEventListener('pageshow', entry.pageshowHandler);
}

function unbindPageLifecycle(entry) {
  const windowImpl = entry.windowImpl;
  if (!windowImpl?.removeEventListener) return;
  if (entry.pagehideHandler) windowImpl.removeEventListener('pagehide', entry.pagehideHandler);
  if (entry.pageshowHandler) windowImpl.removeEventListener('pageshow', entry.pageshowHandler);
  entry.pagehideHandler = null;
  entry.pageshowHandler = null;
}

async function loadSettingsOf(owner, machineId) {
  const read = await readSettings('/api/settings', owner, { machineId });
  if (!read) throw new Error('settings not loaded');
  return read;
}

function onPageShown(windowImpl, load, onPayload) {
  const documentImpl = windowImpl?.document;
  let active = true;
  // On the website, where a page is told that something changed, but not what.
  let accountChanged = false;
  const refresh = async () => {
    if (documentImpl.visibilityState !== 'visible') return;
    const wasTold = accountChanged;
    accountChanged = false;
    let payload;
    try {
      payload = await load();
    } catch {
      accountChanged ||= wasTold;
      return; // Keep what the page has; the next return tries again.
    }
    if (active) onPayload(payload, wasTold);
  };
  const onAccountChanged = () => {
    accountChanged = true;
    refresh();
  };
  documentImpl?.addEventListener('visibilitychange', refresh);
  windowImpl?.addEventListener?.(ACCOUNT_CHANGED, onAccountChanged);
  return () => {
    active = false;
    windowImpl?.removeEventListener?.(ACCOUNT_CHANGED, onAccountChanged);
    documentImpl?.removeEventListener('visibilitychange', refresh);
  };
}

/**
 * Subscribe to one named SSE event on the shared `/events` stream for `topic`.
 * `machineId` is the machine of the view that subscribes. Without it, connect()
 * takes the machine the shell is on: cleanup() and connect() again to follow it.
 * `reconnect` reopens the shared stream if a caller's heartbeat went stale.
 */
export function createAppEvents({
  event,
  topic = '__all__',
  machineId: viewMachineId,
  EventSourceImpl = globalThis.EventSource,
  windowImpl = globalThis.window,
  onEvent = () => {},
  refreshOnConnect = false,
} = {}) {
  const subscriptions = new Map();
  let stopHubRefresh = null;

  function subscribe(url, machineId, onPayload) {
    const topics = topicsFor(EventSourceImpl);
    let entry = topics.get(url);
    if (!entry) {
      entry = {
        stream: null,
        attached: new Set(),
        listeners: new Map(),
        windowImpl,
        topic,
        machineId,
        retry: null,
        pagehideHandler: null,
        pageshowHandler: null,
      };
      topics.set(url, entry);
    }
    let handlers = entry.listeners.get(event);
    if (!handlers) {
      handlers = new Set();
      entry.listeners.set(event, handlers);
    }
    handlers.add(onPayload);
    subscriptions.set(url, onPayload);
    // Some events (e.g. status-snapshot) are only sent at stream open.
    if (refreshOnConnect && entry.stream?.readyState === 1) closeStream(entry);
    openStream(EventSourceImpl, url, entry);
  }

  function connect() {
    if (subscriptions.size || stopHubRefresh || !EventSourceImpl || !event) return;
    const machineId = viewMachineId ?? pageMachineId();
    const url = apiUrl(`/events?id=${encodeURIComponent(topic)}`, machineId);
    // The website has no stream of its own.
    const isWebsite = !machineId && isServiceMode(windowImpl?.document);
    if ((machineId || isWebsite) && event === 'themes') {
      stopHubRefresh = onPageShown(windowImpl, fetchThemes, (payload, accountChanged) => {
        // The colors of the theme in use may be other ones now.
        const changed = accountChanged && windowImpl.document.documentElement.dataset.theme;
        onEvent(changed ? { ...payload, changed } : payload);
      });
    } else if (isWebsite && event === 'settings') {
      stopHubRefresh = onPageShown(windowImpl, () => loadSettingsOf('all', machineId), onEvent);
    } else if (machineId && event === 'settings') {
      subscribe(url, machineId, (payload) => {
        const settings = settingsForOwner(payload?.settings, 'machine');
        if (settings) onEvent({ ...payload, settings });
      });
      stopHubRefresh = onPageShown(windowImpl, () => loadSettingsOf('hub', machineId), onEvent);
    } else {
      subscribe(url, machineId, onEvent);
    }
  }

  function cleanup() {
    stopHubRefresh?.();
    stopHubRefresh = null;
    const topics = streamsByImpl.get(EventSourceImpl);
    if (!topics) return;
    for (const [url, onPayload] of subscriptions) {
      const entry = topics.get(url);
      const handlers = entry.listeners.get(event);
      handlers.delete(onPayload);
      if (handlers.size === 0) entry.listeners.delete(event);
      if (entry.listeners.size > 0) continue;
      closeStream(entry);
      unbindPageLifecycle(entry);
      topics.delete(url);
    }
    subscriptions.clear();
    if (topics.size === 0) streamsByImpl.delete(EventSourceImpl);
  }

  function reconnect() {
    const topics = streamsByImpl.get(EventSourceImpl);
    for (const url of subscriptions.keys()) {
      const entry = topics?.get(url);
      if (!entry?.stream) continue;
      closeStream(entry);
      openStream(EventSourceImpl, url, entry);
    }
  }

  return { connect, cleanup, reconnect };
}
