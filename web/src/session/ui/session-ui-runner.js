import { sessionRuntime } from '../session-runtime.js';

export function setupSessionUi({
  documentImpl = document,
  windowImpl = window,
  storage = localStorage,
  sessionId = '',
  marked,
  hljs,
  escapeHtml,
  markdownApi,
  searchFiltersApi,
  sidebarApi,
  toggleStateApi,
  getLeafId,
  setSearchQuery,
  navigateTo,
  onActivityView,
} = {}) {
  markdownApi.configureSessionMarkdown({ marked, hljs, escapeHtml });
  const safeMarkedParse = (text) => markdownApi.safeMarkedParse(text, { marked });

  const searchFilterControls = searchFiltersApi.setupSessionSearchAndFilters({
    documentImpl,
    getLeafId,
    setSearchQuery,
    navigateTo,
  });

  const isMobileLayout = () => sidebarApi.isMobileLayout({ windowImpl });
  const closeSidebar = () => sidebarApi.setSidebarOpen(false, { documentImpl });
  const toggleController = toggleStateApi.createToggleController({
    documentImpl,
    storage,
    sessionId,
    onActivityView,
  });
  // Registered so the message-pane afterRender hook (session-content-runtime)
  // can re-apply persisted collapse/toggle state to new nodes.
  sessionRuntime.toggleState = toggleController;

  const attachHeaderHandlers = () => toggleController.attachHeaderHandlers();
  const toggleActivityView = () => toggleController.toggleActivityView();
  const toggleThinking = () => toggleController.toggleThinking();
  const toggleToolsVisibility = () => toggleController.toggleToolsVisibility();
  const toggleToolOutputs = () => toggleController.toggleToolOutputs();

  const disposeShortcuts = searchFiltersApi.setupSessionKeyboardShortcuts({
    documentImpl,
    clearSearch: () => searchFilterControls.clearAndNavigateBottom(),
    toggleActivityView,
    toggleThinking,
    toggleToolsVisibility,
    toggleToolOutputs,
  });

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
    dispose: disposeShortcuts,
  };
}
