import { marked } from 'marked';
import { wireSessionContentRuntime } from '../session-content-runtime.js';
import { setupSessionGlobals } from '../session-globals.js';
import { configureSessionMarkdown, safeMarkedParse } from '../render/markdown.js';
import { setupSessionUi } from '../ui/session-ui-runner.js';
import * as sidebarApi from '../ui/sidebar.js';
import * as searchFiltersApi from '../ui/search-filters.js';
import * as toggleStateApi from '../ui/toggle-state.js';
import { configureSettingsSync, hydrateSettings } from '../../shared/settings-store.js';
import { applyRemoteSettings, reloadIfLanguageChanged } from '../../shared/settings-live.js';
import { createAppEvents } from '../../shared/app-events.js';
import { currentMachineId } from '../../shared/machine.js';
import { getSessionRuntime } from '../session-runtime-context.js';
import { loadEntries } from '../live/load-entries.js';

// First navigation of a freshly opened session. A deep link (?leafId / ?targetId)
// into a long session may point at entries that are only outline stubs: load
// that range first, so the linked path renders from full entries. If the load
// fails, show the loaded tail instead of an empty pane.
export async function navigateInitially({
  model,
  sessionId,
  navigateTo,
  fetchImpl,
  isDisposed = () => false,
}) {
  const leafId = model.currentLeafId;
  const targetId = model.urlTargetId || null;
  // Only a link to an entry outside the loaded range loads anything: a plain
  // open (or a link into the loaded tail) keeps showing just the tail.
  const linksOutsideLoaded = [model.urlLeafId, model.urlTargetId].some(
    (id) => id && !model.byId.has(id),
  );
  const from = linksOutsideLoaded ? model.firstUnloadedIndex(leafId, targetId || leafId) : -1;
  if (from >= 0 && from < model.from) {
    try {
      await loadEntries({ model, sessionId, from, count: model.from - from, fetchImpl });
    } catch {
      if (isDisposed()) return;
      navigateTo(model.byId.has(leafId) ? leafId : model.entries.at(-1)?.id, 'bottom');
      return;
    }
    if (isDisposed()) return;
    // Reconciling moved the leaf to its newest descendant; the link wins.
    model.leafId = leafId;
  }
  navigateTo(leafId, targetId ? 'target' : 'bottom', targetId);
}

export function startSessionPageRuntime({
  sessionId,
  applyLazyHighlighting,
  windowImpl = window,
  documentImpl = document,
  runtime = getSessionRuntime(),
} = {}) {
  const model = runtime.model;
  const navigateTo = runtime.navigateTo;

  configureSettingsSync({
    fetchImpl: windowImpl.fetch ? windowImpl.fetch.bind(windowImpl) : undefined,
  });
  // Kick off settings hydration in the background. The toggle controller and
  // SessionContent render before this resolves on a cold cache (no localStorage
  // yet), so they'd otherwise be stuck on toggleStateDefaults; once hydration
  // lands we call toggleController.reload() to pick up the user's configured
  // defaults and re-apply them to the already-rendered DOM.
  const hydrated = hydrateSettings({ storage: windowImpl.localStorage });
  windowImpl.marked = windowImpl.marked || marked;

  const contentWiring = wireSessionContentRuntime({
    windowImpl,
    documentImpl,
    model,
    sessionId,
    contentRuntime: runtime.contentRuntime,
    applyLazyHighlighting,
  });
  const { sessionFormat } = contentWiring;

  const machineId = currentMachineId({ windowImpl });
  const ui = setupSessionUi({
    documentImpl,
    windowImpl,
    storage: windowImpl.localStorage,
    // setupSessionUi uses the ID only as a key in the persisted toggle map.
    // A JSON tuple can't collide with an unqualified .jsonl session ID.
    sessionId: machineId ? JSON.stringify([machineId, sessionId]) : sessionId,
    marked,
    hljs: null,
    escapeHtml: sessionFormat.escapeHtml,
    markdownApi: { configureSessionMarkdown, safeMarkedParse },
    searchFiltersApi,
    sidebarApi,
    toggleStateApi,
    getLeafId: () => model.leafId,
    setSearchQuery: (value) => {
      model.searchQuery = value;
    },
    setFilterMode: (value) => {
      model.filterMode = value;
    },
    forceTreeRerender: () => {},
    navigateTo,
    sidebarControls: false,
  });

  ui.attachHeaderHandlers();
  // Catch up the toggle state to whatever the server returned, once it lands.
  // hydrated may be null when fetch isn't configured (export bundle / tests).
  hydrated?.then?.((settings) => {
    if (reloadIfLanguageChanged(settings, { windowImpl })) return;
    if (settings) ui.toggleController.reload();
  });
  let disposed = false;
  navigateInitially({
    model,
    sessionId,
    navigateTo,
    fetchImpl: windowImpl.fetch?.bind(windowImpl),
    isDisposed: () => disposed,
  });

  const disposeGlobals = setupSessionGlobals({ windowImpl, documentImpl });
  const settingsEvents = createAppEvents({
    event: 'settings',
    EventSourceImpl: windowImpl.EventSource,
    windowImpl,
    onEvent: (payload) => {
      applyRemoteSettings(payload, {
        storage: windowImpl.localStorage,
        documentImpl,
        windowImpl,
      });
      ui.toggleController.reload();
    },
  });
  try {
    settingsEvents.connect();
  } catch {}

  return () => {
    disposed = true;
    settingsEvents.cleanup?.();
    disposeGlobals?.();
    contentWiring.dispose?.();
    ui.dispose();
  };
}
