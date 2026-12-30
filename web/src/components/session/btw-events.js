// For setupSessionLiveConnection(), which opens the connection again when it is lost.

export function wireBtwSessionEvents({
  eventSource,
  onOpen,
  onReload,
  onChatPreview,
  onQueue,
  onRun,
  onError,
}) {
  eventSource.onopen = onOpen;
  eventSource.onmessage = (event) => {
    if (event.data === 'reload') onReload();
  };
  eventSource.addEventListener('queue', onQueue);
  eventSource.addEventListener('run', (event) => {
    const { tool, state } = JSON.parse(event.data);
    if (!tool) onRun(state);
  });
  eventSource.addEventListener('chat-preview', (event) => {
    try {
      onChatPreview(JSON.parse(event.data));
    } catch {
      // Ignore malformed preview events; they are best-effort.
    }
  });
  eventSource.onerror = onError;
}

export function wireBtwParentEvents({ eventSource, onOpen, onChanged, onError }) {
  eventSource.onopen = onOpen;
  eventSource.addEventListener('btw-changed', (event) => {
    try {
      const payload = JSON.parse(event.data);
      onChanged(payload.sessionId || '');
    } catch {
      // Ignore malformed registry events.
    }
  });
  eventSource.onerror = onError;
}
