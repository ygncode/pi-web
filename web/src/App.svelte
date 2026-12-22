<script>
  import { onMount, untrack } from 'svelte';
  import SessionsPage from './routes/SessionsPage.svelte';
  import SessionLayout from './routes/SessionLayout.svelte';
  import SettingsPage from './routes/SettingsPage.svelte';
  import SchedulesPage from './routes/SchedulesPage.svelte';
  import NotFoundPage from './routes/NotFoundPage.svelte';
  import VersionController from './components/shared/VersionController.svelte';
  import { latestSessionUrl, opensLatestSession } from './index/home-view.js';

  let {
    path: initialPath = typeof window !== 'undefined' ? window.location.pathname : '/',
    search: initialSearch = typeof window !== 'undefined' ? window.location.search : '',
  } = $props();

  // Reactive current route. Seeded from the props (so prop-driven tests stay
  // deterministic) and thereafter updated only by real navigation events, never
  // re-read on mount.
  let path = $state(untrack(() => initialPath));
  let search = $state(untrack(() => initialSearch));

  // A session→session navigation (same pathname, different ?id=) keeps the
  // persistent <SessionLayout> (and its sidebar) mounted; the layout keys its
  // per-session <SessionPage> on this, which reads ?id= only at mount.
  // Within-session navigation never changes the id, so this stays stable while
  // reading a session.
  const sessionId = $derived(new URLSearchParams(search).get('id') || '');

  // Where the app was before the latest navigation, and whether that navigation
  // pushed a new history entry (vs. Back/Forward or a replace).
  let previousUrl = '';
  let lastNavigationPushed = false;
  let navigatedInApp = $state(false);
  // Set when "Latest session" is chosen but there is no session to open yet.
  let homeRedirectFailed = $state(false);
  // With "Latest session" chosen, in-app navigation to "/" (Back button,
  // Sessions links) never shows the list; it is swapped for the latest session
  // before anything renders. A full page load trusts the server, which already
  // redirected if it should have.
  const redirectingHome = $derived(
    path === '/' && navigatedInApp && !homeRedirectFailed && opensLatestSession(),
  );

  $effect(() => {
    if (!redirectingHome) return;
    const cameFrom = previousUrl;
    const pushed = lastNavigationPushed;
    let cancelled = false;
    latestSessionUrl()
      .then((target) => {
        if (cancelled || window.location.pathname !== '/') return;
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
  // /session?id=A → ?id=B remounts <SessionPage> inside the persistent layout. A pushState that
  // changes neither (e.g. FullScreenSheet's mobile back-button trap, which
  // pushes the same URL) is a no-op.
  onMount(() => {
    const syncPath = (event) => {
      previousUrl = path + search;
      lastNavigationPushed = event?.detail?.method === 'pushState';
      navigatedInApp = true;
      path = window.location.pathname;
      search = window.location.search;
      if (path !== '/') homeRedirectFailed = false;
    };
    const { history } = window;
    const wrap = (name) => {
      const original = history[name];
      if (typeof original !== 'function' || original.__piPatched) return original;
      const patched = function (...args) {
        const result = original.apply(this, args);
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
    window.addEventListener('popstate', syncPath);
    window.addEventListener('pi:locationchange', syncPath);
    return () => {
      window.removeEventListener('popstate', syncPath);
      window.removeEventListener('pi:locationchange', syncPath);
      if (history.pushState?.__piOriginal === originalPush) history.pushState = originalPush;
      if (history.replaceState?.__piOriginal === originalReplace)
        history.replaceState = originalReplace;
    };
  });
</script>

{#if path === '/'}
  {#if !redirectingHome}
    <SessionsPage />
  {/if}
{:else if path === '/session'}
  <SessionLayout {sessionId} />
{:else if path === '/settings'}
  <SettingsPage />
{:else if path === '/schedules'}
  <SchedulesPage />
{:else}
  <NotFoundPage />
{/if}

<VersionController />
