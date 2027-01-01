<script>
  import { untrack } from 'svelte';
  import { SvelteMap, SvelteSet } from 'svelte/reactivity';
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
  import { handleNavClick } from '../../shared/navigation.js';
  import { openNewSession } from '../../session/open-focus.js';
  import { pageUrl } from '../../shared/machine.js';
  import { showToast } from '../../shared/toast.js';
  import { prefetchSession, prefetchSessionSoon } from '../../routes/session-prefetch.js';
  import { machineSessions } from '../../index/machine-sessions.svelte.js';
  import { pageMachineId } from '../../shared/view-machine.svelte.js';
  import { getSpinnerConfig } from '../../session/live/chat-preview.js';
  import { sessionRuntime } from '../../session/session-runtime.js';
  import { askAndRenameSession, runArchiveAction } from '../../session/sidebar-actions.svelte.js';
  import RowMenu from './RowMenu.svelte';

  // The project rows of one machine. `cwd` and `currentSessionId` are only set
  // for the machine the page belongs to.
  let {
    machineId,
    index,
    // Its heading already says why nothing could be loaded.
    unavailable = false,
    createSession,
    cwd = '',
    currentSessionId = '',
    runningSessionIds = null,
    unseenDoneSessionIds = null,
    spinnerChar = '',
    spinnerStyle = '',
  } = $props();

  let creatingSessionIn = $state('');
  // Kept with the machine: this list is rebuilt when the sidebar shows another one.
  const expandedProjects = $derived(machineSessions(machineId).expandedProjects);
  // How many sessions each project shows; scrolling its list shows more.
  const shownSessionCounts = new SvelteMap();

  // One more than fits in .sidebar-project-sessions--scrollable, or it could not scroll.
  const sessionPageSize = 6;
  const activeSessionCat = getSpinnerConfig(null);
  const activeSessionCatStyle = `font-family:${activeSessionCat.fontFamily}`;
  // The project last open here stays first when the user moves to another machine.
  // On a first visit the session about to open is the newest one.
  const firstProject = $derived(
    cwd ||
      machineSessions(machineId).cwd ||
      (!currentSessionId && machineId === pageMachineId() && index.newestSession()?.project) ||
      '',
  );
  const projects = $derived(index.projects(firstProject));
  const liveRunningProjects = $derived.by(() => {
    const paths = new SvelteSet();
    if (!runningSessionIds) return paths;
    for (const project of runningSessionIds.values()) {
      if (project) paths.add(project);
    }
    return paths;
  });

  function projectName(path) {
    return path.split(/[\\/]/).filter(Boolean).at(-1) || path;
  }

  function isRunning(sessionId) {
    return !!runningSessionIds?.has(sessionId);
  }

  let cancelPrefetch = () => {};

  function onPointerEnter(sessionId) {
    cancelPrefetch();
    if (machineId === pageMachineId()) prefetchSession(machineId, sessionId);
    else if (!unavailable) cancelPrefetch = prefetchSessionSoon(machineId, sessionId);
  }

  function onPress(sessionId) {
    if (!unavailable) prefetchSession(machineId, sessionId);
  }

  function shownSessions(project) {
    return index
      .sessionsIn(project.path)
      .slice(0, shownSessionCounts.get(project.path) || sessionPageSize);
  }

  function projectItems(project, name) {
    const action = (kind) =>
      runArchiveAction(kind, {
        machineId,
        project: project.path,
        sessionIds: index.sessionsIn(project.path).map(({ id }) => id),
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
        machineId,
        id: session.id,
        name: session.name,
        leavesCurrent: session.id === currentSessionId,
      });
    return [
      {
        key: 'rename',
        label: t('sidebar.rename'),
        icon: Pencil,
        onSelect: () => askAndRenameSession(session, { machineId }),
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
    return (
      liveRunningProjects.has(project.path) ||
      index.sessionsIn(project.path).some((session) => isRunning(session.id))
    );
  }

  function toggleProject(project) {
    if (!expandedProjects.delete(project.path)) expandedProjects.add(project.path);
  }

  function onProjectSessionsScroll(event, project) {
    const list = event.currentTarget;
    if (list.scrollHeight - list.scrollTop - list.clientHeight > 24) return;
    const shown = shownSessions(project).length;
    if (shown < project.sessionCount) {
      shownSessionCounts.set(project.path, shown + sessionPageSize);
    }
  }

  function onSessionClick(event, href) {
    handleNavClick(event, href);
    if (sessionRuntime.layout?.isMobileLayout?.()) sessionRuntime.layout?.closeSidebar?.();
  }

  async function startSessionIn(project) {
    if (creatingSessionIn) return;
    creatingSessionIn = project.path;
    try {
      const askedFrom = window.location.href;
      const response = await createSession(project.path, machineId);
      if (response?.id) {
        // The user may have opened something else meanwhile.
        if (window.location.href !== askedFrom) return;
        if (sessionRuntime.layout?.isMobileLayout?.()) sessionRuntime.layout?.closeSidebar?.();
        openNewSession(response.id, machineId);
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

  // Opening a session opens its project.
  $effect(() => {
    void currentSessionId;
    const opened = cwd || (machineId === pageMachineId() && firstProject);
    if (opened) untrack(() => expandedProjects.add(opened));
  });
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG -->

{#if !index.loaded && index.error}
  {#if !unavailable}
    <div class="sidebar-session-state sidebar-session-state--error">{index.error}</div>
  {/if}
{:else if !index.loaded}
  <div class="sidebar-session-state">{t('session.loadingProjects')}</div>
{:else if projects.length === 0}
  <div class="sidebar-session-state">{t('index.noProjectsFound')}</div>
{:else}
  {#each projects as project, projectIndex (project.path)}
    {@const name = projectName(project.path)}
    {@const expanded = expandedProjects.has(project.path)}
    <section
      class="sidebar-project-group"
      class:sidebar-project-group--current={project.path === cwd}
    >
      <div class="sidebar-project-row">
        <button
          type="button"
          class="sidebar-project-heading"
          title={project.path}
          aria-expanded={expanded}
          aria-controls={`sidebar-project-sessions-${machineId}-${projectIndex}`}
          onclick={() => toggleProject(project)}
        >
          <span
            class="sidebar-project-disclosure"
            class:sidebar-project-disclosure--expanded={expanded}
          >
            {@html icon(ChevronRight, { size: 12, strokeWidth: 1.8 })}
          </span>
          <span class="sidebar-project-folder">
            {@html icon(expanded ? FolderOpen : Folder, { size: 15, strokeWidth: 1.7 })}
          </span>
          <span class="sidebar-project-title">{name}</span>
          <span class="sidebar-project-session-count">{project.sessionCount}</span>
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

      {#if expanded}
        <div
          id={`sidebar-project-sessions-${machineId}-${projectIndex}`}
          class="sidebar-project-sessions"
          class:sidebar-project-sessions--scrollable={project.sessionCount > sessionPageSize}
          role="region"
          aria-label={t('session.projectSessions', { project: name })}
          onscroll={(event) => onProjectSessionsScroll(event, project)}
        >
          {#each shownSessions(project) as session (session.id)}
            {@const activeSession = session.id === currentSessionId}
            {@const href = pageUrl(`/session?id=${encodeURIComponent(session.id)}`, machineId)}
            <div class="sidebar-row-with-menu">
              <a
                class="sidebar-project-session"
                class:sidebar-project-session--active={activeSession}
                class:sidebar-project-session--running={isRunning(session.id)}
                {href}
                aria-current={activeSession ? 'page' : undefined}
                onclick={(event) => onSessionClick(event, href)}
                onpointerenter={() => onPointerEnter(session.id)}
                onpointerleave={() => cancelPrefetch()}
                onmousedown={() => onPress(session.id)}
                ontouchstart={() => onPress(session.id)}
              >
                <span class="sidebar-project-session-title">{session.name}</span>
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

          {#if project.sessionCount === 0}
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
{/if}
