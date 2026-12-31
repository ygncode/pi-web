import { t } from '../../../shared/i18n.js';
import { isServiceMode } from '../../../shared/line-events.js';
import { COMMAND_STATUS_CLASS, COMPACTING_STATUS_CLASS } from './chat-toolbar-state.svelte.js';

export function setupWorkerStatusPolling({
  windowImpl = window,
  chatApi,
  sessionId = '',
  machineId,
  setStatus = () => {},
  setStatusStale = () => {},
  unansweredSends = () => [],
  noteArrivedSends = () => {},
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
  setCommands = () => {},
  setStartError = () => {},
  setSendError = () => {},
  setJobLeft = () => {},
  getWorkerModelUpdate = () => null,
  setIntervalImpl = windowImpl.setInterval?.bind(windowImpl),
  clearIntervalImpl = windowImpl.clearInterval?.bind(windowImpl),
  CustomEventImpl = windowImpl.CustomEvent,
  intervalMs = 1500,
  // On the website every request wakes the machine's line: no timer while
  // nothing runs. The status is asked for when the session opens or comes
  // back, after run, compaction, bash, queue and reload events, and while a
  // run is on every runningIntervalMs, for what has no event.
  serviceMode = isServiceMode(windowImpl.document),
  runningIntervalMs = 10_000,
  setTimeoutImpl = windowImpl.setTimeout?.bind(windowImpl) ?? globalThis.setTimeout,
  clearTimeoutImpl = windowImpl.clearTimeout?.bind(windowImpl) ?? globalThis.clearTimeout,
} = {}) {
  let runningTimer = null;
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
      const sends = unansweredSends();
      const response = await chatApi?.getWorkerStatus?.(sessionId, { sends });
      // The hub answers for a machine it cannot reach. The composer keeps the last
      // state, so that Enter still queues during a run.
      setStatusStale(!response?.ok);
      if (!response?.ok) return;
      const data = await response.json();
      if (disposed) return;
      noteArrivedSends(sends, data.arrived);
      const apiModelLabel = data.model
        ? data.model + (data.modelProvider ? ' @ ' + data.modelProvider : '')
        : '';
      if (apiModelLabel) setKnownModelLabel(apiModelLabel);
      if (data.thinkingLevel) setKnownThinkingLevel(data.thinkingLevel);
      // A shell command keeps the session busy, but no response is written: for
      // everything but the label the session is idle.
      const state = data.bashOnly ? 'idle' : data.state;
      const compacting =
        data.compaction?.state === 'running' && data.compaction.reason === 'manual';
      if (state === 'running') {
        // pi also compacts by itself in the middle of a response (context
        // nearly full, or overflowed). That is still a response in progress:
        // same label, but the ordinary running state.
        const autoCompacting = data.compaction?.state === 'running' && !compacting;
        if (compacting) setStatus(t('composer.compactingStatus'), COMPACTING_STATUS_CLASS);
        else setStatus(autoCompacting ? t('composer.compactingStatus') : 'running', 'running');
      }
      if (data.bashOnly) setStatus(t('command.status'), COMMAND_STATUS_CLASS);
      else if (state === 'idle') setStatus('idle', '');
      if (data.state === 'error') setStatus(data.error || 'worker error', 'error');
      setExternalRun(data.state === 'running' && !!data.external);
      setOwnRun(state === 'running' && !data.external);
      setExtensionStatuses(data.extensionStatuses || []);
      setCompaction(data.compaction || null, data.lastCompacted || null);
      setCommands(data.bash || []);
      setStartError(data.startError || '');
      setSendError(data.sendError || '');
      setJobLeft(!!data.jobLeft);
      // Includes the first poll after page load, so a run started outside this
      // tab (or one in progress across a reload) still gets its working preview.
      // A compaction is not a response: no working preview for it.
      if (state === 'running' && !compacting && !runSeen) {
        runSeen = true;
        try {
          windowImpl.dispatchEvent(new CustomEventImpl('pi-worker-running'));
        } catch {
          // Some tests/environments may not support constructing events.
        }
      }
      if (lastWorkerState === 'running' && state === 'idle') {
        // noResponse: the session was busy, but only compacting or with a run
        // that never started, so there is nothing to announce as ready.
        const detail = { machineId, sessionId, noResponse: !runSeen || !!data.startError };
        try {
          windowImpl.dispatchEvent(new CustomEventImpl('pi-worker-done', { detail }));
        } catch {
          // Some tests/environments may not support constructing events.
        }
      }
      if (state && state !== 'running') runSeen = false;
      if (state) lastWorkerState = state;
      if (serviceMode) {
        clearTimeoutImpl(runningTimer);
        runningTimer = null;
        const busy = data.state === 'running' || data.bashOnly || compacting;
        if (busy && !disposed)
          runningTimer = setTimeoutImpl(() => void refresh(), runningIntervalMs);
      }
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

  const pollTimer = setIntervalImpl && !serviceMode ? setIntervalImpl(refresh, intervalMs) : null;
  void refresh();
  updateContextUsage();

  const onSessionReload = () => {
    void refresh();
    updateContextUsage();
  };
  windowImpl.addEventListener?.('pi-session-reload', onSessionReload);
  windowImpl.addEventListener?.('pi-tail-loaded', updateContextUsage);
  // The server says a run or a compaction started or ended: look now, not at
  // the next poll.
  const onServerEvent = () => void refresh();
  windowImpl.addEventListener?.('pi-run-event', onServerEvent);
  windowImpl.addEventListener?.('pi-compaction-event', onServerEvent);
  const serviceEvents = serviceMode ? ['pi-bash-event', 'pi-queue-event'] : [];
  for (const name of serviceEvents) windowImpl.addEventListener?.(name, onServerEvent);
  const documentImpl = windowImpl.document;
  const onVisible = () => {
    if (documentImpl?.visibilityState !== 'hidden') void refresh();
  };
  if (serviceMode) documentImpl?.addEventListener?.('visibilitychange', onVisible);

  return {
    refresh,
    dispose: () => {
      disposed = true;
      if (pollTimer != null) clearIntervalImpl?.(pollTimer);
      clearTimeoutImpl(runningTimer);
      for (const name of serviceEvents) windowImpl.removeEventListener?.(name, onServerEvent);
      if (serviceMode) documentImpl?.removeEventListener?.('visibilitychange', onVisible);
      windowImpl.removeEventListener?.('pi-session-reload', onSessionReload);
      windowImpl.removeEventListener?.('pi-tail-loaded', updateContextUsage);
      windowImpl.removeEventListener?.('pi-run-event', onServerEvent);
      windowImpl.removeEventListener?.('pi-compaction-event', onServerEvent);
    },
  };
}
