import { t } from '../../../shared/i18n.js';
import { COMPACTING_STATUS_CLASS } from './chat-toolbar-state.svelte.js';

export function setupWorkerStatusPolling({
  windowImpl = window,
  chatApi,
  sessionId = '',
  machineId,
  setStatus = () => {},
  setStatusStale = () => {},
  setModelLabel = () => {},
  setThinkingLabel = () => {},
  updateContextUsage = () => {},
  getKnownModelLabel = () => '',
  setKnownModelLabel = () => {},
  getKnownThinkingLevel = () => '',
  setKnownThinkingLevel = () => {},
  setExternalRun = () => {},
  setOwnRun = () => {},
  setExtensionStatuses = () => {},
  setCompaction = () => {},
  setStartError = () => {},
  getWorkerModelUpdate = () => null,
  setIntervalImpl = windowImpl.setInterval?.bind(windowImpl),
  clearIntervalImpl = windowImpl.clearInterval?.bind(windowImpl),
  CustomEventImpl = windowImpl.CustomEvent,
  intervalMs = 1500,
} = {}) {
  let inflight = false;
  let pending = false;
  let disposed = false;
  let lastWorkerState = null;
  // Whether the current busy period has included an agent run. A manual
  // compaction makes the session busy without one.
  let runSeen = false;

  async function refresh() {
    if (disposed) return;
    if (inflight) {
      // Queue exactly one follow-up so an in-flight response cannot swallow a
      // newer state change, such as the assistant finishing while we poll stale
      // "running" state.
      pending = true;
      return;
    }
    inflight = true;
    try {
      const response = await chatApi?.getWorkerStatus?.(sessionId);
      // The hub answers for a machine it cannot reach. The composer keeps the last
      // state, so that Enter still queues during a run.
      setStatusStale(!response?.ok);
      if (!response?.ok) return;
      const data = await response.json();
      if (disposed) return;
      const apiModelLabel = data.model
        ? data.model + (data.modelProvider ? ' @ ' + data.modelProvider : '')
        : '';
      if (apiModelLabel) setKnownModelLabel(apiModelLabel);
      if (data.thinkingLevel) setKnownThinkingLevel(data.thinkingLevel);
      const compacting =
        data.compaction?.state === 'running' && data.compaction.reason === 'manual';
      if (data.state === 'running') {
        // pi also compacts by itself in the middle of a response (context
        // nearly full, or overflowed). That is still a response in progress:
        // same label, but the ordinary running state.
        const autoCompacting = data.compaction?.state === 'running' && !compacting;
        if (compacting) setStatus(t('composer.compactingStatus'), COMPACTING_STATUS_CLASS);
        else setStatus(autoCompacting ? t('composer.compactingStatus') : 'running', 'running');
      }
      if (data.state === 'idle') setStatus('idle', '');
      if (data.state === 'error') setStatus(data.error || 'worker error', 'error');
      setExternalRun(data.state === 'running' && !!data.external);
      setOwnRun(data.state === 'running' && !data.external);
      setExtensionStatuses(data.extensionStatuses || []);
      setCompaction(data.compaction || null, data.lastCompacted || null);
      setStartError(data.startError || '');
      // Includes the first poll after page load, so a run started outside this
      // tab (or one in progress across a reload) still gets its working preview.
      // A compaction is not a response: no working preview for it.
      if (data.state === 'running' && !compacting && !runSeen) {
        runSeen = true;
        try {
          windowImpl.dispatchEvent(new CustomEventImpl('pi-worker-running'));
        } catch {
          // Some tests/environments may not support constructing events.
        }
      }
      if (lastWorkerState === 'running' && data.state === 'idle') {
        // noResponse: the session was busy, but only compacting or with a run
        // that never started, so there is nothing to announce as ready.
        const detail = { machineId, sessionId, noResponse: !runSeen || !!data.startError };
        try {
          windowImpl.dispatchEvent(new CustomEventImpl('pi-worker-done', { detail }));
        } catch {
          // Some tests/environments may not support constructing events.
        }
      }
      if (data.state && data.state !== 'running') runSeen = false;
      if (data.state) lastWorkerState = data.state;
      setModelLabel(getKnownModelLabel());
      setThinkingLabel(getKnownThinkingLevel());
      updateContextUsage();
      const onWorkerModelUpdate = getWorkerModelUpdate?.();
      if (data.modelProvider && data.model && onWorkerModelUpdate) {
        onWorkerModelUpdate(data.modelProvider, data.model);
      }
    } catch {
      setStatus('status unavailable', 'error');
    } finally {
      inflight = false;
      if (pending) {
        pending = false;
        void refresh();
      }
    }
  }

  const pollTimer = setIntervalImpl ? setIntervalImpl(refresh, intervalMs) : null;
  void refresh();
  updateContextUsage();

  const onSessionReload = () => {
    void refresh();
    updateContextUsage();
  };
  windowImpl.addEventListener?.('pi-session-reload', onSessionReload);
  // The server says a run or a compaction started or ended: look now, not at
  // the next poll.
  const onServerEvent = () => void refresh();
  windowImpl.addEventListener?.('pi-run-event', onServerEvent);
  windowImpl.addEventListener?.('pi-compaction-event', onServerEvent);

  return {
    refresh,
    dispose: () => {
      disposed = true;
      if (pollTimer != null) clearIntervalImpl?.(pollTimer);
      windowImpl.removeEventListener?.('pi-session-reload', onSessionReload);
      windowImpl.removeEventListener?.('pi-run-event', onServerEvent);
      windowImpl.removeEventListener?.('pi-compaction-event', onServerEvent);
    },
  };
}
