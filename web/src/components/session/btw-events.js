import { apiUrl } from '../../shared/machine.js';

export function createBtwEventSource(topic, { machineId, EventSourceImpl = EventSource } = {}) {
  return new EventSourceImpl(apiUrl('/events?id=' + encodeURIComponent(topic), machineId));
}

export function setupBtwSessionEvents({
  sessionId = '',
  machineId,
  EventSourceImpl = typeof EventSource !== 'undefined' ? EventSource : null,
  onReload = () => {},
  onChatPreview = () => {},
  onQueue = () => {},
} = {}) {
  if (!sessionId || !EventSourceImpl) return null;
  const source = createBtwEventSource(sessionId, { machineId, EventSourceImpl });
  source.onmessage = (event) => {
    if (event.data === 'reload') onReload();
  };
  source.addEventListener('queue', onQueue);
  source.addEventListener('chat-preview', (event) => {
    try {
      onChatPreview(JSON.parse(event.data));
    } catch {
      // Ignore malformed preview events; they are best-effort.
    }
  });
  source.onerror = () => {};
  return source;
}

export function setupBtwParentEvents({
  parentTopic = '',
  machineId,
  EventSourceImpl = typeof EventSource !== 'undefined' ? EventSource : null,
  onChanged = () => {},
} = {}) {
  if (!parentTopic || !EventSourceImpl) return null;
  const source = createBtwEventSource(parentTopic, { machineId, EventSourceImpl });
  source.addEventListener('btw-changed', (event) => {
    try {
      const payload = JSON.parse(event.data);
      onChanged(payload.sessionId || '');
    } catch {
      // Ignore malformed registry events.
    }
  });
  source.onerror = () => {};
  return source;
}

export function closeBtwEventSource(source) {
  try {
    source?.close?.();
  } catch {
    // Already closed or nonstandard EventSource; nothing to do.
  }
}
