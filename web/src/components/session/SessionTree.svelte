<script>
  import { icon, Clock, Folder, ListTree, PanelLeftClose, X } from '../../shared/icons.js';
  import { t } from '../../shared/i18n.js';
  import { sessionRuntime } from '../../session/session-runtime.js';
  import { getSessionRuntime } from '../../session/session-runtime-context.js';
  import { loadEntries } from '../../session/live/load-entries.js';
  import { onMount } from 'svelte';
  import {
    hideSidebar,
    setSidebarOpen,
    setupSidebarResize,
    showSidebar,
  } from '../../session/ui/sidebar.js';
  import MachineSwitcher from '../machines/MachineSwitcher.svelte';
  import SessionSidebarProjects from './SessionSidebarProjects.svelte';
  import SessionSidebarSessions from './SessionSidebarSessions.svelte';
  import SessionTreeNodes from './SessionTreeNodes.svelte';

  // Mounted once per /session visit by <SessionLayout>. The OUTLINE tab shows
  // `outline`, which may still be the previous session while the next one loads.
  let {
    cwd = '',
    sessionId = '',
    // The loaded session: { machineId, sessionId, model }, null while the next loads.
    outline = null,
    runningSessionIds = null,
    unseenDoneSessionIds = null,
    fetchImpl = null,
  } = $props();

  const model = $derived(outline?.model || null);

  const SIDEBAR_TAB_KEY = 'pi-web:v1:left-sidebar-tab';
  const SIDEBAR_TABS = ['projects', 'sessions', 'outline'];

  function readInitialTab() {
    try {
      const stored = globalThis.localStorage?.getItem(SIDEBAR_TAB_KEY);
      if (stored && SIDEBAR_TABS.includes(stored)) return stored;
    } catch {}
    return 'sessions';
  }

  const FILTERS = [
    { mode: 'default', label: 'session.filterDefault', title: 'session.filterDefaultTitle' },
    { mode: 'no-tools', label: 'session.filterNoTools', title: 'session.filterNoToolsTitle' },
    { mode: 'user-only', label: 'session.filterUser', title: 'session.filterUserTitle' },
    { mode: 'labeled-only', label: 'session.filterLabeled', title: 'session.filterLabeledTitle' },
    { mode: 'all', label: 'session.filterAll', title: 'session.filterAllTitle' },
  ];
  const activeFilter = $derived(model?.filterMode || 'default');

  function setSearchQuery(value) {
    if (model) model.searchQuery = value;
  }

  function setFilterMode(mode) {
    if (model) model.filterMode = mode;
  }

  const initialTab = readInitialTab();
  let activeTab = $state(initialTab);
  let projectsMounted = $state(initialTab === 'projects');

  function activateTab(tab) {
    if (!SIDEBAR_TABS.includes(tab)) return;
    activeTab = tab;
    if (tab === 'projects') projectsMounted = true;
    try {
      globalThis.localStorage?.setItem(SIDEBAR_TAB_KEY, tab);
    } catch {}
  }

  let outlineTabEl = $state(null);

  // The tab gets the focus, not the search field, which would open a phone's keyboard.
  function showOutline() {
    activateTab('outline');
    showSidebar();
    outlineTabEl.focus({ preventScroll: true });
  }

  onMount(() => {
    sessionRuntime.sidebar = { showOutline };
    return () => (sessionRuntime.sidebar = null);
  });

  // Drag/double-click resizing and window-resize reflow, for as long as the
  // sidebar is mounted (once per /session visit).
  onMount(() => setupSidebarResize());

  let loadingId = $state('');
  let loadError = $state('');

  // A pending load or its error belongs to the session it was clicked in.
  $effect(() => {
    void model;
    loadingId = '';
    loadError = '';
  });

  // Route a tree-node click through the shared navigator so message content
  // scrolls after the reactive render. Navigate to the newest leaf under the
  // clicked node, with the clicked node as the scroll target; auto-close the
  // drawer on mobile. In a long session the root→node path may still be outline
  // stubs: load those entries first, so the content pane only ever gets full
  // entries. A newer click (or a session switch) supersedes a pending one.
  async function onNavigate(id) {
    const { model: clickedModel, machineId, sessionId: loadedId } = outline;
    const leaf = clickedModel.newestLeaf(id) || id;
    const from = clickedModel.firstUnloadedIndex(leaf, id);
    loadError = '';
    loadingId = '';
    if (from >= 0 && from < clickedModel.from) {
      loadingId = id;
      try {
        await loadEntries({
          model: clickedModel,
          sessionId: loadedId,
          machineId,
          from,
          count: clickedModel.from - from,
          fetchImpl: fetchImpl || window.fetch.bind(window),
        });
      } catch (err) {
        if (loadingId === id && model === clickedModel) {
          loadingId = '';
          loadError = err?.message || String(err);
        }
        return;
      }
      if (loadingId !== id || model !== clickedModel) return;
      loadingId = '';
    }
    const navigateTo = getSessionRuntime().navigateTo;
    navigateTo?.(leaf, 'target', id);
    if (sessionRuntime.layout?.isMobileLayout?.()) sessionRuntime.layout?.closeSidebar?.();
  }
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG and rendered session markdown -->

<aside id="sidebar">
  <div class="sidebar-tabbar" role="tablist" aria-label={t('session.sidebarTabs')}>
    <button
      type="button"
      class="sidebar-tab"
      class:active={activeTab === 'projects'}
      role="tab"
      aria-selected={activeTab === 'projects'}
      aria-controls="sidebar-projects-panel"
      title={t('session.projectsTab')}
      onclick={() => activateTab('projects')}
    >
      {@html icon(Folder, { size: 13 })}<span>{t('session.projectsTab')}</span>
    </button>
    <button
      type="button"
      class="sidebar-tab"
      class:active={activeTab === 'sessions'}
      role="tab"
      aria-selected={activeTab === 'sessions'}
      aria-controls="sidebar-sessions-panel"
      title={t('session.sessionsTab')}
      onclick={() => activateTab('sessions')}
    >
      {@html icon(Clock, { size: 13 })}<span>{t('session.sessionsTab')}</span>
    </button>
    <button
      type="button"
      class="sidebar-tab"
      class:active={activeTab === 'outline'}
      role="tab"
      aria-selected={activeTab === 'outline'}
      aria-controls="sidebar-outline-panel"
      title={t('session.outlineTab')}
      bind:this={outlineTabEl}
      onclick={() => activateTab('outline')}
    >
      {@html icon(ListTree, { size: 13 })}<span>{t('session.outlineTab')}</span>
    </button>
    <span class="sidebar-tabbar-spacer"></span>
    <button
      id="hide-sidebar"
      class="hide-sidebar"
      title={t('session.hideSidebar')}
      onclick={() => hideSidebar()}>{@html icon(PanelLeftClose, { size: 14 })}</button
    ><button
      id="sidebar-close"
      class="sidebar-close"
      title={t('common.close')}
      aria-label={t('session.closeSidebar')}
      onclick={() => setSidebarOpen(false)}>{@html icon(X, { size: 14 })}</button
    >
  </div>

  <div
    id="sidebar-projects-panel"
    class="sidebar-panel"
    role="tabpanel"
    aria-label={t('session.projectsTab')}
    hidden={activeTab !== 'projects'}
  >
    {#if projectsMounted}
      <SessionSidebarProjects
        {cwd}
        currentSessionId={sessionId}
        {runningSessionIds}
        {unseenDoneSessionIds}
      />
    {/if}
  </div>

  <div
    id="sidebar-sessions-panel"
    class="sidebar-panel"
    role="tabpanel"
    aria-label={t('session.sessionsTab')}
    hidden={activeTab !== 'sessions'}
  >
    <SessionSidebarSessions
      {cwd}
      currentSessionId={sessionId}
      {runningSessionIds}
      {unseenDoneSessionIds}
    />
  </div>

  <div
    id="sidebar-outline-panel"
    class="sidebar-panel"
    role="tabpanel"
    aria-label={t('session.outlineTab')}
    hidden={activeTab !== 'outline'}
  >
    <div class="sidebar-header">
      <div class="sidebar-controls">
        <input
          type="search"
          class="sidebar-search"
          id="tree-search"
          placeholder={t('session.searchOutline')}
          aria-label={t('session.searchOutline')}
          value={model?.searchQuery || ''}
          oninput={(event) => setSearchQuery(event.currentTarget.value)}
        />
      </div>
      <div class="sidebar-filters">
        {#each FILTERS as filter (filter.mode)}<button
            class="filter-btn"
            class:active={activeFilter === filter.mode}
            data-filter={filter.mode}
            title={t(filter.title)}
            onclick={() => setFilterMode(filter.mode)}>{t(filter.label)}</button
          >{/each}
      </div>
    </div>
    {#if model?.isOutlineMissing}<div class="tree-container" id="tree-container">
        <div class="outline-loading" role="status">{t('session.loadingEarlier')}</div>
      </div>
      <div class="tree-status" id="tree-status"><MachineSwitcher /></div>
    {:else if model}{#key model}<SessionTreeNodes
          {model}
          {onNavigate}
          {loadingId}
          shown={activeTab === 'outline'}
        />{/key}
      {#if loadError}<div class="tree-status" id="tree-load-error" role="alert">
          {t('session.outlineLoadFailed', { error: loadError })}
        </div>{/if}{:else}<div class="tree-container" id="tree-container"></div>
      <div class="tree-status" id="tree-status"><MachineSwitcher /></div>{/if}
  </div>
</aside>
<div
  id="sidebar-resizer"
  role="separator"
  aria-orientation="vertical"
  aria-label={t('session.resizeTree')}
></div>
