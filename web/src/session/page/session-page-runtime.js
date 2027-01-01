import { marked } from 'marked';
import { wireSessionContentRuntime } from '../session-content-runtime.js';
import { setupSessionGlobals } from '../session-globals.js';
import { configureSessionMarkdown, safeMarkedParse } from '../render/markdown.js';
import { setupSessionUi } from '../ui/session-ui-runner.js';
import * as sidebarApi from '../ui/sidebar.js';
import * as searchFiltersApi from '../ui/search-filters.js';
import * as toggleStateApi from '../ui/toggle-state.js';
import { configureSettingsSync, hydrateSettings } from '../../shared/settings-store.js';
import {
  applyRemoteSettings,
  reloadIfLanguageChanged,
  showSettings,
} from '../../shared/settings-live.js';
import { createAppEvents } from '../../shared/app-events.js';
import { getSessionRuntime } from '../session-runtime-context.js';
import { showActivityView } from './reading-position.js';
import { sessionRuntime } from '../session-runtime.js';
import { readTerminalSetting } from '../terminal/terminal-panel.svelte.js';
import { loadEntries, loadOutline, loadTail } from '../live/load-entries.js';
import { loadRest } from './load-rest.js';

// First navigation of a freshly opened session. A deep link (?leafId / ?targetId)
// into a long session may point at entries that are only outline stubs: load
// that range first, so the linked path renders from full entries. If the load
// fails, show the loaded tail instead of an empty pane.
export async function navigateInitially({
  model,
  sessionId,
  machineId,
  navigateTo,
  fetchImpl,
  isDisposed = () => false,
  // The page already shows the place where the user was reading.
  keepScroll = false,
}) {
  const leafId = model.currentLeafId;
  const targetId = model.urlTargetId || null;
  // Only a link to an entry outside the loaded range loads anything: a plain
  // open (or a link into the loaded tail) keeps showing just the tail.
  const linksOutsideLoaded = () =>
    [model.urlLeafId, model.urlTargetId].some((id) => id && !model.byId.has(id));
  if (linksOutsideLoaded()) {
    const page = { model, sessionId, machineId, fetchImpl };
    try {
      if (model.from > model.tailFrom) await loadTail({ ...page, isDisposed });
      if (linksOutsideLoaded()) {
        // Only the outline tells where the entry is.
        if (model.isOutlineMissing) await loadOutline(page);
        const from = model.firstUnloadedIndex(leafId, targetId || leafId);
        if (from >= 0 && from < model.from) {
          await loadEntries({ ...page, from, count: model.from - from });
        }
      }
    } catch {
      if (isDisposed()) return;
      navigateTo(model.byId.has(leafId) ? leafId : model.entries.at(-1)?.id, 'bottom');
      return;
    }
    if (isDisposed()) return;
    // Reconciling moved the leaf to its newest descendant; the link wins.
    model.leafId = leafId;
  }
  navigateTo(leafId, keepScroll ? 'none' : targetId ? 'target' : 'bottom', targetId);
}

export function startSessionPageRuntime({
  sessionId,
  machineId,
  applyLazyHighlighting,
  keepScroll = false,
  windowImpl = window,
  documentImpl = document,
  runtime = getSessionRuntime(),
} = {}) {
  const model = runtime.model;
  const navigateTo = runtime.navigateTo;
  let disposed = false;

  configureSettingsSync({
    fetchImpl: windowImpl.fetch ? windowImpl.fetch.bind(windowImpl) : undefined,
  });
  // Kick off settings hydration in the background. The toggle controller and
  // SessionContent render before this resolves on a cold cache (no localStorage
  // yet), so they'd otherwise be stuck on toggleStateDefaults; once hydration
  // lands we call toggleController.reload() to pick up the user's configured
  // defaults and re-apply them to the already-rendered DOM.
  const hydrated = hydrateSettings({ storage: windowImpl.localStorage, machineId });
  readTerminalSetting(windowImpl.localStorage);
  windowImpl.marked = windowImpl.marked || marked;

  const contentWiring = wireSessionContentRuntime({
    windowImpl,
    documentImpl,
    model,
    sessionId,
    machineId,
    contentRuntime: runtime.contentRuntime,
    applyLazyHighlighting,
  });
  const { sessionFormat } = contentWiring;

  const ui = setupSessionUi({
    documentImpl,
    windowImpl,
    storage: windowImpl.localStorage,
    // setupSessionUi uses the ID only as a key in the persisted toggle map.
    sessionId: toggleStateApi.toggleSessionKey(machineId, sessionId),
    onActivityView: (enabled) => {
      if (sessionRuntime.activity) void showActivityView(sessionRuntime.activity, enabled);
    },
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
    navigateTo,
  });

  ui.attachHeaderHandlers();
  // Catch up the toggle state to whatever the server returned, once it lands.
  // hydrated may be null when fetch isn't configured (tests).
  hydrated?.then?.((settings) => {
    if (disposed) return;
    if (reloadIfLanguageChanged(settings, { windowImpl })) return;
    if (!settings) return;
    showSettings(settings, { documentImpl, windowImpl });
    ui.toggleController.reload();
    readTerminalSetting(windowImpl.localStorage);
  });
  const opening = {
    model,
    sessionId,
    machineId,
    fetchImpl: windowImpl.fetch?.bind(windowImpl),
    isDisposed: () => disposed,
  };
  navigateInitially({ ...opening, navigateTo, keepScroll }).then(() => loadRest(opening));

  const disposeGlobals = setupSessionGlobals({ windowImpl, documentImpl, sessionId, machineId });
  const settingsEvents = createAppEvents({
    event: 'settings',
    machineId,
    EventSourceImpl: windowImpl.EventSource,
    windowImpl,
    onEvent: (payload) => {
      applyRemoteSettings(payload, {
        storage: windowImpl.localStorage,
        machineId,
        documentImpl,
        windowImpl,
      });
      ui.toggleController.reload();
      readTerminalSetting(windowImpl.localStorage);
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
