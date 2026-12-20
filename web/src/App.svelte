<script>
  import { onMount, untrack } from 'svelte';
  import SessionsPage from './routes/SessionsPage.svelte';
  import SessionLayout from './routes/SessionLayout.svelte';
  import SettingsPage from './routes/SettingsPage.svelte';
  import SchedulesPage from './routes/SchedulesPage.svelte';
  import NotFoundPage from './routes/NotFoundPage.svelte';
  import VersionController from './components/shared/VersionController.svelte';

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

  // Make in-app history navigation swap views without a full reload. popstate
  // covers back/forward; pushState/replaceState don't emit a native event, so
  // we wrap them to dispatch one. syncPath re-reads pathname + search: the
  // pathname drives which page renders, and search drives the session id so
  // /session?id=A → ?id=B remounts <SessionPage> inside the persistent layout. A pushState that
  // changes neither (e.g. FullScreenSheet's mobile back-button trap, which
  // pushes the same URL) is a no-op.
  onMount(() => {
    const syncPath = () => {
      path = window.location.pathname;
      search = window.location.search;
    };
    const { history } = window;
    const wrap = (name) => {
      const original = history[name];
      if (typeof original !== 'function' || original.__piPatched) return original;
      const patched = function (...args) {
        const result = original.apply(this, args);
        window.dispatchEvent(new window.CustomEvent('pi:locationchange'));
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
  <SessionsPage />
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
