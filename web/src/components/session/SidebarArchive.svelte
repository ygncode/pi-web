<script>
  import { untrack } from 'svelte';
  import {
    icon,
    Archive,
    ArchiveRestore,
    ChevronRight,
    Folder,
    FolderOpen,
    Trash2,
  } from '../../shared/icons.js';
  import { t } from '../../shared/i18n.js';
  import { normalizeSession } from '../../index/sessions.js';
  import { sessionIndex } from '../../index/session-index.svelte.js';
  import {
    fetchArchive as defaultFetchArchive,
    runArchiveAction,
    sidebarActions,
  } from '../../session/sidebar-actions.svelte.js';
  import RowMenu from './RowMenu.svelte';

  // Always-visible "Archive" row at the end of the Projects tab, independent
  // of the project filter. Expands inline to archived projects and their
  // sessions, each with Unarchive / Delete.
  let { fetchArchive = defaultFetchArchive, index = sessionIndex } = $props();

  let loading = $state(false);
  let error = $state('');
  let projects = $state([]);
  let total = $state(0);
  let loadGeneration = 0;

  function projectName(path) {
    return path.split(/[\\/]/).filter(Boolean).at(-1) || path || t('sidebar.noProject');
  }

  async function load() {
    const generation = ++loadGeneration;
    loading = projects.length === 0;
    error = '';
    try {
      const response = await fetchArchive();
      if (generation !== loadGeneration) return;
      const expandedPaths = new Set(projects.filter((p) => p.expanded).map((p) => p.path));
      projects = (response.projects || []).map((project) => ({
        ...project,
        expanded: expandedPaths.has(project.path),
        sessions: (project.sessions || []).map(normalizeSession),
      }));
      total = response.total ?? 0;
    } catch (err) {
      if (generation !== loadGeneration) return;
      error = err?.message || t('sidebar.archiveLoadFailed');
    } finally {
      if (generation === loadGeneration) loading = false;
    }
  }

  function toggle() {
    sidebarActions.archiveExpanded = !sidebarActions.archiveExpanded;
  }

  $effect(() => {
    void index.archiveRevision;
    if (sidebarActions.archiveExpanded) untrack(() => load());
  });

  function projectItems(project) {
    const name = projectName(project.path);
    return [
      {
        key: 'unarchive',
        label: t('sidebar.unarchive'),
        icon: ArchiveRestore,
        onSelect: () => runArchiveAction('unarchive', { project: project.path, name }),
      },
      {
        key: 'delete',
        label: t('sidebar.delete'),
        icon: Trash2,
        danger: true,
        divider: true,
        onSelect: () => runArchiveAction('delete', { project: project.path, archived: true, name }),
      },
    ];
  }

  function sessionItems(session) {
    const name = session.name || session.id;
    return [
      {
        key: 'unarchive',
        label: t('sidebar.unarchive'),
        icon: ArchiveRestore,
        onSelect: () => runArchiveAction('unarchive', { id: session.id, name }),
      },
      {
        key: 'delete',
        label: t('sidebar.delete'),
        icon: Trash2,
        danger: true,
        divider: true,
        onSelect: () => runArchiveAction('delete', { id: session.id, archived: true, name }),
      },
    ];
  }
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG -->

<section class="sidebar-project-group sidebar-archive">
  <div class="sidebar-project-row">
    <button
      type="button"
      class="sidebar-project-heading sidebar-archive-heading"
      aria-expanded={sidebarActions.archiveExpanded}
      aria-controls="sidebar-archive-projects"
      onclick={toggle}
    >
      <span class="sidebar-project-folder"
        >{@html icon(Archive, { size: 15, strokeWidth: 1.7 })}</span
      >
      <span class="sidebar-archive-title">{t('sidebar.archive')}</span>
      {#if sidebarActions.archiveExpanded && !loading && !error}
        <span class="sidebar-project-session-count">{total}</span>
      {/if}
      <span
        class="sidebar-archive-chevron"
        class:sidebar-project-disclosure--expanded={sidebarActions.archiveExpanded}
      >
        {@html icon(ChevronRight, { size: 13, strokeWidth: 1.8 })}
      </span>
    </button>
  </div>

  {#if sidebarActions.archiveExpanded}
    <div id="sidebar-archive-projects" class="sidebar-archive-projects">
      {#if loading}
        <div class="sidebar-project-sessions-state">{t('sidebar.archiveLoading')}</div>
      {:else if error}
        <div class="sidebar-project-sessions-state sidebar-project-sessions-state--error">
          {error}
        </div>
      {:else if projects.length === 0}
        <div class="sidebar-project-sessions-state">{t('sidebar.archiveEmpty')}</div>
      {:else}
        {#each projects as project (project.path)}
          {@const name = projectName(project.path)}
          <div class="sidebar-project-row">
            <button
              type="button"
              class="sidebar-project-heading"
              title={project.path}
              aria-expanded={project.expanded}
              onclick={() => (project.expanded = !project.expanded)}
            >
              <span
                class="sidebar-project-disclosure"
                class:sidebar-project-disclosure--expanded={project.expanded}
              >
                {@html icon(ChevronRight, { size: 12, strokeWidth: 1.8 })}
              </span>
              <span class="sidebar-project-folder">
                {@html icon(project.expanded ? FolderOpen : Folder, {
                  size: 15,
                  strokeWidth: 1.7,
                })}
              </span>
              <span class="sidebar-project-title">{name}</span>
              <span class="sidebar-project-session-count">{project.sessionCount || 0}</span>
            </button>
            <RowMenu label={t('sidebar.moreActions')} items={projectItems(project)} />
          </div>
          {#if project.expanded}
            <div class="sidebar-project-sessions">
              {#each project.sessions as session (session.id)}
                <div class="sidebar-project-session sidebar-archive-session">
                  <span class="sidebar-project-session-title" title={session.id}>
                    {session.name || session.id}
                  </span>
                  <RowMenu label={t('sidebar.moreActions')} items={sessionItems(session)} />
                </div>
              {/each}
            </div>
          {/if}
        {/each}
      {/if}
    </div>
  {/if}
</section>
