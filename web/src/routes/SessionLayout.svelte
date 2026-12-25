<script>
  // Persistent shell for the /session route. It outlives session→session
  // navigation (?id= changes) so the left sidebar — its tab, expanded projects,
  // scroll position and fetched lists — is not torn down on every switch. Only
  // the {#key sessionId} <SessionPage> below is rebuilt per session, which keeps
  // each session's model, runtime and modals isolated from the next.
  //
  // Owned here, once per route visit: body classes + stored sidebar layout, the
  // drawer overlay wiring, sessionRuntime.layout, the index-wide status
  // SSE (running sessions and the live session index), and the manage-projects
  // sheet.
  //
  // A switch keeps the open session on screen until the next one's payload has
  // arrived or SWITCH_HOLD_MS passes (shownSessionId trails the sessionId
  // prop), so the swap is a single frame with no blank state in between. The sidebar follows the prop
  // and moves its selection at once.
  //
  // "/" renders this layout with no sessionId only when there is no session to
  // open yet: <SessionOnboarding> stands in for <SessionPage> and the first
  // session created (here or elsewhere) replaces it.
  import { onMount, untrack } from 'svelte';
  import { SvelteMap, SvelteSet } from 'svelte/reactivity';
  import SessionPage from './SessionPage.svelte';
  import SessionOnboarding from '../components/session/SessionOnboarding.svelte';
  import SessionTree from '../components/session/SessionTree.svelte';
  import ProjectsModal from '../components/index/ProjectsModal.svelte';
  import { defaultFetchProjects, defaultUpdateProject } from '../index/sessions.js';
  import {
    applySessionPageBodyClasses,
    applyStoredSessionLayout,
  } from '../session/page/session-page-layout.js';
  import { sessionModals } from '../session/session-modals.svelte.js';
  import { sessionRuntime } from '../session/session-runtime.js';
  import { isMobileLayout, setSidebarOpen, setupSidebarOverlay } from '../session/ui/sidebar.js';
  import { createStatusEvents } from '../shared/status-events.js';
  import { sessionIndex } from '../index/session-index.svelte.js';
  import { showsAllMachines, syncOtherMachines } from '../index/other-machines.svelte.js';
  import { latestSessionUrl } from '../index/home-view.js';
  import { prefetchSession } from './session-prefetch.js';
  import { routePath } from '../shared/machine.js';
  import { machinesStore } from '../shared/machines-store.svelte.js';
  import { t } from '../shared/i18n.js';

  let { sessionId = '' } = $props();

  // How long a switch may keep the previous session on screen. A slower load
  // switches anyway and shows <SessionPage>'s loading state, so a tap always
  // gets a response and the outgoing session is never left interactive under
  // the next one's URL for long.
  const SWITCH_HOLD_MS = 300;

  let shownSessionId = $state(untrack(() => sessionId));

  $effect(() => {
    const id = sessionId;
    if (id === untrack(() => shownSessionId)) return;
    const show = () => {
      clearTimeout(holdTimer);
      shownSessionId = id;
    };
    const holdTimer = setTimeout(show, SWITCH_HOLD_MS);
    // A failed load still switches: <SessionPage> retries and reports it.
    const pending = prefetchSession(id);
    const showUnlessSuperseded = () => {
      if (sessionId === id) show();
    };
    if (pending) pending.then(showUnlessSuperseded, showUnlessSuperseded);
    else show();
    return () => clearTimeout(holdTimer);
  });

  // The sidebar's project context. Only known once a session payload loads, so
  // the previous session's cwd is kept until the next one reports its own.
  let cwd = $state('');
  // The loaded session's model, for the OUTLINE tab. Cleared as soon as that
  // session unmounts so the outline never shows a previous session's tree.
  let outlineModel = $state(null);
  // The sidebar's lists read cwd when they mount, so the sidebar first appears
  // once the first session of this route visit has loaded, then stays mounted.
  // Onboarding has no session to wait for.
  let sidebarReady = $state(!untrack(() => sessionId));

  function onSessionReady({ cwd: sessionCwd, model }) {
    if (sessionCwd) cwd = sessionCwd;
    outlineModel = model;
    sidebarReady = true;
  }

  function onSessionLeave(model) {
    if (outlineModel === model) outlineModel = null;
  }

  const runningSessionIds = new SvelteSet();
  const runningSessionProjects = new SvelteMap();
  // Sessions that finished a run while another session was open. Each shows a
  // done cat in the sidebar until the user opens it.
  const unseenDoneSessionIds = new SvelteSet();

  function markDoneUnlessOpen(id) {
    if (id !== sessionId) unseenDoneSessionIds.add(id);
  }

  $effect(() => {
    unseenDoneSessionIds.delete(sessionId);
  });

  onMount(() => {
    const disposeBodyClasses = applySessionPageBodyClasses({ documentImpl: document });
    applyStoredSessionLayout({
      documentImpl: document,
      windowImpl: window,
      storage: window.localStorage,
    });
    const closeSidebar = () => setSidebarOpen(false, { documentImpl: document });
    const disposeOverlay = setupSidebarOverlay({ documentImpl: document, onClose: closeSidebar });
    sessionRuntime.layout = {
      isMobileLayout: () => isMobileLayout({ windowImpl: window }),
      closeSidebar,
    };

    const statusEvents = createStatusEvents({
      onSnapshot: ({ ids, statuses }) => {
        for (const id of runningSessionIds) if (!ids.includes(id)) markDoneUnlessOpen(id);
        runningSessionIds.clear();
        runningSessionProjects.clear();
        for (const id of ids) {
          runningSessionIds.add(id);
          const project = statuses?.[id]?.project;
          if (project) runningSessionProjects.set(id, project);
        }
      },
      onDelta: ({ id, running, project }) => {
        if (running) {
          runningSessionIds.add(id);
          unseenDoneSessionIds.delete(id);
          if (project) runningSessionProjects.set(id, project);
        } else {
          if (runningSessionIds.has(id)) markDoneUnlessOpen(id);
          runningSessionIds.delete(id);
          runningSessionProjects.delete(id);
        }
      },
      onSessionIndex: (change) => sessionIndex.applyChange(change),
      // A first session started outside this tab (terminal, another browser)
      // ends onboarding.
      onMessage: async (message) => {
        if (message !== 'new-session' || routePath(window.location.pathname) !== '/') return;
        const target = await latestSessionUrl().catch(() => '');
        if (target && routePath(window.location.pathname) === '/')
          window.history.replaceState({}, '', target);
      },
    });
    statusEvents.connect();
    if (!sessionIndex.loaded) sessionIndex.refresh();

    return () => {
      statusEvents.cleanup();
      sessionRuntime.layout = null;
      disposeOverlay();
      setSidebarOpen(false, { documentImpl: document });
      disposeBodyClasses();
    };
  });

  // Every other machine's lists, for the "All machines" view.
  $effect(() => {
    void [showsAllMachines(), machinesStore.self, machinesStore.machines];
    untrack(syncOtherMachines);
  });

  // Manage-projects sheet, opened from the per-session header.
  let projects = $state([]);
  let projectsFilterEnabled = $state(false);
  let projectsBusy = $state(false);
  let projectsError = $state('');

  async function refreshProjectsList() {
    projectsError = '';
    projectsBusy = true;
    try {
      const response = await defaultFetchProjects();
      projects = Array.isArray(response.projects) ? response.projects : [];
      projectsFilterEnabled = !!response.filterEnabled;
    } catch (error) {
      projectsError = error.message || t('index.failedLoadProjects');
    } finally {
      projectsBusy = false;
    }
  }

  async function updateProject(path, action) {
    projectsBusy = true;
    projectsError = '';
    try {
      await defaultUpdateProject(path, action);
      sessionIndex.refresh();
      await refreshProjectsList();
    } catch (error) {
      projectsError = error.message || t('index.failedUpdateProject');
    } finally {
      projectsBusy = false;
    }
  }

  $effect(() => {
    if (!sessionModals.projects) return;
    document.body.classList.add('modal-sheet-open');
    refreshProjectsList();
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopPropagation();
      sessionModals.projects = false;
    };
    window.addEventListener('keydown', onKey, { capture: true });
    return () => {
      document.body.classList.remove('modal-sheet-open');
      window.removeEventListener('keydown', onKey, { capture: true });
    };
  });
</script>

<div id="sidebar-overlay"></div>
<div id="app">
  {#if sidebarReady}
    <SessionTree
      {cwd}
      {sessionId}
      model={outlineModel}
      {runningSessionIds}
      {runningSessionProjects}
      {unseenDoneSessionIds}
    />
  {/if}
  {#if shownSessionId}
    {#key shownSessionId}
      <SessionPage {runningSessionIds} {onSessionReady} {onSessionLeave} />
    {/key}
  {:else}
    <SessionOnboarding />
  {/if}
</div>

<ProjectsModal
  open={sessionModals.projects}
  {projects}
  filterEnabled={projectsFilterEnabled}
  error={projectsError}
  busy={projectsBusy}
  onClose={() => (sessionModals.projects = false)}
  onToggleProject={(path, enabled) => updateProject(path, enabled ? 'enable' : 'disable')}
  onToggleAll={(enabled) => updateProject('', enabled ? 'enable-all' : 'disable-all')}
  onToggleFilter={(enabled) => updateProject('', enabled ? 'enable-filter' : 'disable-filter')}
  onRegister={(path) => updateProject(path, 'register')}
  onRemove={(path) => updateProject(path, 'remove')}
/>
