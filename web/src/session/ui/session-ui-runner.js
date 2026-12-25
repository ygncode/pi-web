import { sessionRuntime } from '../session-runtime.js';

export function setupSessionUi({
  documentImpl = document,
  windowImpl = window,
  storage = localStorage,
  sessionId = '',
  toggleStorageKey,
  marked,
  hljs,
  escapeHtml,
  markdownApi,
  searchFiltersApi,
  sidebarApi,
  toggleStateApi,
  getLeafId,
  setSearchQuery,
  setFilterMode,
  forceTreeRerender,
  navigateTo,
  // The live app's persistent <SessionLayout> owns the sidebar chrome (resize,
  // hide/close, overlay, outline search/filters) for the whole route visit, so
  // per-session setup passes false to avoid stacking listeners on those
  // long-lived elements. The static export keeps the default.
  sidebarControls = true,
} = {}) {
  markdownApi.configureSessionMarkdown({ marked, hljs, escapeHtml });
  const safeMarkedParse = (text) => markdownApi.safeMarkedParse(text, { marked });

  const searchFilterControls = searchFiltersApi.setupSessionSearchAndFilters({
    documentImpl,
    getLeafId,
    setSearchQuery,
    setFilterMode,
    forceTreeRerender,
    navigateTo,
    listen: sidebarControls,
  });
  const disposers = [() => searchFilterControls.dispose()];

  const isMobileLayout = () => sidebarApi.isMobileLayout({ windowImpl });
  const closeSidebar = () => sidebarApi.setSidebarOpen(false, { documentImpl });
  if (sidebarControls) {
    disposers.push(
      sidebarApi.setupSidebarResize({ documentImpl, windowImpl, storage }),
      sidebarApi.setupSidebarCollapse({ documentImpl, windowImpl, storage }),
      sidebarApi.setupSidebarOverlay({ documentImpl, onClose: closeSidebar }),
    );
  }

  const toggleController = toggleStateApi.createToggleController({
    documentImpl,
    storage,
    sessionId,
    storageKey: toggleStorageKey,
  });
  // Registered so the message-pane afterRender hook (live content-runtime +
  // export-entry) can re-apply persisted collapse/toggle state to new nodes.
  sessionRuntime.toggleState = toggleController;

  const attachHeaderHandlers = () => toggleController.attachHeaderHandlers();
  const toggleThinking = () => toggleController.toggleThinking();
  const toggleToolsVisibility = () => toggleController.toggleToolsVisibility();
  const toggleToolOutputs = () => toggleController.toggleToolOutputs();

  const disposeShortcuts = searchFiltersApi.setupSessionKeyboardShortcuts({
    documentImpl,
    clearSearch: () => searchFilterControls.clearAndNavigateBottom(),
    toggleThinking,
    toggleToolsVisibility,
    toggleToolOutputs,
  });
  disposers.push(disposeShortcuts);

  return {
    safeMarkedParse,
    isMobileLayout,
    closeSidebar,
    attachHeaderHandlers,
    toggleController,
    // The right-sidebar chrome (scratchpad/resize/tabs) lives in <RightSidebar>,
    // which registers its controls in sessionRuntime.rightSidebar. Read lazily so
    // the calls resolve against the mounted component.
    toggleRightSidebar: () => sessionRuntime.rightSidebar?.toggle(),
    openRightSidebar: () => sessionRuntime.rightSidebar?.open(),
    collapseRightSidebar: () => sessionRuntime.rightSidebar?.collapse(),
    activateRightTab: (pane) => sessionRuntime.rightSidebar?.activateTab(pane),
    dispose: () => disposers.splice(0).forEach((dispose) => dispose?.()),
  };
}
