import { apiUrl } from '../../shared/machine.js';
import {
  incrementalUrl,
  liveCursor,
  mergeIncrementalUpdate,
  planIncrementalUpdate,
} from './live-incremental.js';

export function createSessionEventSource(
  sessionId,
  { machineId, EventSourceImpl = EventSource } = {},
) {
  return new EventSourceImpl(apiUrl('/events?id=' + encodeURIComponent(sessionId), machineId));
}

// Runs at most one reload at a time, plus one queued follow-up for every trigger
// that lands while it is in flight. Concurrent fetches can resolve out of order,
// so a stale response landing last would roll the model back to older entries
// (most likely on large sessions, whose full reload is slow); serialising them
// means the last applied response was always fetched after the last trigger.
// The returned promise settles once the reload covering that trigger is done.
export function serializeReloads(reload) {
  let inflight = null;
  let queued = null;
  return function run() {
    if (!inflight) {
      inflight = Promise.resolve()
        .then(reload)
        .finally(() => {
          inflight = null;
        });
      return inflight;
    }
    if (!queued) {
      queued = inflight
        .catch(() => {})
        .then(() => {
          queued = null;
          return run();
        });
    }
    return queued;
  };
}

// Catch-up check for when the session stream (re)opens: writes that happened
// before the server registered this client never produce a 'reload'. Asks only
// for the entry count (an empty window past what the page holds) and runs the
// full reload when the file has grown. An unconditional reload would refetch
// every entry of a long session on each page open, undoing the tail-first load.
// `knownCount` is the file index just past the page's loaded tail.
// `knownHash` (the fingerprint of those entries, when known) also catches a
// file rewritten to the same length.
export async function catchUpSessionReload({
  sessionId,
  machineId,
  knownCount,
  knownHash = '',
  reload,
  // The session does not exist any more. Without it a 404 reloads like any error.
  onGone = null,
  fetchImpl = fetch,
} = {}) {
  const url = apiUrl(
    `/api/session?id=${encodeURIComponent(sessionId)}&from=${knownCount}&count=0`,
    machineId,
  );
  const response = await fetchImpl(url);
  if (response.status === 404 && onGone) {
    // Only pi-web's own answer counts. The hub's, when it does not know the
    // machine, has a code; something in between may answer 404 without JSON.
    const { error, code } = await response.json().catch(() => ({}));
    if (error && !code) return onGone();
  }
  if (!response.ok) return reload();
  const data = await response.json();
  const rewritten = Boolean(knownHash) && typeof data?.hash === 'string' && data.hash !== knownHash;
  if (data?.total === knownCount && !rewritten) return undefined;
  return reload();
}

// Fetches only what was appended since the loaded end. Resolves to a function that
// returns the merged payload (shaped like a full /api/session reply for the loaded
// range). Either is null when the incremental assumption doesn't hold and a full
// reload is due. Call it and update the model in one go: earlier entries or the
// outline can land at any await in between, and would be lost.
async function fetchIncrementalReload({ sessionId, machineId, fetchImpl, getLoaded }) {
  const requested = getLoaded();
  const cursor = liveCursor(requested);
  if (!cursor) return null;
  // Also while the outline is still on its way: it may be there before the reply.
  const withOutline = Array.isArray(requested.outline) || requested.from > 0;
  let data;
  try {
    const response = await fetchImpl(incrementalUrl(sessionId, cursor, { machineId, withOutline }));
    if (!response.ok) return null;
    data = await response.json();
  } catch {
    return null;
  }
  const plan = planIncrementalUpdate({ cursor, data, withOutline });
  if (!plan.ok) return null;
  return () => {
    // Load earlier / click-to-load may have prepended entries while this was in
    // flight; they never move the end. Merge onto what the page holds now, and
    // only if that still ends where the request started.
    const loaded = getLoaded();
    const now = liveCursor(loaded);
    if (!now || now.end !== cursor.end || now.hash !== cursor.hash) return null;
    if (!withOutline && Array.isArray(loaded.outline)) return null;
    return { ...data, ...mergeIncrementalUpdate(loaded, plan) };
  };
}

export async function handleSessionReload({
  sessionId,
  machineId,
  fetchImpl = fetch,
  entryState,
  clearChatPreview = () => {},
  appendEntry,
  upsertEntry,
  refreshEntriesAffectedByToolResult,
  updateStats = () => {},
  updateTitle = () => {},
  isFollowing = () => false,
  isAtBottom = () => false,
  scrollAfterLayout = () => {},
  incrementPending = () => {},
  showFollowButton = () => {},
  onReloaded = () => {},
  onNewEntries = null,
  // Returns the page's loaded state ({ entries, from, total, hash, outline }).
  // When given, the reload fetches only appended entries and falls back to the
  // full fetch whenever that can't be proven equivalent.
  getLoaded = null,
  // False once the page is gone: a late reply must not touch the next one.
  isActive = () => true,
} = {}) {
  const merge =
    typeof getLoaded === 'function'
      ? await fetchIncrementalReload({ sessionId, machineId, fetchImpl, getLoaded })
      : null;
  if (!isActive()) return null;
  let data = merge && merge();
  const incremental = data !== null;
  if (!data) {
    const response = await fetchImpl(
      apiUrl(`/api/session?id=${encodeURIComponent(sessionId)}&images=later`, machineId),
    );
    // An error body has no entries; reconciling it would empty the page.
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    data = await response.json();
    if (!isActive()) return null;
  }
  // Entries that were loaded in front meanwhile are not news.
  if (typeof getLoaded === 'function') {
    for (const { id } of getLoaded().entries) if (id) entryState.seen.add(id);
  }
  const entries = data.entries || [];
  onReloaded({ ...data, entries });
  if (typeof data.name === 'string' && data.name.trim()) {
    updateTitle(data.name);
  }
  let newCount = 0;

  // Two modes:
  //  • Imperative (appendEntry provided): patch #messages DOM directly. Kept
  //    for isolated helper tests and non-Svelte callers.
  //  • Reactive (no appendEntry): the Svelte <SessionContent> owns #messages and
  //    re-renders from the model that onReloaded just updated, so here we only
  //    track which ids are brand-new (for follow/scroll/highlight decisions).
  const reactive = typeof appendEntry !== 'function';
  const newIds = [];

  entries.forEach((entry) => {
    if (!entry.id) return;
    if (reactive) {
      if (!entryState.seen.has(entry.id)) {
        entryState.seen.add(entry.id);
        newCount++;
        newIds.push(entry.id);
      }
      return;
    }
    if (!entryState.seen.has(entry.id)) {
      if (appendEntry(entry, entries)) newCount++;
      if (entry.message && entry.message.role === 'toolResult') {
        refreshEntriesAffectedByToolResult(entry, entries);
      }
    } else if (entryState.liveRendered.has(entry.id)) {
      upsertEntry(entry, entries);
      if (entry.message && entry.message.role === 'toolResult') {
        refreshEntriesAffectedByToolResult(entry, entries);
      }
    } else if (entry.message && entry.message.role === 'toolResult') {
      refreshEntriesAffectedByToolResult(entry, entries);
    }
  });

  // Clear optimistic pending user/assistant preview only after canonical
  // entries have been appended/upserted (imperative) or merged into the model
  // (reactive). Clearing earlier creates a visible blank/flicker when a cold
  // worker finally writes the real message. `assistantLanded` tells it whether
  // a finished preview's text is now on the page as a real entry.
  const assistantLanded = reactive
    ? newIds.some((id) => entries.some((e) => e.id === id && e.message?.role === 'assistant'))
    : newCount > 0;
  clearChatPreview({ assistantLanded });

  if (newCount > 0) {
    updateStats(entries);
    // Decide on the live scroll position, not just the cached follow flag: the
    // viewport can be pinned to the bottom while `following` is momentarily
    // stale, in which case showing the button would be wrong.
    if (isFollowing() || isAtBottom()) {
      scrollAfterLayout(true);
    } else {
      incrementPending(newCount);
      showFollowButton();
    }
  }

  // Reactive mode: once Svelte has rendered the new entries, flag them so the
  // caller can apply the new-entry highlight.
  if (newIds.length && typeof onNewEntries === 'function') {
    onNewEntries(newIds);
  }

  return { entries, newCount, incremental };
}

export function wireSessionEvents({
  eventSource,
  onReload,
  onOpen = onReload,
  onChatPreview,
  onAnnotations = null,
  onCommands = () => {},
  onError = () => {},
  isActive = () => true,
  windowImpl = typeof window !== 'undefined' ? window : null,
  CustomEventImpl = typeof CustomEvent !== 'undefined' ? CustomEvent : null,
} = {}) {
  const dispatchReloadedEvent = () => {
    if (!windowImpl || !CustomEventImpl || !isActive()) return;
    try {
      windowImpl.dispatchEvent(new CustomEventImpl('pi-session-reload'));
    } catch (_) {}
  };

  const dispatchQueueEvent = () => {
    if (!windowImpl || !CustomEventImpl) return;
    try {
      windowImpl.dispatchEvent(new CustomEventImpl('pi-queue-event'));
    } catch (_) {}
  };

  // `onReload` returns a Promise once handleSessionReload starts; await it so
  // the broadcast fires *after* the model has the new entries. Otherwise
  // listeners that read the model on this event (e.g. steer-queue reconciling
  // its chips against newly-arrived user messages) race the fetch and see a
  // stale snapshot.
  const reloadAndNotify = (event) => {
    const result = onReload(event);
    if (result && typeof result.then === 'function') {
      result.then(dispatchReloadedEvent, dispatchReloadedEvent);
    } else {
      dispatchReloadedEvent();
    }
  };

  // The server only sends 'reload' to this client once it has connected, and
  // says nothing about writes that happened before. Anything written between
  // the page's last /api/session fetch and this point (the first connect after
  // load, or the browser's own reconnect after a dropped stream, PWA resume,
  // network change) would otherwise stay missing until a refresh, so every
  // open runs a catch-up (`onOpen`, a full reload unless the caller narrows it).
  eventSource.onopen = (event) => {
    // Queue changes made before this point were not announced here either.
    dispatchQueueEvent();
    if (windowImpl && CustomEventImpl)
      windowImpl.dispatchEvent(new CustomEventImpl('pi-session-stream-open'));
    const result = onOpen(event);
    if (result && typeof result.then === 'function') {
      result.then(dispatchReloadedEvent, dispatchReloadedEvent);
    }
  };

  eventSource.onmessage = (event) => {
    if (event.data !== 'reload') return;
    reloadAndNotify(event);
  };
  eventSource.addEventListener('chat-preview', (event) => {
    try {
      const payload = JSON.parse(event.data);
      onChatPreview(payload);
      // The file-watch 'reload' event is dropped for a brand-new session's first
      // write (the watcher treats it as an initial observation, not a change), so
      // the canonical entries would never reconcile until a manual refresh. The
      // chat-preview stream is worker-driven and independent of the watcher, so
      // its 'done' signal is a reliable trigger to pull the written entries.
      if (payload && payload.done) reloadAndNotify(event);
    } catch (error) {
      onError(error);
    }
  });
  if (onAnnotations) {
    eventSource.addEventListener('annotations', (event) => {
      try {
        const data = JSON.parse(event.data);
        onAnnotations(Array.isArray(data.annotations) ? data.annotations : []);
      } catch (error) {
        onError(error);
      }
    });
  }
  // For the btw window, which has no stream of its own for this session.
  eventSource.addEventListener('btw-changed', (event) => {
    if (!windowImpl || !CustomEventImpl) return;
    try {
      const { sessionId = '' } = JSON.parse(event.data);
      windowImpl.dispatchEvent(new CustomEventImpl('pi-btw-changed', { detail: { sessionId } }));
    } catch (error) {
      onError(error);
    }
  });
  // 'queue' is fired by the backend whenever the per-session chat_queue
  // changes — autonomous drainer, another tab, etc. ChatComposer listens for
  // pi-queue-event on the window and refetches /api/chat/queue.
  eventSource.addEventListener('queue', dispatchQueueEvent);
  // 'swarm-news' is fired when the user is told something about this session's swarm.
  eventSource.addEventListener('swarm-news', () => {
    if (windowImpl && CustomEventImpl && isActive()) {
      windowImpl.dispatchEvent(new CustomEventImpl('pi-swarm-news'));
    }
  });
  // 'swarm-look' is fired after a look at a session of this swarm on a computer that is
  // reached through the website. Nobody is told, so no sound.
  eventSource.addEventListener('swarm-look', () => {
    if (windowImpl && CustomEventImpl && isActive()) {
      windowImpl.dispatchEvent(new CustomEventImpl('pi-swarm-look'));
    }
  });
  // 'compaction' is fired when a compaction starts or ends, from any tab or
  // by pi itself. The composer refreshes /api/worker-status on it.
  eventSource.addEventListener('compaction', () => {
    if (windowImpl && CustomEventImpl) {
      try {
        windowImpl.dispatchEvent(new CustomEventImpl('pi-compaction-event'));
      } catch (_) {}
    }
  });
  // 'bash' is fired while a command the user ran with "!" has new output, and
  // when it starts or ends.
  eventSource.addEventListener('bash', (event) => {
    // On the website the composer asks for its status on this, not by timer.
    if (windowImpl && CustomEventImpl) {
      try {
        windowImpl.dispatchEvent(new CustomEventImpl('pi-bash-event'));
      } catch (_) {}
    }
    if (!isActive()) return;
    try {
      onCommands(JSON.parse(event.data));
    } catch (error) {
      onError(error);
    }
  });
  // 'run' is fired when a pi-web run starts, moves to a tool, or settles. A
  // start or end makes the composer refresh /api/worker-status at once.
  eventSource.addEventListener('run', (event) => {
    if (!windowImpl || !CustomEventImpl) return;
    try {
      const { tool, state } = JSON.parse(event.data);
      if (tool) return;
      windowImpl.dispatchEvent(new CustomEventImpl('pi-run-event', { detail: { state } }));
    } catch (error) {
      onError(error);
    }
  });
  eventSource.onerror = onError;
  return eventSource;
}
