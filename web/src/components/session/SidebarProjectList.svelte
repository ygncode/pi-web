<script>
  import { untrack } from 'svelte';
  import { SvelteMap, SvelteSet } from 'svelte/reactivity';
  import {
    icon,
    Archive,
    ChevronRight,
    Eye,
    EyeOff,
    Folder,
    FolderOpen,
    Hourglass,
    Network,
    Pause,
    Pencil,
    Play,
    Plus,
    Square,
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
  import { openProjects } from '../../session/session-modals.svelte.js';
  import { sessionRuntime } from '../../session/session-runtime.js';
  import {
    askAboutReports,
    askAndRenameSession,
    changeSwarm,
    hideProject,
    runArchiveAction,
    showProject,
  } from '../../session/sidebar-actions.svelte.js';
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
  // Leads whose idle sessions are shown too.
  const unfoldedLeads = new SvelteSet();

  // One more than fits in .sidebar-project-sessions--scrollable, or it could not scroll.
  const sessionPageSize = 6;
  const activeSessionCat = getSpinnerConfig(null);
  const activeSessionCatStyle = `font-family:${activeSessionCat.fontFamily}`;
  // The project last open here stays first when the user moves to another machine.
  // On a first visit the session about to open is the newest one.
  const lastProject = $derived(machineSessions(machineId).cwd);
  const firstProject = $derived(
    cwd ||
      ((machineId === pageMachineId() || !index.isHidden(lastProject)) && lastProject) ||
      (!currentSessionId && machineId === pageMachineId() && index.newestSession()?.project) ||
      '',
  );
  const projects = $derived(index.projects(firstProject));
  const hiddenCount = $derived(index.hiddenCount());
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

  // Itself, or one below it: runs, is open, or has a result nobody has seen.
  function isOfInterest({ session, started }) {
    return (
      isRunning(session.id) ||
      session.held ||
      session.id === currentSessionId ||
      !!unseenDoneSessionIds?.has(session.id) ||
      started.some(isOfInterest)
    );
  }

  // A lead's sessions below it. The idle ones are behind one row.
  function sessionRows(lead) {
    const isUnfolded = unfoldedLeads.has(lead.session.id);
    let folded = 0;
    const below = (started, level) =>
      started.flatMap((node) => {
        const deeper = below(node.started, level + 1);
        const isFolded = !isOfInterest(node);
        if (isFolded) folded += 1;
        return isFolded && !isUnfolded ? [] : [{ session: node.session, level }, ...deeper];
      });
    const rows = below(lead.started, 1);
    return [
      { session: lead.session, level: 0, isLead: lead.session.lead || lead.started.length > 0 },
      ...rows,
      ...(folded ? [{ foldOf: lead.session.id, count: folded, isUnfolded }] : []),
    ];
  }

  function shownRows(project) {
    return index
      .swarmsIn(project.path)
      .slice(0, shownSessionCounts.get(project.path) || sessionPageSize)
      .flatMap(sessionRows);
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
        key: 'swarm',
        label: t('swarm.new'),
        icon: Network,
        onSelect: () => startSessionIn(project, { newSwarm: true }),
      },
      project.isHidden
        ? {
            key: 'show',
            label: t('sidebar.showProject'),
            icon: Eye,
            onSelect: () => showProject(project.path, machineId),
          }
        : {
            key: 'hide',
            label: t('sidebar.hideProject'),
            icon: EyeOff,
            onSelect: ({ focusFrom }) =>
              hideProject(
                {
                  path: project.path,
                  name,
                  isRunning: isProjectRunning(project),
                  isOpen: project.path === cwd,
                  focusFrom,
                },
                machineId,
              ),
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

  function sessionItems({ session, isLead }) {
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
      ...(isLead
        ? [
            {
              key: 'reports',
              label: t('swarm.reports'),
              icon: Network,
              onSelect: () => askAboutReports(session, { machineId }),
            },
            {
              key: 'pause',
              label: t(session.paused ? 'swarm.resume' : 'swarm.pause'),
              icon: session.paused ? Play : Pause,
              onSelect: () =>
                changeSwarm(session.paused ? 'resume' : 'pause', session, { machineId }),
            },
            {
              key: 'stop',
              label: t('swarm.stopAll'),
              icon: Square,
              onSelect: () => changeSwarm('stop', session, { machineId }),
            },
          ]
        : []),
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

  function toggle(set, key) {
    if (!set.delete(key)) set.add(key);
  }

  function onProjectSessionsScroll(event, project) {
    const list = event.currentTarget;
    if (list.scrollHeight - list.scrollTop - list.clientHeight > 24) return;
    const shown = shownSessionCounts.get(project.path) || sessionPageSize;
    if (shown < index.swarmsIn(project.path).length) {
      shownSessionCounts.set(project.path, shown + sessionPageSize);
    }
  }

  function onSessionClick(event, href) {
    handleNavClick(event, href);
    if (sessionRuntime.layout?.isMobileLayout?.()) sessionRuntime.layout?.closeSidebar?.();
  }

  async function startSessionIn(project, options) {
    if (creatingSessionIn) return;
    creatingSessionIn = project.path;
    try {
      const askedFrom = window.location.href;
      const response = await (options
        ? createSession(project.path, machineId, options)
        : createSession(project.path, machineId));
      if (response?.id) {
        // The user may have opened something else meanwhile.
        if (window.location.href !== askedFrom) return;
        if (sessionRuntime.layout?.isMobileLayout?.()) sessionRuntime.layout?.closeSidebar?.();
        openNewSession(response.id, machineId);
        if (options?.newSwarm && !response.swarm) {
          showToast(t('swarm.tooOld'), { id: 'new-session-toast', duration: 6000 });
        }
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
{:else if projects.length === 0 && hiddenCount === 0}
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
          onclick={() => toggle(expandedProjects, project.path)}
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
          {#if project.isHidden}
            <span
              class="sidebar-project-hidden-mark"
              role="img"
              aria-label={t('sidebar.hiddenMark')}
              title={t('sidebar.hiddenMark')}
              >{@html icon(EyeOff, { size: 13, strokeWidth: 1.8 })}</span
            >
          {/if}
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
        {@const rows = shownRows(project)}
        <div
          id={`sidebar-project-sessions-${machineId}-${projectIndex}`}
          class="sidebar-project-sessions"
          class:sidebar-project-sessions--scrollable={project.sessionCount > sessionPageSize ||
            rows.length > sessionPageSize}
          role="region"
          aria-label={t('session.projectSessions', { project: name })}
          onscroll={(event) => onProjectSessionsScroll(event, project)}
        >
          {#each rows as row (row.foldOf ? `fold/${row.foldOf}` : row.session.id)}
            {#if row.foldOf}
              <button
                type="button"
                class="sidebar-swarm-fold"
                aria-expanded={row.isUnfolded}
                onclick={() => toggle(unfoldedLeads, row.foldOf)}
              >
                <span
                  class="sidebar-project-disclosure"
                  class:sidebar-project-disclosure--expanded={row.isUnfolded}
                  >{@html icon(ChevronRight, { size: 12, strokeWidth: 1.8 })}</span
                >
                {row.count === 1 ? t('swarm.idleOne') : t('swarm.idle', { count: row.count })}
              </button>
            {:else}
              {@const session = row.session}
              {@const activeSession = session.id === currentSessionId}
              {@const href = pageUrl(`/session?id=${encodeURIComponent(session.id)}`, machineId)}
              <div
                class="sidebar-row-with-menu"
                class:sidebar-row-in-swarm={row.level > 0}
                style:--swarm-level={row.level || undefined}
              >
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
                  {#if row.isLead}
                    <span
                      class="sidebar-swarm-lead"
                      role="img"
                      aria-label={t('swarm.lead')}
                      title={t('swarm.lead')}
                      >{@html icon(Network, { size: 13, strokeWidth: 1.8 })}</span
                    >
                  {/if}
                  <span class="sidebar-project-session-title">{session.name}</span>
                  {#if session.held || (session.paused && row.isLead)}
                    {@const state = t(session.paused ? 'swarm.paused' : 'swarm.held')}
                    <span class="sidebar-swarm-lead" role="img" aria-label={state} title={state}
                      >{@html icon(session.paused ? Pause : Hourglass, {
                        size: 13,
                        strokeWidth: 1.8,
                      })}</span
                    >
                  {/if}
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
                <RowMenu label={t('sidebar.moreActions')} items={sessionItems(row)} />
              </div>
            {/if}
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
  {#if hiddenCount > 0}
    <button
      type="button"
      class="sidebar-hidden-projects"
      aria-haspopup="dialog"
      title={t('index.manageProjectsTitle')}
      onclick={() => openProjects(machineId)}
    >
      {@html icon(EyeOff, { size: 13, strokeWidth: 1.8 })}
      <span
        >{hiddenCount === 1
          ? t('sidebar.hiddenOne')
          : t('sidebar.hiddenCount', { count: hiddenCount })}</span
      >
    </button>
  {/if}
{/if}
