<script>
  import { onMount, tick, untrack } from 'svelte';
  import SessionLayout from './routes/SessionLayout.svelte';
  import SettingsPage from './routes/SettingsPage.svelte';
  import SchedulesPage from './routes/SchedulesPage.svelte';
  import NotFoundPage from './routes/NotFoundPage.svelte';
  import MachineUnavailable from './components/machines/MachineUnavailable.svelte';
  import VersionController from './components/shared/VersionController.svelte';
  import AddMachineSheet from './components/machines/AddMachineSheet.svelte';
  import ConfirmDialog from './components/shared/ConfirmDialog.svelte';
  import SeasonalGreeting from './components/shared/SeasonalGreeting.svelte';
  import { machineErrorFromProbe } from './shared/api.js';
  import { currentMachineId, routePath } from './shared/machine.js';
  import { refreshMachines } from './shared/machines-store.svelte.js';
  import { latestSessionUrl } from './index/home-view.js';
  import { interceptSpaLinkClick, routeViewKey } from './shared/navigation.js';
  import { createAppEvents } from './shared/app-events.js';
  import { paintThemeBackground } from './shared/theme.js';
  import { syncUserThemeLinks } from './shared/user-themes.js';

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
  const remote = !!currentMachineId();

  // A session→session navigation (same pathname, different ?id=) keeps the
  // persistent <SessionLayout> (and its sidebar) mounted; the layout keys its
  // per-session <SessionPage> on this, which reads ?id= only at mount.
  // Within-session navigation never changes the id, so this stays stable while
  // reading a session.
  const sessionId = $derived(new URLSearchParams(search).get('id') || '');

  // Set to the proxy's error code when this page's machine cannot be used.
  let machineErrorCode = $state('');
  // Don't mount remote routes before the first availability check. Once they
  // have rendered, preserve them through an outage (e.g. an unsent draft).
  let canRenderRemote = $state(false);
  let checkMachine = () => {};

  // Where the app was before the latest navigation, and whether that navigation
  // pushed a new history entry (vs. Back/Forward or a replace).
  let previousUrl = '';
  let lastNavigationPushed = false;
  let navigatedInApp = $state(false);
  // Set when "/" has no session to open, so the first-session onboarding shows.
  let homeRedirectFailed = $state(false);
  // "/" always opens the most recently active session. A full page load trusts
  // the server, which already redirected if there was one; in-app navigation
  // to "/" (Back button, "Sessions" links) is swapped for the latest session
  // before anything renders.
  const redirectingHome = $derived(
    route === '/' && (navigatedInApp || remote) && !homeRedirectFailed,
  );

  $effect(() => {
    if (!redirectingHome || (remote && (!canRenderRemote || machineErrorCode))) return;
    const cameFrom = previousUrl;
    const pushed = lastNavigationPushed;
    let cancelled = false;
    latestSessionUrl()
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
      const sessionSwitch =
        route === '/session' && routePath(window.location.pathname) === '/session';
      if (
        sessionSwitch ||
        typeof doc.startViewTransition !== 'function' ||
        prefersReducedMotion()
      ) {
        updateView();
        return;
      }
      doc.documentElement.dataset.piNav = 'route';
      const transition = doc.startViewTransition(updateView);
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

    // A theme added, edited or removed anywhere (Settings, another tab, the
    // pi-web skill) updates this tab's stylesheets without a reload.
    const themeEvents = createAppEvents({
      event: 'themes',
      onEvent: (payload) =>
        syncUserThemeLinks(doc, payload?.themes, {
          changed: payload?.changed,
          onLoad: () => paintThemeBackground(window, doc),
        }),
    });
    try {
      themeEvents.connect();
    } catch {}

    refreshMachines();
    let active = true;
    let probe = null;
    checkMachine = () => {
      if (!remote || !active) return;
      if (probe) return probe;
      // Longer than the proxy's 5s connect and 5s TLS limits: giving up first
      // would hide its machine_offline answer for a machine that is asleep.
      probe = machineErrorFromProbe({ signal: AbortSignal.timeout?.(12_000) })
        .then((code) => {
          if (!active) return;
          if (code !== null) machineErrorCode = code;
          if (!machineErrorCode) canRenderRemote = true;
        })
        .finally(() => (probe = null));
      return probe;
    };
    // Subscribe to remote stream errors even on routes without a session.
    // An HTTP error ends EventSource's own retries, so probe separately.
    const machineEvents = remote
      ? createAppEvents({ event: 'error', onEvent: checkMachine })
      : null;
    // The stream of all machines stays open when this one goes offline, and
    // reports it instead.
    const connectionEvents = remote
      ? createAppEvents({
          event: 'machine-event',
          onEvent: (payload) => {
            if (payload?.machine !== currentMachineId() || payload.event !== 'connection') return;
            if (!payload.data.online || machineErrorCode) checkMachine();
          },
        })
      : null;
    checkMachine();
    machineEvents?.connect();
    connectionEvents?.connect();
    const retryTimer = remote
      ? setInterval(() => {
          if (machineErrorCode) checkMachine();
        }, 5000)
      : null;

    const onDocumentClick = (event) => interceptSpaLinkClick(event, { windowImpl: window });
    window.addEventListener('popstate', syncPath);
    window.addEventListener('pi:locationchange', syncPath);
    doc.addEventListener('click', onDocumentClick);
    return () => {
      active = false;
      clearInterval(retryTimer);
      machineEvents?.cleanup();
      connectionEvents?.cleanup();
      themeEvents.cleanup();
      window.removeEventListener('popstate', syncPath);
      window.removeEventListener('pi:locationchange', syncPath);
      doc.removeEventListener('click', onDocumentClick);
      history.scrollRestoration = previousScrollRestoration ?? 'auto';
      if (history.pushState?.__piOriginal === originalPush) history.pushState = originalPush;
      if (history.replaceState?.__piOriginal === originalReplace)
        history.replaceState = originalReplace;
    };
  });
</script>

{#snippet renderRoute()}
  {#if route === '/'}
    {#if !redirectingHome}
      <SessionLayout sessionId="" />
    {/if}
  {:else if route === '/session'}
    <SessionLayout {sessionId} />
  {:else if route === '/settings'}
    <SettingsPage />
  {:else if route === '/schedules'}
    <SchedulesPage />
  {:else}
    <NotFoundPage />
  {/if}
{/snippet}

{#if machineErrorCode}
  <MachineUnavailable code={machineErrorCode} onRetry={() => checkMachine()} />
{/if}
{#if !remote}
  {@render renderRoute()}
{:else if canRenderRemote}
  <div style:display={machineErrorCode ? 'none' : 'contents'}>
    {@render renderRoute()}
  </div>
{/if}

<VersionController />
<ConfirmDialog />
<AddMachineSheet />
<SeasonalGreeting />
