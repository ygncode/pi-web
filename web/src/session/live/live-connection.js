import { createSessionEventSource, wireSessionEvents } from './live-events.js';

const EVENT_SOURCE_CLOSED = 2;

export function reconnectDelay(attempt, { randomImpl = Math.random } = {}) {
  const base = Math.min(30000, 1000 * Math.pow(2, attempt));
  return base + Math.floor(randomImpl() * 500);
}

export function setupSessionLiveConnection({
  documentImpl = document,
  windowImpl = window,
  sessionId,
  machineId,
  createEventSource = createSessionEventSource,
  wireEvents = wireSessionEvents,
  onReload = () => {},
  onOpen = onReload,
  onChatPreview = () => {},
  onAnnotations = () => {},
  onCommands = () => {},
  onError = () => {},
  setTimeoutImpl = windowImpl.setTimeout.bind(windowImpl),
  clearTimeoutImpl = windowImpl.clearTimeout.bind(windowImpl),
  randomImpl = Math.random,
} = {}) {
  let eventSource = null;
  let reconnectTimer = null;
  let reconnectAttempt = 0;
  let disposed = false;

  function closeEventSource() {
    try {
      if (eventSource) eventSource.close();
    } catch (_) {}
  }

  function clearReconnectTimer() {
    if (!reconnectTimer) return;
    clearTimeoutImpl(reconnectTimer);
    reconnectTimer = null;
  }

  function connect() {
    clearReconnectTimer();
    closeEventSource();
    eventSource = createEventSource(sessionId, {
      machineId,
      EventSourceImpl: windowImpl.EventSource,
    });
    wireEvents({
      eventSource,
      onReload,
      onOpen,
      onChatPreview,
      onAnnotations,
      onCommands,
      onError: (error) => {
        onError(error);
        if (!eventSource || eventSource.readyState !== EVENT_SOURCE_CLOSED) return;
        scheduleReconnect();
      },
      isActive: () => !disposed,
      windowImpl,
      CustomEventImpl: windowImpl.CustomEvent,
    });
    reconnectAttempt = 0;
    return eventSource;
  }

  function scheduleReconnect() {
    if (reconnectTimer) return;
    const delay = reconnectDelay(reconnectAttempt, { randomImpl });
    reconnectAttempt += 1;
    reconnectTimer = setTimeoutImpl(() => {
      reconnectTimer = null;
      connect();
    }, delay);
  }

  // A fresh EventSource catches up through its own 'open' reload
  // (wireSessionEvents), so reconnecting needs no separate reload here.
  function reconnectNow() {
    reconnectAttempt = 0;
    connect();
  }

  const onVisibilityChange = () => {
    if (documentImpl.hidden) return;
    if (!eventSource || eventSource.readyState === EVENT_SOURCE_CLOSED) {
      reconnectNow();
    } else {
      onReload();
    }
  };
  const onOnline = () => {
    reconnectNow();
  };

  documentImpl.addEventListener('visibilitychange', onVisibilityChange);
  windowImpl.addEventListener('online', onOnline);

  return {
    connect,
    scheduleReconnect,
    currentEventSource: () => eventSource,
    dispose: () => {
      disposed = true;
      clearReconnectTimer();
      closeEventSource();
      documentImpl.removeEventListener('visibilitychange', onVisibilityChange);
      windowImpl.removeEventListener('online', onOnline);
    },
  };
}
