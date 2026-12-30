import { createAppEvents } from './app-events.js';

export function normalizeRunning(payload) {
  if (!Array.isArray(payload?.running)) return null;
  return {
    ids: payload.running,
    statuses: payload.statuses && typeof payload.statuses === 'object' ? payload.statuses : {},
  };
}

export function normalizeDelta(payload) {
  if (!payload || typeof payload.id !== 'string') return null;
  return {
    id: payload.id,
    running: !!payload.running,
    model: typeof payload.model === 'string' ? payload.model : '',
    modelName: typeof payload.modelName === 'string' ? payload.modelName : '',
    modelProvider: typeof payload.modelProvider === 'string' ? payload.modelProvider : '',
    project: typeof payload.project === 'string' ? payload.project : '',
  };
}

// The server says something on __all__ at least every 25 seconds. A stream
// silent for longer is dead (sleep, network change) even if the browser still
// calls it open, and one the browser closed for good never comes back alone.
const STALE_AFTER_MS = 60000;
const STALE_CHECK_MS = 15000;

export function createStatusEvents({
  topic = '__all__',
  machineId,
  EventSourceImpl = globalThis.EventSource,
  windowImpl = globalThis.window,
  onSnapshot = () => {},
  onDelta = () => {},
  onSessionIndex = () => {},
  onMessage = () => {},
} = {}) {
  let staleTimer = null;
  let lastHeardAt = 0;
  const onEvent = {
    'status-snapshot': (data) => {
      const snapshot = normalizeRunning(data);
      if (snapshot) onSnapshot(snapshot);
    },
    'status-delta': (data) => {
      const delta = normalizeDelta(data);
      if (delta) onDelta(delta);
    },
    'session-index': (data) => {
      if (data) onSessionIndex(data);
    },
    message: onMessage,
    // Another machine's event also proves that the stream is alive.
    'machine-event': () => {},
  };
  const subscriptions = Object.entries(onEvent).map(([event, handle]) =>
    createAppEvents({
      topic,
      machineId,
      event,
      EventSourceImpl,
      windowImpl,
      refreshOnConnect: event === 'status-snapshot',
      onEvent: (data) => {
        lastHeardAt = Date.now();
        handle(data);
      },
    }),
  );

  function reconnect() {
    lastHeardAt = Date.now();
    subscriptions[0].reconnect();
  }

  function reconnectIfStale() {
    if (Date.now() - lastHeardAt > STALE_AFTER_MS) reconnect();
  }

  function connect() {
    if (!EventSourceImpl) return;
    if (staleTimer != null) {
      reconnect();
      return;
    }
    lastHeardAt = Date.now();
    for (const sub of subscriptions) sub.connect();
    // A line socket checks itself by ping and says nothing while nothing
    // happens: silence is no sign of a dead connection there.
    if (EventSourceImpl.checksItself) {
      staleTimer = 0;
      return;
    }
    staleTimer = setInterval(reconnectIfStale, STALE_CHECK_MS);
    windowImpl?.document?.addEventListener('visibilitychange', reconnectIfStale);
  }

  function cleanup() {
    for (const sub of subscriptions) sub.cleanup();
    clearInterval(staleTimer);
    staleTimer = null;
    windowImpl?.document?.removeEventListener('visibilitychange', reconnectIfStale);
  }

  return { connect, cleanup };
}
