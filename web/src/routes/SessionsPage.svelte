<script>
  import { onMount, tick } from 'svelte';
  import CommandPalette from '../components/shared/CommandPalette.svelte';
  import HomeMenu from '../components/index/HomeMenu.svelte';
  import HomeViewChooser from '../components/index/HomeViewChooser.svelte';
  import { latestSessionUrl } from '../index/home-view.js';
  import IndexHeader from '../components/index/IndexHeader.svelte';
  import NewSessionModal from '../components/index/NewSessionModal.svelte';
  import ProjectsModal from '../components/index/ProjectsModal.svelte';
  import SessionsList from '../components/index/SessionsList.svelte';
  import { createStatusEvents } from '../shared/status-events.js';
  import { createAppEvents } from '../shared/app-events.js';
  import { applyRemoteSettings, reloadIfLanguageChanged } from '../shared/settings-live.js';
  import { openSessionPalette, refreshSessionPalette } from '../shared/command-palette-runtime.js';
  import { setupKeyboardNav } from '../shared/keyboard-nav.js';
  import { matchesAction } from '../shared/keybindings.js';
  import { toggleTheme, syncThemeIcons } from '../shared/theme.js';
  import {
    configureSettingsSync,
    hydrateSettings,
    writeSetting,
    writeSettingAsync,
  } from '../shared/settings-store.js';
  import { navigate, backState } from '../shared/navigation.js';
  import { t } from '../shared/i18n.js';
  import { readRouteCache, writeRouteCache } from '../shared/route-cache.js';
  import { SvelteSet, SvelteMap } from 'svelte/reactivity';
  import {
    defaultCreateSession,
    defaultFetchProjects,
    defaultFetchRecent,
    defaultFetchSessions,
    defaultUpdateProject,
    homeViewStorageKey,
    layoutStorageKey,
    normalizeSession,
  } from '../index/sessions.js';

  const PAGE_SIZE = 100;

  // A revisit paints the list from the previous visit on the first frame (so
  // window scroll restoration has its content), then refreshes in the background.
  const cached = readRouteCache('sessions');
  let sessions = $state(cached?.sessions || []);
  let total = $state(cached?.total || 0);
  let loadingMore = $state(false);
  let loading = $state(!cached);
  let layoutReady = $state(!!cached);
  let layout = $state(readStoredLayout());
  const runningSessionIds = new SvelteSet(cached?.running.ids);
  const runningStatuses = new SvelteMap(Object.entries(cached?.running.statuses || {}));
  let newSessionOpen = $state(false);
  let newSessionPath = $state('');
  let recentLocations = $state([]);
  let creating = $state(false);
  let newSessionError = $state('');
  let menuOpen = $state(false);
  let projectsOpen = $state(false);
  let projects = $state([]);
  let projectsFilterEnabled = $state(false);
  let projectsBusy = $state(false);
  let projectsError = $state('');
  let refreshInflight = false;
  // First run: the server-backed home-view setting is unset until the user picks.
  let homeViewChoiceNeeded = $state(false);
  let homeViewSaving = $state(false);
  let homeViewError = $state('');

  const totalSessionsLabel = $derived(
    total === 1 ? t('index.sessionCountOne') : t('index.sessionsCount', { count: total }),
  );
  const hasMore = $derived(sessions.length < total);
  const runningCount = $derived(runningSessionIds.size);

  function readStoredLayout() {
    try {
      return localStorage.getItem(layoutStorageKey) === 'projects' ? 'projects' : 'timeline';
    } catch {
      return 'timeline';
    }
  }

  function setRunningSessions(snapshot) {
    const ids = Array.isArray(snapshot) ? snapshot : snapshot?.ids;
    const statuses = snapshot && !Array.isArray(snapshot) ? snapshot.statuses : {};
    runningSessionIds.clear();
    for (const id of Array.isArray(ids) ? ids : []) runningSessionIds.add(id);
    runningStatuses.clear();
    for (const [key, value] of Object.entries(statuses || {})) runningStatuses.set(key, value);
  }

  function setSessionRunning(id, running, status = {}) {
    if (running) {
      runningSessionIds.add(id);
      runningStatuses.set(id, status);
    } else {
      runningSessionIds.delete(id);
      runningStatuses.delete(id);
    }
  }

  async function refreshSessions({ preserveWindow = false } = {}) {
    if (refreshInflight || newSessionOpen) return;
    refreshInflight = true;
    try {
      const limit = preserveWindow ? Math.max(PAGE_SIZE, sessions.length) : PAGE_SIZE;
      const response = await defaultFetchSessions({ limit });
      sessions = (response.sessions || []).map(normalizeSession);
      total = response.total ?? sessions.length;
      await tick();
      refreshSessionPalette();
    } catch {
      // Keep existing list if a soft refresh fails.
    } finally {
      refreshInflight = false;
      loading = false;
      layoutReady = true;
    }
  }

  async function loadMore() {
    if (loadingMore || refreshInflight) return;
    loadingMore = true;
    try {
      const response = await defaultFetchSessions({ limit: PAGE_SIZE, offset: sessions.length });
      const more = (response.sessions || []).map(normalizeSession);
      const seen = new Set(sessions.map((session) => session.id));
      sessions = [...sessions, ...more.filter((session) => !seen.has(session.id))];
      total = response.total ?? total;
    } catch {
      // Leave the loaded list untouched if a page fails to load.
    } finally {
      loadingMore = false;
    }
  }

  const RELOAD_DEBOUNCE_MS = 500;
  let reloadTimer = null;
  function scheduleReload() {
    if (reloadTimer) clearTimeout(reloadTimer);
    if (newSessionOpen) return;
    reloadTimer = setTimeout(() => {
      reloadTimer = null;
      refreshSessions({ preserveWindow: true });
    }, RELOAD_DEBOUNCE_MS);
  }

  function setLayout(nextLayout) {
    layout = nextLayout === 'projects' ? 'projects' : 'timeline';
    writeSetting(layoutStorageKey, layout, { storage: localStorage });
  }

  async function openNewSessionModal() {
    closeMenu();
    projectsOpen = false;
    newSessionOpen = true;
    newSessionPath = '';
    newSessionError = '';
    document.body?.classList.add('modal-sheet-open');
    try {
      const response = await defaultFetchRecent();
      recentLocations = (response.locations || []).slice(0, 10);
    } catch {
      recentLocations = [];
    }
    await tick();
    document.getElementById('sessionPath')?.focus();
  }

  function closeNewSessionModal() {
    newSessionOpen = false;
    document.body?.classList.remove('modal-sheet-open');
  }

  async function createSession() {
    const path = newSessionPath.trim();
    if (!path) {
      newSessionError = t('index.enterPath');
      return;
    }
    creating = true;
    newSessionError = '';
    try {
      const response = await defaultCreateSession(path);
      if (response.ok && response.id) {
        navigate('/session?id=' + encodeURIComponent(response.id));
        return;
      }
      newSessionError = response.error || t('index.failedCreateSession');
    } catch (error) {
      newSessionError = error.message || t('index.networkError');
    } finally {
      creating = false;
    }
  }

  function closeMenu() {
    menuOpen = false;
  }
  function toggleMenu() {
    menuOpen = !menuOpen;
  }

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

  async function openProjectsModal() {
    closeMenu();
    newSessionOpen = false;
    projectsOpen = true;
    document.body?.classList.add('modal-sheet-open');
    await refreshProjectsList();
  }

  function closeProjectsModal() {
    projectsOpen = false;
    document.body?.classList.remove('modal-sheet-open');
  }

  async function updateProject(path, action) {
    projectsBusy = true;
    projectsError = '';
    try {
      await defaultUpdateProject(path, action);
      await refreshSessions();
      await refreshProjectsList();
    } catch (error) {
      projectsError = error.message || t('index.failedUpdateProject');
    } finally {
      projectsBusy = false;
    }
  }

  // The list is not shown once "Latest session" is chosen: replace this history
  // entry so Back never returns to it. Stays on the list with no session yet.
  async function openLatestSession() {
    const target = await latestSessionUrl().catch(() => '');
    if (target && window.location.pathname === '/') window.history.replaceState({}, '', target);
  }

  async function chooseHomeView(view) {
    homeViewSaving = true;
    homeViewError = '';
    try {
      await writeSettingAsync(homeViewStorageKey, view, { storage: localStorage });
    } catch {
      homeViewError = t('index.homeViewSaveFailed');
      homeViewSaving = false;
      return;
    }
    homeViewSaving = false;
    homeViewChoiceNeeded = false;
    if (view === 'session') await openLatestSession();
  }

  $effect(() => {
    if (!homeViewChoiceNeeded) return;
    document.body.classList.add('modal-sheet-open');
    return () => document.body.classList.remove('modal-sheet-open');
  });

  function openPalette() {
    openSessionPalette();
  }

  onMount(() => {
    const previousTitle = document.title;
    document.title = 'Pi Sessions';
    configureSettingsSync({ fetchImpl: window.fetch.bind(window) });
    setupKeyboardNav({ windowImpl: window, documentImpl: document });

    hydrateSettings({ storage: localStorage })
      .then((settings) => {
        if (!settings) return;
        if (reloadIfLanguageChanged(settings, { windowImpl: window })) return;
        const homeView = settings[homeViewStorageKey] || '';
        homeViewChoiceNeeded = homeView === '';
        // A stale local cache let the list render; the server says otherwise.
        if (homeView === 'session') openLatestSession();
        const serverLayout = settings[layoutStorageKey] === 'projects' ? 'projects' : 'timeline';
        if (serverLayout !== layout) setLayout(serverLayout);
      })
      .catch(() => {});

    const statusEvents = createStatusEvents({
      onSnapshot: (snapshot) => setRunningSessions(snapshot),
      onDelta: (status) => setSessionRunning(status.id, status.running, status),
      onMessage: (message) => {
        if (message === 'new-session') refreshSessions({ preserveWindow: true });
        if (message === 'reload') scheduleReload();
      },
    });
    try {
      statusEvents.connect();
    } catch {}
    const settingsEvents = createAppEvents({
      event: 'settings',
      onEvent: (payload) => {
        applyRemoteSettings(payload, {
          storage: localStorage,
          documentImpl: document,
          windowImpl: window,
        });
        // Chosen in another tab or from Settings.
        if (payload?.settings?.[homeViewStorageKey]) homeViewChoiceNeeded = false;
      },
    });
    try {
      settingsEvents.connect();
    } catch {}

    const keydown = (e) => {
      if (matchesAction('toggle-theme', e)) {
        e.preventDefault();
        e.stopPropagation();
        toggleTheme(window, document);
        syncThemeIcons(document);
        return;
      }
      if (matchesAction('open-palette', e)) {
        e.preventDefault();
        openPalette();
        return;
      }
      if (e.key === 'Escape') {
        if (menuOpen) closeMenu();
        else if (projectsOpen) closeProjectsModal();
        else if (newSessionOpen) closeNewSessionModal();
      }
    };
    window.addEventListener('keydown', keydown, { capture: true });
    const click = () => closeMenu();
    window.addEventListener('click', click);

    refreshSessions({ preserveWindow: !!cached });

    return () => {
      writeRouteCache('sessions', {
        sessions: $state.snapshot(sessions),
        total,
        running: { ids: [...runningSessionIds], statuses: Object.fromEntries(runningStatuses) },
      });
      document.title = previousTitle;
      document.body?.classList.remove('modal-sheet-open');
      window.removeEventListener('keydown', keydown, { capture: true });
      window.removeEventListener('click', click);
      statusEvents.cleanup?.();
      settingsEvents.cleanup?.();
      if (reloadTimer) clearTimeout(reloadTimer);
    };
  });
</script>

<IndexHeader
  {layout}
  {totalSessionsLabel}
  {runningCount}
  runningVisible={runningCount > 0}
  onSearch={openPalette}
  onToggleMenu={toggleMenu}
  onLayoutChange={setLayout}
  onSchedules={() => navigate('/schedules', { state: backState() })}
/>

<HomeViewChooser
  open={homeViewChoiceNeeded}
  saving={homeViewSaving}
  error={homeViewError}
  onChoose={chooseHomeView}
/>

<HomeMenu
  open={menuOpen}
  onClose={closeMenu}
  onNewSession={openNewSessionModal}
  onManageProjects={openProjectsModal}
/>

<button
  class="new-session-btn new-session-btn-mobile"
  id="newSessionBtn"
  type="button"
  data-new-session-btn
  aria-label={t('index.startNewSession')}
  title={t('index.newSession')}
  onclick={openNewSessionModal}>+</button
>

<CommandPalette
  onNewSession={openNewSessionModal}
  {runningSessionIds}
  navigate={(url) => navigate(url)}
/>

<SessionsList
  {sessions}
  {layout}
  {runningSessionIds}
  {runningStatuses}
  {loading}
  {layoutReady}
  {hasMore}
  {loadingMore}
  onLoadMore={loadMore}
/>

<NewSessionModal
  open={newSessionOpen}
  recent={recentLocations}
  bind:path={newSessionPath}
  {creating}
  error={newSessionError}
  onClose={closeNewSessionModal}
  onCreate={createSession}
/>

<ProjectsModal
  open={projectsOpen}
  {projects}
  filterEnabled={projectsFilterEnabled}
  error={projectsError}
  busy={projectsBusy}
  onClose={closeProjectsModal}
  onToggleProject={(path, enabled) => updateProject(path, enabled ? 'enable' : 'disable')}
  onToggleAll={(enabled) => updateProject('', enabled ? 'enable-all' : 'disable-all')}
  onToggleFilter={(enabled) => updateProject('', enabled ? 'enable-filter' : 'disable-filter')}
  onRegister={(path) => updateProject(path, 'register')}
  onRemove={(path) => updateProject(path, 'remove')}
/>
