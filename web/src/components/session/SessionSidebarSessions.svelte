<script>
  import { onMount, tick, untrack } from 'svelte';
  import {
    icon,
    Archive,
    Check,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    FolderGit2,
    Pencil,
    Search,
    Trash2,
  } from '../../shared/icons.js';
  import { t } from '../../shared/i18n.js';
  import { handleNavClick } from '../../shared/navigation.js';
  import { keepScroll } from '../../shared/keep-scroll.svelte.js';
  import { pageUrl } from '../../shared/machine.js';
  import { pageMachineId } from '../../shared/view-machine.svelte.js';
  import {
    formatRelativeTime,
    groupSessionsByDate,
    sessionModelLabel,
    sessionsCountLabel,
  } from '../../index/sessions.js';
  import { matchesSessionQuery } from '../../index/session-index.svelte.js';
  import { showsAllMachines } from '../../index/other-machines.svelte.js';
  import { prefetchSession, prefetchSessionSoon } from '../../routes/session-prefetch.js';
  import { getSpinnerConfig } from '../../session/live/chat-preview.js';
  import { sessionRuntime } from '../../session/session-runtime.js';
  import { askAndRenameSession, runArchiveAction } from '../../session/sidebar-actions.svelte.js';
  import MachineLabel from '../machines/MachineLabel.svelte';
  import MachineSwitcher from '../machines/MachineSwitcher.svelte';
  import { hasSeveralMachines, listedMachines } from '../machines/machine-entries.js';
  import RowMenu from './RowMenu.svelte';

  let {
    cwd = '',
    currentSessionId = '',
    index = null,
    runningSessionIds = null,
    unseenDoneSessionIds = null,
  } = $props();

  let currentPage = $state(0);
  let query = $state('');
  let now = $state(Date.now());
  let spinnerChar = $state('');
  let spinnerStyle = $state('');
  let selection = $state(untrack(() => ({ machineId: pageMachineId(), project: cwd })));
  let projectsOpen = $state(false);
  let projectQuery = $state('');
  let projectSwitcherEl = $state(null);
  let projectSearchEl = $state(null);
  let sessionListEl = $state(null);
  let followed = untrack(() => ({ machineId: pageMachineId(), project: cwd }));

  const pageSize = 20;
  const activeSessionCat = getSpinnerConfig(null);
  const activeSessionCatStyle = `font-family:${activeSessionCat.fontFamily}`;
  const machines = $derived(listedMachines(index));
  const grouped = $derived(showsAllMachines());
  // Another machine's project is out of reach once that machine is not listed.
  const browsedMachine = $derived(machines.find(({ id }) => id === selection.machineId));
  const machine = $derived(browsedMachine || machines.find(({ current }) => current));
  const selectedProject = $derived(browsedMachine ? selection.project : cwd);
  const inCurrentProject = $derived(!!machine.current && selectedProject === cwd);
  const runningIds = $derived(machine.current ? runningSessionIds : machine.running);
  const projectName = $derived(
    selectedProject.split(/[\\/]/).filter(Boolean).at(-1) || selectedProject,
  );
  const projectSessions = $derived(machine.index.sessionsIn(selectedProject));
  const matchingSessions = $derived(
    query.trim()
      ? projectSessions.filter((session) => matchesSessionQuery(session, query))
      : projectSessions,
  );
  const totalSessions = $derived(matchingSessions.length);
  // Sessions can leave while the last page is open.
  const pageIndex = $derived(
    Math.min(currentPage, Math.max(0, Math.ceil(totalSessions / pageSize) - 1)),
  );
  const sessions = $derived(
    matchingSessions.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize),
  );
  const projectGroups = $derived.by(() => {
    if (!projectsOpen) return [];
    const normalizedQuery = projectQuery.trim().toLowerCase();
    return machines
      .map((machine) => ({
        machine,
        projects: machine.index.projects(machine.current ? cwd : '').filter((project) =>
          String(project.path || '')
            .toLowerCase()
            .includes(normalizedQuery),
        ),
      }))
      .filter(
        ({ machine, projects }) =>
          !grouped || !normalizedQuery || projects.length > 0 || !machine.index.loaded,
      );
  });
  const groupedSessions = $derived(groupSessionsByDate(sessions, now));
  const pageStart = $derived(totalSessions && sessions.length ? pageIndex * pageSize + 1 : 0);
  const pageEnd = $derived(pageStart ? pageStart + sessions.length - 1 : 0);
  const hasPreviousPage = $derived(pageIndex > 0);
  const pageStatus = $derived(
    t('session.sessionsPageStatus', { start: pageStart, end: pageEnd, total: totalSessions }),
  );
  const hasNextPage = $derived((pageIndex + 1) * pageSize < totalSessions);

  const dateBucketKeys = {
    today: 'index.dateToday',
    yesterday: 'index.dateYesterday',
    previous7days: 'index.datePrevious7Days',
    previous30days: 'index.datePrevious30Days',
    older: 'index.dateOlder',
  };

  let cancelPrefetch = () => {};
  const reachable = $derived(machine.current || machine.status === 'ready');

  function onPointerEnter(sessionId) {
    cancelPrefetch();
    if (machine.current) prefetchSession(machine.id, sessionId);
    else if (reachable) cancelPrefetch = prefetchSessionSoon(machine.id, sessionId);
  }

  function onPress(sessionId) {
    if (reachable) prefetchSession(machine.id, sessionId);
  }

  function isRunning(sessionId) {
    return !!runningIds?.has(sessionId);
  }

  function sessionItems(session) {
    const machineId = machine.id;
    const action = (kind) =>
      runArchiveAction(kind, {
        machineId,
        id: session.id,
        name: session.name,
        leavesCurrent: !!machine.current && session.id === currentSessionId,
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

  keepScroll(
    () => sessionListEl,
    () => `${machine.id}/${selectedProject}`,
  );

  function showPage(nextPage) {
    currentPage = nextPage;
    sessionListEl?.scrollTo?.({ top: 0 });
  }

  async function openProjectSwitcher() {
    projectsOpen = true;
    projectQuery = '';
    await tick();
    projectSearchEl?.focus();
  }

  function isSelected(machineId, project) {
    return machineId === machine.id && project === selectedProject;
  }

  function selectProject(machineId, project) {
    projectsOpen = false;
    if (!project || isSelected(machineId, project)) return;
    query = '';
    selection = { machineId, project };
    showPage(0);
  }

  function onSessionSearch(event) {
    query = event.currentTarget.value;
    showPage(0);
  }

  // Follow the open session to its machine and project, unless the user is browsing
  // another project that is still listed. The query was typed for the previous
  // project, so it is cleared.
  $effect(() => {
    const next = { machineId: pageMachineId(), project: cwd };
    const previous = followed;
    if (next.machineId === previous.machineId && next.project === previous.project) return;
    followed = next;
    untrack(() => {
      const browsing =
        selection.machineId !== previous.machineId || selection.project !== previous.project;
      if (browsing && browsedMachine) return;
      query = '';
      selection = next;
      showPage(0);
    });
  });

  $effect(() => {
    if (!runningIds?.size) {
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

  function onSessionClick(event, href) {
    handleNavClick(event, href);
    if (sessionRuntime.layout?.isMobileLayout?.()) sessionRuntime.layout?.closeSidebar?.();
  }

  onMount(() => {
    const timer = setInterval(() => {
      now = Date.now();
    }, 60000);
    const onDocumentClick = (event) => {
      if (projectsOpen && !projectSwitcherEl?.contains(event.target)) projectsOpen = false;
    };
    const onDocumentKeydown = (event) => {
      if (event.key === 'Escape' && projectsOpen) {
        event.preventDefault();
        projectsOpen = false;
      }
    };

    document.addEventListener('click', onDocumentClick);
    document.addEventListener('keydown', onDocumentKeydown);

    return () => {
      clearInterval(timer);
      document.removeEventListener('click', onDocumentClick);
      document.removeEventListener('keydown', onDocumentKeydown);
    };
  });
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG -->

<div class="sidebar-session-controls">
  {#if cwd || grouped}
    <div class="sidebar-project-switcher" bind:this={projectSwitcherEl}>
      <button
        type="button"
        class="sidebar-project"
        title={`${t('session.switchProject')}: ${selectedProject}`}
        aria-haspopup="dialog"
        aria-expanded={projectsOpen}
        aria-controls="sidebar-project-picker"
        onclick={() => (projectsOpen ? (projectsOpen = false) : openProjectSwitcher())}
      >
        <span class="sidebar-project-icon">{@html icon(FolderGit2, { size: 15 })}</span>
        <span class="sidebar-project-copy">
          {#if selectedProject}
            <span class="sidebar-project-label"
              >{t(
                inCurrentProject ? 'session.currentProject' : 'session.browsingProject',
              )}{#if grouped}{` · ${machine.name}`}{/if}</span
            >
          {/if}
          <span class="sidebar-project-name">{projectName || t('session.switchProject')}</span>
        </span>
        {#if machine.index.loaded && selectedProject}
          <span
            class="sidebar-project-count"
            title={sessionsCountLabel(projectSessions.length)}
            aria-label={sessionsCountLabel(projectSessions.length)}>{projectSessions.length}</span
          >
        {/if}
        <span class="sidebar-project-chevron">{@html icon(ChevronDown, { size: 13 })}</span>
      </button>

      {#if projectsOpen}
        <div
          id="sidebar-project-picker"
          class="sidebar-project-picker"
          role="dialog"
          aria-label={t('session.switchProject')}
        >
          <label class="sidebar-project-search">
            <span>{@html icon(Search, { size: 13 })}</span>
            <input
              type="search"
              bind:this={projectSearchEl}
              bind:value={projectQuery}
              placeholder={t('index.searchProjects')}
              aria-label={t('index.searchProjects')}
            />
          </label>
          <div class="sidebar-project-options">
            {#each projectGroups as group (group.machine.id)}
              <div data-machine-projects={group.machine.id}>
                {#if grouped}
                  <div class="sidebar-machine-heading">
                    <MachineLabel name={group.machine.name} status={group.machine.status} />
                  </div>
                {/if}
                {#if !group.machine.index.loaded}
                  <div class="sidebar-project-state">
                    {(grouped && group.machine.index.error) || t('session.loadingProjects')}
                  </div>
                {:else}
                  {#each group.projects as project (project.path)}
                    {@const name =
                      project.path.split(/[\\/]/).filter(Boolean).at(-1) || project.path}
                    {@const selected = isSelected(group.machine.id, project.path)}
                    <button
                      type="button"
                      class="sidebar-project-option"
                      class:active={selected}
                      title={project.path}
                      onclick={() => selectProject(group.machine.id, project.path)}
                    >
                      <span class="sidebar-project-option-copy">
                        <span class="sidebar-project-option-name">{name}</span>
                        <span class="sidebar-project-option-path">{project.path}</span>
                      </span>
                      <span class="sidebar-project-option-count">{project.sessionCount || 0}</span>
                      {#if selected}
                        <span class="sidebar-project-option-check"
                          >{@html icon(Check, { size: 13 })}</span
                        >
                      {/if}
                    </button>
                  {:else}
                    <div class="sidebar-project-state">
                      {projectQuery.trim()
                        ? t('index.noProjectsMatch')
                        : t('index.noProjectsFound')}
                    </div>
                  {/each}
                {/if}
              </div>
            {:else}
              <div class="sidebar-project-state">{t('index.noProjectsMatch')}</div>
            {/each}
          </div>
        </div>
      {/if}
    </div>
  {/if}
  <label class="sidebar-search-shell">
    <span class="sidebar-search-icon">{@html icon(Search, { size: 13 })}</span>
    <input
      type="search"
      class="sidebar-search"
      value={query}
      oninput={onSessionSearch}
      placeholder={t('session.searchProjectSessions')}
      aria-label={t('session.searchProjectSessions')}
    />
  </label>
</div>

<div class="sidebar-session-list" bind:this={sessionListEl}>
  {#if !selectedProject && machine.index.loaded}
    <div class="sidebar-session-state">
      {currentSessionId ? t('session.projectUnavailable') : t('index.noSessionsYet')}
    </div>
  {:else if !machine.index.loaded && machine.index.error}
    <div class="sidebar-session-state sidebar-session-state--error">{machine.index.error}</div>
  {:else if !machine.index.loaded}
    <div class="sidebar-session-state">{t('index.loadingSessions')}</div>
  {:else if sessions.length === 0}
    <div class="sidebar-session-state">
      {query.trim() ? t('session.noMatchingProjectSessions') : t('session.noProjectSessions')}
    </div>
  {:else}
    {#each groupedSessions as group (group.bucket)}
      <section class="sidebar-session-group">
        {#if !query.trim()}
          <h2 class="sidebar-session-group-heading">
            <span>{t(dateBucketKeys[group.bucket])}</span>
            <span class="sidebar-session-group-count">{group.sessions.length}</span>
          </h2>
        {/if}
        {#each group.sessions as session (`${machine.id}/${session.id}`)}
          {@const href = pageUrl(`/session?id=${encodeURIComponent(session.id)}`, machine.id)}
          {@const activeSession = inCurrentProject && session.id === currentSessionId}
          <div class="sidebar-row-with-menu">
            <a
              class="sidebar-session-row"
              class:sidebar-session-row--active={activeSession}
              class:sidebar-session-row--running={isRunning(session.id)}
              {href}
              aria-current={activeSession ? 'page' : undefined}
              onclick={(event) => onSessionClick(event, href)}
              onpointerenter={() => onPointerEnter(session.id)}
              onpointerleave={() => cancelPrefetch()}
              onmousedown={() => onPress(session.id)}
              ontouchstart={() => onPress(session.id)}
            >
              <span class="sidebar-session-copy">
                <span class="sidebar-session-heading">
                  <span class="sidebar-session-title">{session.name}</span>
                  {#if activeSession}
                    <span
                      class="sidebar-session-indicator"
                      class:sidebar-session-indicator--running={isRunning(session.id)}
                      aria-hidden={isRunning(session.id) ? undefined : 'true'}
                      aria-label={isRunning(session.id) ? t('index.active') : undefined}
                      style={activeSessionCatStyle}>{activeSessionCat.frames[0]}</span
                    >
                  {/if}
                  {#if isRunning(session.id) && !activeSession}
                    <span
                      class="sidebar-running-spinner"
                      data-running-spinner
                      aria-label={t('index.active')}
                      style={spinnerStyle}>{spinnerChar}</span
                    >
                  {:else if (machine.current ? unseenDoneSessionIds : machine.unseenDone)?.has(session.id) && !activeSession}
                    <span
                      class="sidebar-session-indicator sidebar-session-indicator--done"
                      data-done-indicator
                      aria-label={t('session.runFinishedUnseen')}
                      title={t('session.runFinishedUnseen')}
                      style={activeSessionCatStyle}>{activeSessionCat.frames[0]}</span
                    >
                  {/if}
                </span>
                <span class="sidebar-session-meta">
                  <span title={session.lastActivity}
                    >{formatRelativeTime(session.lastActivity, now)}</span
                  >
                  {#if sessionModelLabel(session)}
                    <span class="sidebar-session-model" title={sessionModelLabel(session)}
                      >{sessionModelLabel(session)}</span
                    >
                  {/if}
                </span>
              </span>
            </a>
            <RowMenu label={t('sidebar.moreActions')} items={sessionItems(session)} />
          </div>
        {/each}
      </section>
    {/each}
  {/if}
</div>
<div class="tree-status sidebar-session-status" id="sidebar-session-status">
  <span title={pageStatus}>
    {#if hasSeveralMachines()}
      <span aria-hidden="true">{pageStart}–{pageEnd} / {totalSessions}</span>
      <span class="sr-only">{pageStatus}</span>
    {:else}
      {pageStatus}
    {/if}
  </span>
  <MachineSwitcher />
  <span class="sidebar-session-pagination">
    <button
      type="button"
      title={t('session.previousSessionsPage')}
      aria-label={t('session.previousSessionsPage')}
      disabled={!hasPreviousPage}
      onclick={() => showPage(pageIndex - 1)}
    >
      {@html icon(ChevronLeft, { size: 13 })}
    </button>
    <button
      type="button"
      title={t('session.nextSessionsPage')}
      aria-label={t('session.nextSessionsPage')}
      disabled={!hasNextPage}
      onclick={() => showPage(pageIndex + 1)}
    >
      {@html icon(ChevronRight, { size: 13 })}
    </button>
  </span>
</div>
