<script>
  // Persistent shell for the /session route, on every machine. It outlives moves
  // between sessions and between machines, so the left sidebar — its tab, open
  // folders, scroll position and lists — is not torn down. Only the {#key}ed
  // <SessionPage> below is rebuilt, once per machine and session, which keeps each
  // session's model, runtime, requests and modals apart from the next.
  //
  // Owned here: body classes + stored sidebar layout, the drawer overlay wiring,
  // sessionRuntime.layout, the status stream of the page's machine, and the
  // manage-projects sheet. What the lists show comes from machineSessions().
  //
  // A move keeps the open session on screen until the next one's payload has
  // arrived or SWITCH_HOLD_MS passes (`shown` trails the props), so the swap is a
  // single frame with no blank state in between. The sidebar follows the props
  // and moves its selection at once: building a page blocks the browser, so that
  // answer to the tap is painted first.
  //
  // "/" has no sessionId: `waiting` while the session to open is being looked up,
  // otherwise there is none yet and <SessionOnboarding> stands in.
  import { onMount, untrack } from 'svelte';
  import SessionPage from './SessionPage.svelte';
  import MachineUnavailable from '../components/machines/MachineUnavailable.svelte';
  import SessionOnboarding from '../components/session/SessionOnboarding.svelte';
  import SessionPlaceholder from '../components/session/SessionPlaceholder.svelte';
  import SessionTree from '../components/session/SessionTree.svelte';
  import ProjectsModal from '../components/index/ProjectsModal.svelte';
  import {
    applySessionPageBodyClasses,
    applyStoredSessionLayout,
  } from '../session/page/session-page-layout.js';
  import { sessionModals } from '../session/session-modals.svelte.js';
  import { sessionRuntime } from '../session/session-runtime.js';
  import { isMobileLayout, setSidebarOpen, setupSidebarOverlay } from '../session/ui/sidebar.js';
  import { createStatusEvents } from '../shared/status-events.js';
  import { machineSessions } from '../index/machine-sessions.svelte.js';
  import { startOtherMachines } from '../index/other-machines.svelte.js';
  import { latestSessionUrl } from '../index/home-view.js';
  import { prefetchSession } from './session-prefetch.js';
  import { rememberLastSession } from './last-session.js';
  import { addressIsHome } from '../session/session-address.js';
  import { leaveStartLogo, uncoverStartLogo } from '../shared/start-logo.js';
  import { machineGeneration } from '../shared/machine-generation.svelte.js';

  let {
    machineId = '',
    sessionId = '',
    waiting = false,
    // The proxy's error code while the machine cannot be used.
    unavailable = '',
    onRetry = () => {},
  } = $props();

  // How long a move may keep the previous session on screen. A slower load
  // moves on anyway and shows a loading state, so a tap always gets a response
  // and the outgoing session is never left interactive under the next one's URL
  // for long.
  const SWITCH_HOLD_MS = 300;
  // The least a move gets, also when it follows right after others: enough to
  // paint. Only the timer counts in a hidden tab, which has no animation frames.
  const MIN_HOLD_MS = 50;
  // How long the sidebar waits for the first session.
  const SIDEBAR_WAIT_MS = 1000;

  const wanted = $derived({ machineId, sessionId, waiting });
  const isSame = (a, b) =>
    a.machineId === b.machineId && a.sessionId === b.sessionId && a.waiting === b.waiting;
  let shown = $state.raw(untrack(() => wanted));
  let movedAt = 0;
  // Raised to load a session again whose machine did not answer the first time.
  let attempt = $state(0);
  let loadFailed = false;

  $effect(() => {
    const next = wanted;
    if (untrack(() => isSame(next, shown))) {
      movedAt = 0;
      return;
    }
    movedAt ||= Date.now();
    const show = () => {
      stopWaiting();
      movedAt = 0;
      loadFailed = false;
      shown = next;
    };
    const holdTimer = setTimeout(
      show,
      Math.max(MIN_HOLD_MS, SWITCH_HOLD_MS - (Date.now() - movedAt)),
    );
    let paintTimer;
    let frame;
    const stopWaiting = () => {
      clearTimeout(holdTimer);
      clearTimeout(paintTimer);
      cancelAnimationFrame(frame);
    };
    // A session that has not loaded is not worth holding.
    const nothingToHold = unavailable || untrack(() => shown.sessionId && pageLoading);
    if (nothingToHold && next.waiting) show();
    else if (!next.waiting) {
      let painted = false;
      let loaded = false;
      const showWhenBoth = () => {
        if (painted && loaded && wanted === next) show();
      };
      // A frame's callbacks run before it is painted, a timer set there after.
      frame = requestAnimationFrame(() => {
        paintTimer = setTimeout(() => {
          painted = true;
          showWhenBoth();
        });
      });
      // A failed load still moves on: <SessionPage> retries and reports it.
      const onLoaded = () => {
        loaded = true;
        showWhenBoth();
      };
      const pending = prefetchSession(next.machineId, next.sessionId);
      if (pending) pending.then(onLoaded, onLoaded);
      else onLoaded();
    }
    return stopWaiting;
  });

  $effect(() => {
    if (unavailable) return;
    untrack(() => {
      if (!loadFailed) return;
      loadFailed = false;
      attempt += 1;
    });
  });

  // The session page to show, none while waiting.
  const pageKey = $derived(
    !shown.waiting &&
      shown.sessionId &&
      `${shown.machineId}/${machineGeneration(shown.machineId)}/${shown.sessionId}/${attempt}`,
  );
  // One placeholder from the lookup of "/" until the session is there, so that its
  // loading state never starts over.
  let pageLoading = $state(true);
  $effect.pre(() => {
    void pageKey;
    pageLoading = true;
  });

  const sessions = $derived(machineSessions(machineId));
  // The sidebar's project context: the one of the session last loaded here, kept
  // until the next one reports its own.
  const cwd = $derived(sessions.cwd || sessions.index.session(sessionId)?.project || '');
  // The loaded session, for the OUTLINE tab: { machineId, sessionId, model }.
  // Cleared as soon as that session unmounts so the outline never shows a
  // previous session's tree.
  let outline = $state.raw(null);
  // The sidebar first appears once the first session of this route visit has
  // loaded, failed to or takes long, then stays mounted: it holds the way to other
  // sessions and machines. Without one to wait for it shows at once.
  let sidebarReady = $state(false);
  $effect(() => {
    if (unavailable || (!sessionId && !waiting)) sidebarReady = true;
  });
  $effect(() => {
    const nothingToLoad = unavailable || (!shown.waiting && !shown.sessionId);
    if (nothingToLoad || !pageLoading) leaveStartLogo();
    else if (sidebarReady) uncoverStartLogo();
  });

  // A chat that has loaded stays readable while its machine is away.
  const staysReadable = $derived(
    unavailable === 'machine_offline' && outline?.machineId === machineId,
  );

  function onSessionReady({ cwd: sessionCwd, ...loaded }) {
    if (sessionCwd) machineSessions(loaded.machineId).cwd = sessionCwd;
    outline = loaded;
    pageLoading = false;
    sidebarReady = true;
    rememberIfVisible();
  }

  // With several windows, the one the user came to last counts.
  function rememberIfVisible() {
    if (!outline || document.visibilityState === 'hidden') return;
    rememberLastSession(outline.machineId, outline.sessionId);
  }

  function onSessionFailed() {
    loadFailed = true;
    pageLoading = false;
    sidebarReady = true;
  }

  function onSessionLeave(model) {
    if (outline?.model === model) outline = null;
  }

  $effect(() => {
    const here = sessions;
    here.open(sessionId);
    return () => here.open('');
  });

  // The status stream of the page's machine. The other machines' events come in
  // through startOtherMachines().
  $effect(() => {
    const id = machineId;
    const here = sessions;
    const statusEvents = createStatusEvents({
      machineId: id,
      onSnapshot: (snapshot) => here.applySnapshot(snapshot),
      onDelta: (delta) => here.applyDelta(delta),
      onSessionIndex: (change) => here.index.applyChange(change),
      // A first session started outside this tab (terminal, another browser)
      // ends onboarding.
      onMessage: async (message) => {
        if (message !== 'new-session' || !addressIsHome(id)) return;
        const target = await latestSessionUrl(id).catch(() => '');
        if (target && addressIsHome(id)) window.history.replaceState({}, '', target);
      },
    });
    statusEvents.connect();
    return () => statusEvents.cleanup();
  });

  $effect(() => {
    const { index } = sessions;
    // Again when the machine comes back. While it is away the list says why.
    void unavailable;
    if (!untrack(() => index.loaded)) index.load();
  });

  onMount(() => {
    const slowTimer = setTimeout(() => (sidebarReady = true), SIDEBAR_WAIT_MS);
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

    const stopOtherMachines = startOtherMachines();

    return () => {
      clearTimeout(slowTimer);
      stopOtherMachines();
      sessionRuntime.layout = null;
      disposeOverlay();
      setSidebarOpen(false, { documentImpl: document });
      disposeBodyClasses();
    };
  });

  // Manage-projects sheet, opened from the per-session header.
  $effect(() => {
    if (!sessionModals.projects) return;
    document.body.classList.add('modal-sheet-open');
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

  // Hiding the page takes the focus from the chat box or the terminal, and what is
  // typed after a short outage would go elsewhere.
  let beforeOutage = null;
  $effect.pre(() => {
    if (unavailable && !staysReadable)
      beforeOutage ??= { machineId, element: document.activeElement };
  });
  $effect(() => {
    if (unavailable || !beforeOutage) return;
    const { element, machineId: machineBefore } = beforeOutage;
    beforeOutage = null;
    if (machineBefore === machineId && document.activeElement === document.body)
      element?.focus({ preventScroll: true });
  });
</script>

<svelte:window onfocus={rememberIfVisible} />
<svelte:document onvisibilitychange={rememberIfVisible} />

<div id="sidebar-overlay"></div>
<div id="app" class:machine-unavailable={unavailable && !staysReadable}>
  {#if sidebarReady}
    <SessionTree
      {cwd}
      {sessionId}
      {outline}
      runningSessionIds={sessions.running}
      unseenDoneSessionIds={sessions.unseenDone}
    />
  {/if}
  {#if shown.waiting || (pageKey && pageLoading)}
    <SessionPlaceholder {machineId} {sessionId} />
  {/if}
  {#if pageKey}
    {#key pageKey}
      <SessionPage
        machineId={shown.machineId}
        sessionId={shown.sessionId}
        runningSessionIds={machineSessions(shown.machineId).running}
        offline={staysReadable}
        {onRetry}
        {onSessionReady}
        {onSessionLeave}
        {onSessionFailed}
      />
    {/key}
  {:else if !shown.waiting}
    {#key shown.machineId}
      <SessionOnboarding />
    {/key}
  {/if}
  {#if unavailable && !staysReadable}
    <MachineUnavailable code={unavailable} {onRetry} />
  {/if}
</div>

<ProjectsModal
  open={sessionModals.projects}
  startMachineId={sessionModals.projectsMachineId}
  onClose={() => (sessionModals.projects = false)}
/>
