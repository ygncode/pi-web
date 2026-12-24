function parseJSON(data) {
  try {
    return JSON.parse(data);
  } catch {
    return null;
  }
}

function normalizeRunning(payload) {
  if (!Array.isArray(payload?.running)) return null;
  return {
    ids: payload.running,
    statuses: payload.statuses && typeof payload.statuses === 'object' ? payload.statuses : {},
  };
}

function normalizeDelta(payload) {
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
  EventSourceImpl = globalThis.EventSource,
  windowImpl = globalThis.window,
  onSnapshot = () => {},
  onDelta = () => {},
  onSessionIndex = () => {},
  onMessage = () => {},
} = {}) {
  let stream = null;
  let pagehideHandler = null;
  let pageshowHandler = null;
  let visibilityHandler = null;
  let staleTimer = null;
  let lastHeardAt = 0;

  function closeStream() {
    if (stream) {
      stream.close();
      stream = null;
    }
  }

  function cleanup() {
    closeStream();
    clearInterval(staleTimer);
    staleTimer = null;
    if (visibilityHandler) {
      windowImpl?.document?.removeEventListener('visibilitychange', visibilityHandler);
      visibilityHandler = null;
    }
    if (pagehideHandler && windowImpl?.removeEventListener) {
      windowImpl.removeEventListener('pagehide', pagehideHandler);
      pagehideHandler = null;
    }
    if (pageshowHandler && windowImpl?.removeEventListener) {
      windowImpl.removeEventListener('pageshow', pageshowHandler);
      pageshowHandler = null;
    }
  }

  function connect() {
    if (!EventSourceImpl) return;
    cleanup();
    const es = new EventSourceImpl(`/events?id=${encodeURIComponent(topic)}`);
    stream = es;
    lastHeardAt = Date.now();
    const heard = (handle) => (event) => {
      lastHeardAt = Date.now();
      handle(event);
    };

    es.onmessage = heard((event) => onMessage(event.data));
    es.addEventListener(
      'status-snapshot',
      heard((event) => {
        const snapshot = normalizeRunning(parseJSON(event.data));
        if (snapshot) onSnapshot(snapshot);
      }),
    );
    es.addEventListener(
      'status-delta',
      heard((event) => {
        const delta = normalizeDelta(parseJSON(event.data));
        if (delta) onDelta(delta);
      }),
    );
    es.addEventListener(
      'session-index',
      heard((event) => {
        const change = parseJSON(event.data);
        if (change) onSessionIndex(change);
      }),
    );

    const reconnectIfStale = () => {
      if (stream && Date.now() - lastHeardAt > STALE_AFTER_MS) connect();
    };
    staleTimer = setInterval(reconnectIfStale, STALE_CHECK_MS);
    if (windowImpl?.document?.addEventListener) {
      visibilityHandler = reconnectIfStale;
      windowImpl.document.addEventListener('visibilitychange', visibilityHandler);
    }

    if (windowImpl?.addEventListener) {
      // `beforeunload` makes back/forward navigation less smooth in several
      // browsers because it can disable the bfcache. `pagehide` still lets us
      // close the SSE stream without opting the page out of page cache.
      pagehideHandler = () => closeStream();
      pageshowHandler = () => {
        if (!stream) connect();
      };
      windowImpl.addEventListener('pagehide', pagehideHandler);
      windowImpl.addEventListener('pageshow', pageshowHandler);
    }
  }

  return { connect, cleanup };
}
