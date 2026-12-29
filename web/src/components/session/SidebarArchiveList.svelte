<script>
  import { untrack } from 'svelte';
  import {
    icon,
    ArchiveRestore,
    ChevronRight,
    Folder,
    FolderOpen,
    Trash2,
  } from '../../shared/icons.js';
  import { t } from '../../shared/i18n.js';
  import { normalizeSession } from '../../index/sessions.js';
  import { runArchiveAction } from '../../session/sidebar-actions.svelte.js';
  import RowMenu from './RowMenu.svelte';

  // One machine's archived projects, loaded while `active`. `total` counts its
  // archived sessions, and is unset until they are known.
  // eslint-disable-next-line no-useless-assignment -- read by the parent through bind:total
  let { machineId, index, fetchArchive, active, total = $bindable() } = $props();

  let loading = $state(false);
  let error = $state('');
  let projects = $state([]);
  let loadGeneration = 0;

  function projectName(path) {
    return path.split(/[\\/]/).filter(Boolean).at(-1) || path || t('sidebar.noProject');
  }

  async function load() {
    const generation = ++loadGeneration;
    loading = projects.length === 0;
    error = '';
    try {
      const response = await fetchArchive(machineId);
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
      total = undefined;
      error = err?.message || t('sidebar.archiveLoadFailed');
    } finally {
      if (generation === loadGeneration) loading = false;
    }
  }

  $effect(() => {
    void index.archiveRevision;
    if (active) untrack(() => load());
  });

  function projectItems(project) {
    const name = projectName(project.path);
    return [
      {
        key: 'unarchive',
        label: t('sidebar.unarchive'),
        icon: ArchiveRestore,
        onSelect: () => runArchiveAction('unarchive', { machineId, project: project.path, name }),
      },
      {
        key: 'delete',
        label: t('sidebar.delete'),
        icon: Trash2,
        danger: true,
        divider: true,
        onSelect: () =>
          runArchiveAction('delete', {
            machineId,
            project: project.path,
            sessionIds: project.sessions.map(({ id }) => id),
            archived: true,
            name,
          }),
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
        onSelect: () => runArchiveAction('unarchive', { machineId, id: session.id, name }),
      },
      {
        key: 'delete',
        label: t('sidebar.delete'),
        icon: Trash2,
        danger: true,
        divider: true,
        onSelect: () =>
          runArchiveAction('delete', { machineId, id: session.id, archived: true, name }),
      },
    ];
  }
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG -->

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
