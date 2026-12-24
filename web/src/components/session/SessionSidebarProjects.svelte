<script>
  import { onMount, untrack } from 'svelte';
  import { SvelteSet } from 'svelte/reactivity';
  import {
    icon,
    Archive,
    ChevronRight,
    Folder,
    FolderOpen,
    Pencil,
    Plus,
    Trash2,
  } from '../../shared/icons.js';
  import { t } from '../../shared/i18n.js';
  import { handleNavClick, navigate } from '../../shared/navigation.js';
  import { showToast } from '../../shared/toast.js';
  import {
    defaultCreateSession,
    defaultFetchProjects,
    defaultFetchSessions,
    normalizeSession,
  } from '../../index/sessions.js';
  import { prefetchSession } from '../../routes/session-prefetch.js';
  import { getSpinnerConfig } from '../../session/live/chat-preview.js';
  import { sessionRuntime } from '../../session/session-runtime.js';
  import { sessionTitle } from '../../session/session-title.svelte.js';
  import {
    removedProjects,
    removedSessionIds,
    renamedSessions,
    renameSessionRow,
    runArchiveAction,
  } from '../../session/sidebar-actions.svelte.js';
  import RowMenu from './RowMenu.svelte';
  import SidebarArchive from './SidebarArchive.svelte';

  let {
    cwd = '',
    currentSessionId = '',
    fetchProjects = defaultFetchProjects,
    fetchSessions = defaultFetchSessions,
    createSession = defaultCreateSession,
    runningSessionIds = null,
    runningSessionProjects = null,
    unseenDoneSessionIds = null,
  } = $props();

  let projects = $state([]);
  let loading = $state(true);
  let error = $state('');
  let spinnerChar = $state('');
  let spinnerStyle = $state('');
  let totalProjects = $state(0);
  let creatingSessionIn = $state('');
  let projectsLoaded = $state(false);
  let projectsLoadingMore = $state(false);
  let projectsLoadMoreError = $state('');
  let destroyed = false;
  // Pages are requested with the project that was current at first load so the
  // server's "current project first" ordering stays stable across pages even
  // after cwd changes; projects added out of band don't shift the offset.
  const pagedProjectsAnchor = untrack(() => cwd);
  let pagedProjectsOffset = 0;
  let syncedCwd = untrack(() => cwd);
  const mountedSessionId = untrack(() => currentSessionId);
  let syncedSessionId = mountedSessionId;
  let currentProjectSyncGeneration = 0;

  const projectPageSize = 20;
  const sessionPageSize = 5;
  const activeSessionCat = getSpinnerConfig(null);
  const activeSessionCatStyle = `font-family:${activeSessionCat.fontFamily}`;
  const sortedProjects = $derived(
    projects
      .filter((project) => !removedProjects.has(project.path))
      .sort((a, b) => Number(b.path === cwd) - Number(a.path === cwd)),
  );
  const liveRunningProjects = $derived.by(() => {
    const paths = new SvelteSet();
    if (!runningSessionProjects) return paths;
    for (const [sessionId, project] of runningSessionProjects) {
      if (project && isRunning(sessionId)) paths.add(project);
    }
    return paths;
  });

  function projectName(path) {
    return path.split(/[\\/]/).filter(Boolean).at(-1) || path;
  }

  function isRunning(sessionId) {
    return !!runningSessionIds?.has(sessionId);
  }

  function startPrefetch(sessionId) {
    if (sessionId) prefetchSession(sessionId);
  }

  function sessionLabel(session) {
    return (
      (session.id === sessionTitle.id && sessionTitle.name) ||
      renamedSessions.get(session.id) ||
      session.name ||
      session.id
    );
  }

  function visibleSessions(project) {
    return project.sessions.filter((session) => !removedSessionIds.has(session.id));
  }

  function visibleSessionCount(project) {
    const removed = project.sessions.length - visibleSessions(project).length;
    return Math.max(0, (project.sessionCount || 0) - removed);
  }

  function projectItems(project, name) {
    const action = (kind) =>
      runArchiveAction(kind, {
        project: project.path,
        name,
        leavesCurrent: !!currentSessionId && project.path === cwd,
      });
    return [
      {
        key: 'new',
        label: t('session.new'),
        icon: Plus,
        onSelect: () => startSessionIn(project),
      },
      {
        key: 'archive',
        label: t('sidebar.archiveAction'),
        icon: Archive,
        onSelect: () => action('archive'),
      },
      {
        key: 'delete',
        label: t('sidebar.delete'),
        icon: Trash2,
        danger: true,
        divider: true,
        onSelect: () => action('delete'),
      },
    ];
  }

  function sessionItems(session) {
    const action = (kind) =>
      runArchiveAction(kind, {
        id: session.id,
        name: sessionLabel(session),
        leavesCurrent: session.id === currentSessionId,
      });
    return [
      {
        key: 'rename',
        label: t('sidebar.rename'),
        icon: Pencil,
        onSelect: () => renameSessionRow({ ...session, name: sessionLabel(session) }),
      },
      {
        key: 'archive',
        label: t('sidebar.archiveAction'),
        icon: Archive,
        divider: true,
        onSelect: () => action('archive'),
      },
      {
        key: 'delete',
        label: t('sidebar.delete'),
        icon: Trash2,
        danger: true,
        onSelect: () => action('delete'),
      },
    ];
  }

  function isProjectRunning(project) {
    if (liveRunningProjects.has(project.path)) return true;
    if (project.runningSessionIds?.some((sessionId) => isRunning(sessionId))) return true;
    return project.sessions.some((session) => isRunning(session.id));
  }

  async function loadMoreProjectSessions(project) {
    if (
      project.sessionsLoading ||
      (project.sessionsLoaded && project.sessions.length >= project.sessionsTotal)
    ) {
      return;
    }

    project.sessionsLoading = true;
    project.sessionsError = '';
    try {
      const response = await fetchSessions({
        project: project.path,
        limit: sessionPageSize,
        offset: project.sessions.length,
      });
      if (destroyed) return;
      const nextSessions = (response.sessions || []).map(normalizeSession);
      const knownSessionIds = new Set(project.sessions.map((session) => session.id));
      project.sessions.push(...nextSessions.filter((session) => !knownSessionIds.has(session.id)));
      project.sessionsTotal = response.total ?? project.sessions.length;
      project.sessionsLoaded = true;
    } catch (err) {
      if (destroyed) return;
      project.sessionsError = err?.message || t('session.sessionsLoadFailed');
      project.sessionsLoaded = true;
    } finally {
      if (!destroyed) project.sessionsLoading = false;
    }
  }

  async function refreshProjectSessionsQuietly(project, generation) {
    try {
      const response = await fetchSessions({
        project: project.path,
        limit: Math.max(sessionPageSize, project.sessions.length),
        offset: 0,
      });
      if (destroyed || generation !== currentProjectSyncGeneration) return;
      const freshSessions = (response.sessions || []).map(normalizeSession);
      const freshSessionIds = new Set(freshSessions.map((session) => session.id));
      project.sessions = [
        ...freshSessions,
        ...project.sessions.filter((session) => !freshSessionIds.has(session.id)),
      ];
      project.sessionsTotal = response.total ?? project.sessions.length;
      project.sessionCount = Math.max(project.sessionCount || 0, project.sessionsTotal);
    } catch {
      // Keep the rows already shown; the next switch or scroll retries.
    }
  }

  async function fetchCurrentProject(projectPath, generation) {
    try {
      const response = await fetchProjects({
        limit: 1,
        offset: 0,
        currentProject: projectPath,
        currentSessionLimit: sessionPageSize,
        filtered: true,
      });
      if (destroyed || generation !== currentProjectSyncGeneration) return;
      const fetchedProject = (response.projects || []).find((p) => p.path === projectPath);
      if (!fetchedProject) return;
      const knownProject = projects.find((project) => project.path === projectPath);
      if (knownProject) return syncCurrentProject();
      const bundledSessions = Array.isArray(response.currentSessions)
        ? response.currentSessions.map(normalizeSession)
        : null;
      projects.push({
        ...fetchedProject,
        expanded: true,
        sessions: bundledSessions || [],
        sessionsTotal: bundledSessions
          ? (response.currentSessionsTotal ?? bundledSessions.length)
          : fetchedProject.sessionCount || 0,
        sessionsLoaded: !!bundledSessions,
        sessionsLoading: false,
        sessionsError: '',
      });
      const insertedProject = projects.at(-1);
      if (!insertedProject.sessionsLoaded) loadMoreProjectSessions(insertedProject);
    } catch {
      // The project still shows up through normal pagination.
    }
  }

  function syncCurrentProject() {
    const generation = ++currentProjectSyncGeneration;
    if (!cwd) return;
    const project = projects.find((candidate) => candidate.path === cwd);
    if (!project) {
      fetchCurrentProject(cwd, generation);
      return;
    }
    project.expanded = true;
    if (!project.sessionsLoaded) {
      loadMoreProjectSessions(project);
      return;
    }
    const sessionIsListed = project.sessions.some((session) => session.id === currentSessionId);
    if (currentSessionId && !sessionIsListed && !project.sessionsLoading) {
      refreshProjectSessionsQuietly(project, generation);
    }
  }

  function toggleProject(project) {
    project.expanded = !project.expanded;
    if (project.expanded && !project.sessionsLoaded) loadMoreProjectSessions(project);
  }

  function onProjectSessionsScroll(event, project) {
    const list = event.currentTarget;
    if (list.scrollHeight - list.scrollTop - list.clientHeight > 24) return;
    loadMoreProjectSessions(project);
  }

  async function loadMoreProjects(retryTransient = true) {
    if (projectsLoadingMore || (projectsLoaded && pagedProjectsOffset >= totalProjects)) {
      return;
    }

    projectsLoadingMore = true;
    projectsLoadMoreError = '';
    try {
      const response = await fetchProjects({
        limit: projectPageSize,
        offset: pagedProjectsOffset,
        currentProject: pagedProjectsAnchor,
        currentSessionLimit: sessionPageSize,
        filtered: true,
      });
      if (destroyed) return;
      const pageProjects = Array.isArray(response.projects) ? response.projects : [];
      pagedProjectsOffset += pageProjects.length;
      const knownProjectPaths = new Set(projects.map((project) => project.path));
      const nextProjects = pageProjects
        .filter((project) => !knownProjectPaths.has(project.path))
        .map((project) => {
          const expanded = project.path === cwd;
          const hasBundledSessions =
            project.path === pagedProjectsAnchor && Array.isArray(response.currentSessions);
          const bundledSessions = hasBundledSessions
            ? response.currentSessions.map(normalizeSession)
            : [];
          return {
            ...project,
            expanded,
            sessions: bundledSessions,
            sessionsTotal: hasBundledSessions
              ? (response.currentSessionsTotal ?? bundledSessions.length)
              : project.sessionCount || 0,
            sessionsLoaded: hasBundledSessions,
            sessionsLoading: false,
            sessionsError: '',
          };
        });
      projects.push(...nextProjects);
      totalProjects = response.total ?? pagedProjectsOffset;
      projectsLoaded = true;
      const currentProject = nextProjects.find((project) => project.expanded);
      if (currentProject && !currentProject.sessionsLoaded) {
        loadMoreProjectSessions(currentProject);
      }
    } catch (err) {
      if (destroyed) return;
      if (retryTransient && err instanceof TypeError) {
        projectsLoadingMore = false;
        await new Promise((resolve) => window.setTimeout(resolve, 350));
        if (!destroyed) return loadMoreProjects(false);
        return;
      }
      const message = err?.message || t('index.failedLoadProjects');
      if (projects.length === 0) error = message;
      else projectsLoadMoreError = message;
    } finally {
      if (!destroyed) projectsLoadingMore = false;
    }
  }

  function onProjectsScroll(event) {
    const list = event.currentTarget;
    if (list.scrollHeight - list.scrollTop - list.clientHeight > 40) return;
    loadMoreProjects();
  }

  function onSessionClick(event, href) {
    handleNavClick(event, href);
    if (sessionRuntime.layout?.isMobileLayout?.()) sessionRuntime.layout?.closeSidebar?.();
  }

  async function startSessionIn(project) {
    if (creatingSessionIn) return;
    creatingSessionIn = project.path;
    try {
      const response = await createSession(project.path);
      if (response?.id) {
        if (sessionRuntime.layout?.isMobileLayout?.()) sessionRuntime.layout?.closeSidebar?.();
        navigate('/session?id=' + encodeURIComponent(response.id));
        return;
      }
      showToast(response?.error || t('index.failedCreateSession'), {
        id: 'new-session-toast',
        duration: 2500,
      });
    } catch (err) {
      showToast(err?.message || t('index.networkError'), {
        id: 'new-session-toast',
        duration: 2500,
      });
    } finally {
      creatingSessionIn = '';
    }
  }

  $effect(() => {
    const nextCwd = cwd;
    const nextSessionId = currentSessionId;
    if (nextCwd === syncedCwd && nextSessionId === syncedSessionId) return;
    syncedCwd = nextCwd;
    syncedSessionId = nextSessionId;
    // While the first page is in flight, onMount syncs once it lands.
    if (!loading) untrack(() => syncCurrentProject());
  });

  $effect(() => {
    if (!runningSessionIds?.size) {
      spinnerChar = '';
      spinnerStyle = '';
      return;
    }

    const config = getSpinnerConfig(window);
    let frame = 0;
    spinnerChar = config.frames[0] || '';
    spinnerStyle = `font-family:${config.fontFamily};width:${config.width}`;
    const timer = window.setInterval(() => {
      frame = (frame + 1) % config.frames.length;
      spinnerChar = config.frames[frame] || '';
    }, config.interval);
    return () => window.clearInterval(timer);
  });

  onMount(() => {
    destroyed = false;
    loadMoreProjects().finally(() => {
      if (destroyed) return;
      loading = false;
      if (cwd !== pagedProjectsAnchor || currentSessionId !== mountedSessionId) {
        syncCurrentProject();
      }
    });

    return () => {
      destroyed = true;
    };
  });
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG -->

<div class="sidebar-projects-list" aria-live="polite" onscroll={onProjectsScroll}>
  {#if loading}
    <div class="sidebar-session-state">{t('session.loadingProjects')}</div>
  {:else if error}
    <div class="sidebar-session-state sidebar-session-state--error">{error}</div>
  {:else if sortedProjects.length === 0}
    <div class="sidebar-session-state">{t('index.noProjectsFound')}</div>
  {:else}
    {#each sortedProjects as project, projectIndex (project.path)}
      {@const name = projectName(project.path)}
      <section
        class="sidebar-project-group"
        class:sidebar-project-group--current={project.path === cwd}
      >
        <div class="sidebar-project-row">
          <button
            type="button"
            class="sidebar-project-heading"
            title={project.path}
            aria-expanded={project.expanded}
            aria-controls={`sidebar-project-sessions-${projectIndex}`}
            onclick={() => toggleProject(project)}
          >
            <span
              class="sidebar-project-disclosure"
              class:sidebar-project-disclosure--expanded={project.expanded}
            >
              {@html icon(ChevronRight, { size: 12, strokeWidth: 1.8 })}
            </span>
            <span class="sidebar-project-folder">
              {@html icon(project.expanded ? FolderOpen : Folder, { size: 15, strokeWidth: 1.7 })}
            </span>
            <span class="sidebar-project-title">{name}</span>
            <span class="sidebar-project-session-count">{visibleSessionCount(project)}</span>
            {#if isProjectRunning(project)}
              <span
                class="sidebar-project-running-spinner"
                data-project-running-spinner
                aria-label={t('session.projectActive')}
                style={spinnerStyle}>{spinnerChar}</span
              >
            {/if}
          </button>
          <RowMenu label={t('sidebar.moreActions')} items={projectItems(project, name)} />
        </div>

        {#if project.expanded}
          <div
            id={`sidebar-project-sessions-${projectIndex}`}
            class="sidebar-project-sessions"
            class:sidebar-project-sessions--scrollable={project.sessionsLoaded &&
              project.sessionsTotal > sessionPageSize}
            role="region"
            aria-label={t('session.projectSessions', { project: name })}
            onscroll={(event) => onProjectSessionsScroll(event, project)}
          >
            {#each visibleSessions(project) as session (session.id)}
              {@const activeSession = session.id === currentSessionId}
              {@const href = `/session?id=${encodeURIComponent(session.id)}`}
              <div class="sidebar-row-with-menu">
                <a
                  class="sidebar-project-session"
                  class:sidebar-project-session--active={activeSession}
                  class:sidebar-project-session--running={isRunning(session.id)}
                  {href}
                  aria-current={activeSession ? 'page' : undefined}
                  onclick={(event) => onSessionClick(event, href)}
                  onpointerenter={() => startPrefetch(session.id)}
                  onmousedown={() => startPrefetch(session.id)}
                  ontouchstart={() => startPrefetch(session.id)}
                >
                  <span class="sidebar-project-session-title">{sessionLabel(session)}</span>
                  {#if activeSession}
                    <span
                      class="sidebar-session-indicator"
                      class:sidebar-session-indicator--running={isRunning(session.id)}
                      aria-hidden={isRunning(session.id) ? undefined : 'true'}
                      aria-label={isRunning(session.id) ? t('index.active') : undefined}
                      style={activeSessionCatStyle}>{activeSessionCat.frames[0]}</span
                    >
                  {:else if isRunning(session.id)}
                    <span
                      class="sidebar-running-spinner"
                      data-running-spinner
                      aria-label={t('index.active')}
                      style={spinnerStyle}>{spinnerChar}</span
                    >
                  {:else if unseenDoneSessionIds?.has(session.id)}
                    <span
                      class="sidebar-session-indicator sidebar-session-indicator--done"
                      data-done-indicator
                      aria-label={t('session.runFinishedUnseen')}
                      title={t('session.runFinishedUnseen')}
                      style={activeSessionCatStyle}>{activeSessionCat.frames[0]}</span
                    >
                  {/if}
                </a>
                <RowMenu label={t('sidebar.moreActions')} items={sessionItems(session)} />
              </div>
            {/each}

            {#if project.sessionsLoading}
              <div class="sidebar-project-sessions-state">
                {t('session.loadingProjectSessions')}
              </div>
            {:else if project.sessionsError}
              <div class="sidebar-project-sessions-state sidebar-project-sessions-state--error">
                {project.sessionsError}
              </div>
            {:else if project.sessionsLoaded && visibleSessions(project).length === 0}
              <div class="sidebar-project-sessions-state">
                {t('session.noProjectSessions')}
                <button
                  type="button"
                  class="sidebar-project-new-session"
                  disabled={creatingSessionIn === project.path}
                  onclick={() => startSessionIn(project)}
                >
                  {@html icon(Plus, { size: 12, strokeWidth: 2 })}
                  <span>{t('index.startNewSession')}</span>
                </button>
              </div>
            {/if}
          </div>
        {/if}
      </section>
    {/each}
    {#if projectsLoadingMore}
      <div class="sidebar-project-load-more">{t('session.loadingMoreProjects')}</div>
    {:else if projectsLoadMoreError}
      <button
        type="button"
        class="sidebar-project-load-more sidebar-project-load-more--error"
        title={projectsLoadMoreError}
        onclick={() => loadMoreProjects()}
      >
        {t('session.projectsLoadMoreFailed')}
        <span class="sidebar-project-load-more-retry">{t('common.retry')}</span>
      </button>
    {/if}
  {/if}
</div>

<SidebarArchive />

<div class="tree-status">
  {t('session.projectsStatus', { loaded: projects.length, total: totalProjects })}
</div>
