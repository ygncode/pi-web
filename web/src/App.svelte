<script>
  import { onMount, tick, untrack } from 'svelte';
  import { SvelteMap, SvelteSet } from 'svelte/reactivity';
  import SessionLayout from './routes/SessionLayout.svelte';
  import SettingsPage from './routes/SettingsPage.svelte';
  import SchedulesPage from './routes/SchedulesPage.svelte';
  import InsightsPage from './routes/InsightsPage.svelte';
  import NotFoundPage from './routes/NotFoundPage.svelte';
  import MachineUnavailable from './components/machines/MachineUnavailable.svelte';
  import VersionController from './components/shared/VersionController.svelte';
  import AddMachineSheet from './components/machines/AddMachineSheet.svelte';
  import DisplayChanges from './components/machines/DisplayChanges.svelte';
  import DeletionNotice from './components/account/DeletionNotice.svelte';
  import WebsiteNotices from './components/machines/WebsiteNotices.svelte';
  import ControlJobs from './components/machines/ControlJobs.svelte';
  import ConfirmDialog from './components/shared/ConfirmDialog.svelte';
  import SeasonalGreeting from './components/shared/SeasonalGreeting.svelte';
  import { machineErrorFromProbe } from './shared/api.js';
  import { currentMachineId, routePath } from './shared/machine.js';
  import { machinesStore, refreshMachines } from './shared/machines-store.svelte.js';
  import { setPageMachine } from './shared/view-machine.svelte.js';
  import { raiseMachineGeneration } from './shared/machine-generation.svelte.js';
  import { forgetMachinePrefetches } from './routes/session-prefetch.js';
  import { syncOtherMachines } from './index/other-machines.svelte.js';
  import { keepDraftsOfMachines } from './components/session/chat/draft-store.js';
  import { keepNotesDraftsOfMachines } from './components/session/notes-drafts.js';
  import { forgetMachineSessionCache } from './shared/route-cache.js';
  import { settleConfirm } from './shared/confirm-dialog.svelte.js';
  import { latestSessionUrl } from './index/home-view.js';
  import { interceptSpaLinkClick, routeViewKey } from './shared/navigation.js';
  import { createAppEvents, streamMachine } from './shared/app-events.js';
  import { paintThemeBackground } from './shared/theme.js';
  import { leaveStartLogo } from './shared/start-logo.js';
  import { syncUserThemeLinks } from './shared/user-themes.js';
  import { isServiceMode } from './shared/line-events.js';

  let {
    path: initialPath = typeof window !== 'undefined' ? window.location.pathname : '/',
    search: initialSearch = typeof window !== 'undefined' ? window.location.search : '',
  } = $props();

  // Reactive current route. Seeded from the props (so prop-driven tests stay
  // deterministic) and thereafter updated only by real navigation events, never
  // re-read on mount.
  let path = $state(untrack(() => initialPath));
  let search = $state(untrack(() => initialSearch));
  const route = $derived(routePath(path));
  // The machine of the page. Everything that follows it changes in this one step,
  // before anything renders: the lists and their stream.
  let machineId = $state(untrack(() => machineOf(initialPath)));
  setPageMachine(untrack(() => machineId));
  streamMachine(untrack(() => machineId));

  function machineOf(pathname) {
    return currentMachineId({ windowImpl: { location: { pathname } } });
  }

  function moveToMachine(id) {
    if (id === machineId) return;
    machineErrors.delete(id);
    homeRedirectFailed = false;
    machineId = id;
    setPageMachine(id);
    syncOtherMachines();
    streamMachine(id);
  }

  // A session→session navigation (same pathname, different ?id=) keeps the
  // persistent <SessionLayout> (and its sidebar) mounted; the layout keys its
  // <SessionPage> on this and the machine.
  // Within-session navigation never changes the id, so this stays stable while
  // reading a session.
  const sessionId = $derived(new URLSearchParams(search).get('id') || '');

  // The proxy's error code per machine that cannot be used; '' once it answered.
  const machineErrors = new SvelteMap();
  const STATUS_ERRORS = { offline: 'machine_offline', unauthorized: 'machine_unauthorized' };
  const listedStatus = $derived(
    machinesStore.machines?.find((machine) => machine.id === machineId)?.status,
  );
  // Until this machine has answered, the hub's last word on it is shown.
  const machineErrorCode = $derived(
    machineId ? (machineErrors.get(machineId) ?? STATUS_ERRORS[listedStatus] ?? '') : '',
  );
  // Machines that were usable once. Their pages stay mounted through an outage,
  // which keeps an unsent draft. Nothing is requested from the others before the
  // first check.
  const openedMachines = new SvelteSet(['']);
  const machineReady = $derived(
    openedMachines.has(machineId) || ['ready', 'pi_not_ready'].includes(listedStatus),
  );
  $effect(() => {
    if (machineReady) openedMachines.add(machineId);
  });
  let probe = null;

  function checkMachine() {
    const id = machineId;
    if (!id) return undefined;
    if (probe?.id === id) return probe.done;
    // Longer than the proxy's 5s connect and 5s TLS limits: giving up first
    // would hide its machine_offline answer for a machine that is asleep.
    const done = machineErrorFromProbe(id, { signal: AbortSignal.timeout?.(12_000) }).then(
      (code) => {
        // Overtaken by a newer check or by the machine coming back.
        if (probe?.done !== done) return;
        probe = null;
        // A lookup for "/" that failed while it was away is worth another try.
        if (code === '' && machineErrorCode && id === machineId) homeRedirectFailed = false;
        if (code !== null) machineErrors.set(id, code);
        if (!code) openedMachines.add(id);
      },
    );
    probe = { id, done };
    return done;
  }

  // Where the app was before the latest navigation, and whether that navigation
  // pushed a new history entry (vs. Back/Forward or a replace).
  let previousUrl = '';
  let lastNavigationPushed = false;
  let navigatedInApp = $state(false);
  // Set when "/" has no session to open, so the first-session onboarding shows.
  let homeRedirectFailed = $state(false);
  // In-app navigation to "/" is swapped for the most recently active session
  // before anything renders. On a full page load openStartSession() has already
  // replaced "/", unless there is no session.
  const redirectingHome = $derived(
    route === '/' && (navigatedInApp || !!machineId) && !homeRedirectFailed,
  );

  $effect(() => {
    const id = machineId;
    if (!redirectingHome || !machineReady || machineErrorCode) return;
    const cameFrom = previousUrl;
    const pushed = lastNavigationPushed;
    let cancelled = false;
    latestSessionUrl(id)
      .then((target) => {
        if (cancelled || routePath(window.location.pathname) !== '/') return;
        if (!target) {
          homeRedirectFailed = true;
          return;
        }
        // "← Sessions" clicked on the latest session itself: undo that push
        // rather than stacking a duplicate entry for the same session.
        if (pushed && target === cameFrom) window.history.back();
        else window.history.replaceState({}, '', target);
      })
      .catch(() => {
        if (!cancelled) homeRedirectFailed = true;
      });
    return () => {
      cancelled = true;
    };
  });

  // The page's machine answers for itself, and again while it does not. An HTTP
  // error ends EventSource's own retries, so a stream error is a reason to ask.
  // The stream of all machines stays open when this one goes offline, and
  // reports it instead.
  $effect(() => {
    const id = machineId;
    if (!id) return;
    untrack(checkMachine);
    const events = [
      createAppEvents({ event: 'error', machineId: id, onEvent: checkMachine }),
      createAppEvents({
        event: 'machine-event',
        machineId: id,
        onEvent: (payload) => {
          if (payload?.machine !== id || payload.event !== 'connection') return;
          const { online } = payload.data;
          const checking = probe?.id === id;
          // A check under way may still say what was true before.
          if (online) probe = null;
          if (!online || checking || machineErrorCode) checkMachine();
        },
      }),
    ];
    for (const subscription of events) subscription.connect();
    return () => events.forEach((subscription) => subscription.cleanup());
  });

  $effect(() => {
    // On the website the machine's socket says when it comes back (`line`).
    if (!machineErrorCode || isServiceMode()) return;
    const retryTimer = setInterval(checkMachine, 5000);
    return () => clearInterval(retryTimer);
  });

  // A theme added, edited or removed anywhere (Settings, another tab, the
  // pi-web skill) updates this tab's stylesheets without a reload.
  $effect(() => {
    const themeEvents = createAppEvents({
      event: 'themes',
      machineId,
      onEvent: (payload) =>
        syncUserThemeLinks(document, payload?.themes, {
          changed: payload?.changed,
          onLoad: () => paintThemeBackground(window, document),
        }),
    });
    try {
      themeEvents.connect();
    } catch {}
    return () => themeEvents.cleanup();
  });

  // A machine that was removed, or now has another address, may be a different
  // computer. Nothing remembered about the old one may show under its id.
  let knownUrls = null;
  $effect(() => {
    if (!machinesStore.loaded || !machinesStore.machines) return;
    const urls = new Map(machinesStore.machines.map(({ id, url }) => [id, url]));
    untrack(() => {
      for (const [id, url] of knownUrls || []) {
        if (urls.get(id) === url) continue;
        raiseMachineGeneration(id);
        forgetMachineSessionCache(id);
        forgetMachinePrefetches(id);
      }
    });
    const someAreGone = !knownUrls || [...knownUrls.keys()].some((id) => !urls.has(id));
    if (someAreGone) {
      void keepDraftsOfMachines([...urls.keys()]);
      keepNotesDraftsOfMachines([...urls.keys()]);
    }
    knownUrls = urls;
  });

  // How long a new page waits for its animation to start.
  const TRANSITION_START_MS = 300;

  const showsSession = (somePath) => ['/', '/session'].includes(routePath(somePath));

  // <SessionLayout> does this for a session.
  $effect(() => {
    if (!showsSession(path)) leaveStartLogo();
  });

  // Make in-app history navigation swap views without a full reload. popstate
  // covers back/forward; pushState/replaceState don't emit a native event, so
  // we wrap them to dispatch one. syncPath re-reads pathname + search: the
  // pathname drives which page renders, and search drives the session id so
  // /session?id=A → ?id=B remounts <SessionPage> inside the persistent layout.
  //
  // A change of route is applied inside a View Transition when the browser
  // supports it and motion isn't reduced; `data-pi-nav` on <html> marks it for
  // the CSS. A session→session switch never animates: <SessionLayout> swaps
  // the session in place once it has loaded. Navigations that keep the view
  // (FullScreenSheet's same-URL back-button trap, Settings' ?section= sync,
  // ?leafId= deep links) apply directly, without touching scroll either.
  //
  // Window scroll is restored by hand on back/forward: every history entry
  // carries a `__piNavKey`, and the outgoing entry's scrollY is kept per key.
  onMount(() => {
    const { history, document: doc } = window;
    // eslint-disable-next-line svelte/prefer-svelte-reactivity -- bookkeeping only, never rendered
    const scrollByEntry = new Map();
    let entryCounter = 0;
    const newEntryKey = () => `${Date.now().toString(36)}-${++entryCounter}`;
    const entryKeyOf = (state) =>
      state && typeof state === 'object' ? state.__piNavKey : undefined;
    const withEntryKey = (state, key) =>
      state === null || state === undefined || (typeof state === 'object' && !Array.isArray(state))
        ? { ...state, __piNavKey: key }
        : state;
    let currentEntryKey = entryKeyOf(history.state);
    let activeTransition = null;

    const prefersReducedMotion = () =>
      !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const applyLocation = () => {
      moveToMachine(machineOf(window.location.pathname));
      path = window.location.pathname;
      search = window.location.search;
      if (routePath(path) !== '/') homeRedirectFailed = false;
    };

    const syncPath = (event) => {
      const method = event?.type === 'popstate' ? 'popstate' : event?.detail?.method;
      const viewChanged =
        routeViewKey(path, search) !==
        routeViewKey(window.location.pathname, window.location.search);
      previousUrl = path + search;
      lastNavigationPushed = method === 'pushState';
      navigatedInApp = true;
      if (method === 'popstate') {
        if (currentEntryKey) scrollByEntry.set(currentEntryKey, window.scrollY);
        currentEntryKey = entryKeyOf(history.state);
      }
      if (!viewChanged) {
        applyLocation();
        return;
      }
      settleConfirm(false);
      const restoredScrollY =
        method === 'popstate' ? (scrollByEntry.get(currentEntryKey) ?? 0) : null;
      const updateView = async () => {
        applyLocation();
        await tick();
        const scrollWindowTo = (y) => {
          if (window.scrollY !== y) window.scrollTo(0, y);
        };
        if (method === 'pushState') scrollWindowTo(0);
        else if (restoredScrollY !== null) {
          scrollWindowTo(restoredScrollY);
          // Pages that fill in a frame later still land on the saved spot.
          window.requestAnimationFrame(() => scrollWindowTo(restoredScrollY));
        }
      };
      const sessionSwitch = showsSession(path) && showsSession(window.location.pathname);
      if (
        sessionSwitch ||
        typeof doc.startViewTransition !== 'function' ||
        prefersReducedMotion()
      ) {
        updateView();
        return;
      }
      doc.documentElement.dataset.piNav = 'route';
      // The browser asks for the new view when it draws its next frame, and a busy Safari can
      // draw none for seconds. Without the animation it asks at once.
      const skipTimer = setTimeout(() => transition.skipTransition(), TRANSITION_START_MS);
      const transition = doc.startViewTransition(() => {
        clearTimeout(skipTimer);
        return updateView();
      });
      // Says that it was skipped.
      transition.ready?.catch(() => {});
      activeTransition = transition;
      transition.finished
        .catch(() => {})
        .finally(() => {
          if (activeTransition !== transition) return;
          activeTransition = null;
          delete doc.documentElement.dataset.piNav;
        });
    };

    const wrap = (name) => {
      const original = history[name];
      if (typeof original !== 'function' || original.__piPatched) return original;
      const patched = function (state, ...rest) {
        let key;
        if (name === 'pushState') {
          if (currentEntryKey) scrollByEntry.set(currentEntryKey, window.scrollY);
          key = newEntryKey();
        } else {
          key = entryKeyOf(state) || currentEntryKey || newEntryKey();
        }
        const keyedState = withEntryKey(state, key);
        const result = original.call(this, keyedState, ...rest);
        currentEntryKey = entryKeyOf(keyedState);
        window.dispatchEvent(
          new window.CustomEvent('pi:locationchange', { detail: { method: name } }),
        );
        return result;
      };
      patched.__piPatched = true;
      patched.__piOriginal = original;
      history[name] = patched;
      return original;
    };
    const originalPush = wrap('pushState');
    const originalReplace = wrap('replaceState');
    if (!currentEntryKey && typeof originalReplace === 'function') {
      currentEntryKey = newEntryKey();
      originalReplace.call(history, withEntryKey(history.state, currentEntryKey), '');
    }
    const previousScrollRestoration = history.scrollRestoration;
    history.scrollRestoration = 'manual';

    refreshMachines();
    const onDocumentClick = (event) => interceptSpaLinkClick(event, { windowImpl: window });
    window.addEventListener('popstate', syncPath);
    window.addEventListener('pi:locationchange', syncPath);
    doc.addEventListener('click', onDocumentClick);
    return () => {
      window.removeEventListener('popstate', syncPath);
      window.removeEventListener('pi:locationchange', syncPath);
      doc.removeEventListener('click', onDocumentClick);
      history.scrollRestoration = previousScrollRestoration ?? 'auto';
      if (history.pushState?.__piOriginal === originalPush) history.pushState = originalPush;
      if (history.replaceState?.__piOriginal === originalReplace)
        history.replaceState = originalReplace;
      setPageMachine(null);
      streamMachine(null);
    };
  });
</script>

{#if showsSession(path)}
  <!-- One instance for every machine, so the sidebar and header stay put. -->
  <SessionLayout
    {machineId}
    sessionId={route === '/session' ? sessionId : ''}
    waiting={redirectingHome || !machineReady}
    unavailable={machineErrorCode}
    onRetry={checkMachine}
  />
{:else}
  {#if machineErrorCode}
    <MachineUnavailable code={machineErrorCode} onRetry={checkMachine} />
  {/if}
  {#if machineReady}
    <div style:display={machineErrorCode ? 'none' : 'contents'}>
      {#key machineId}
        {#if route === '/settings'}
          <SettingsPage />
        {:else if route === '/schedules'}
          <SchedulesPage />
        {:else if route === '/insights' && !machineId && !isServiceMode()}
          <InsightsPage />
        {:else}
          <NotFoundPage />
        {/if}
      {/key}
    </div>
  {/if}
{/if}

<VersionController />
{#if !machineId || isServiceMode()}
  {#key machineId}<ControlJobs {machineId} />{/key}
{/if}
<ConfirmDialog />
<AddMachineSheet />
{#if isServiceMode()}
  <!-- Settings has them in the page. -->
  {#if route !== '/settings' || !machineReady || machineErrorCode}<WebsiteNotices />{/if}
  <DisplayChanges />
  <DeletionNotice />
{/if}
<SeasonalGreeting />
