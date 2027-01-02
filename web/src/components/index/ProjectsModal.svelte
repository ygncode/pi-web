<script>
  // The Manage Projects sheet. It shows one machine at a time: the page's own,
  // or the one picked in the chooser while the "All machines" view is on.
  import { untrack } from 'svelte';
  import { t } from '../../shared/i18n.js';
  import { hideToast } from '../../shared/toast.js';
  import { pageMachineId } from '../../shared/view-machine.svelte.js';
  import { refreshMachines } from '../../shared/machines-store.svelte.js';
  import { machineSessions } from '../../index/machine-sessions.svelte.js';
  import { showsAllMachines } from '../../index/other-machines.svelte.js';
  import {
    defaultFetchProjects,
    defaultUpdateProject,
    sessionsCountLabel,
  } from '../../index/sessions.js';
  import {
    hasSeveralMachines,
    machineEntries,
    machineStatusLabel,
    viewedMachineName,
  } from '../machines/machine-entries.js';

  let { open = false, startMachineId = null, onClose = () => {} } = $props();

  // Null while nothing is picked: the page's own machine, whichever that is.
  let chosenId = $state(null);
  const choices = $derived(showsAllMachines() ? machineEntries() : []);
  const chosen = $derived(choices.find(({ id }) => id === (chosenId ?? pageMachineId())));
  // Falls back to the page's own machine when the chosen one is removed.
  const machineId = $derived(chosen ? chosen.id : pageMachineId());

  let projects = $state([]);
  let filterEnabled = $state(false);
  let loaded = $state(false);
  let busy = $state(false);
  let error = $state('');
  let query = $state('');
  let addPath = $state('');
  let latestLoad = 0;
  let visit = 0;

  const title = $derived(
    hasSeveralMachines()
      ? t('machines.projectsOn', { name: chosen?.name || viewedMachineName() })
      : t('index.manageProjectsTitle'),
  );
  // Another machine's list may never arrive; its switches mean nothing until then.
  const locked = $derived(busy || (choices.length > 0 && !loaded));

  const visibleProjects = $derived(
    projects.filter(
      (project) =>
        !query.trim() ||
        String(project.path || '')
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
    ),
  );
  const allEnabled = $derived(projects.length > 0 && projects.every((p) => p.enabled));

  async function registerProject() {
    const path = addPath.trim();
    if (!path) return;
    await update(path, 'register');
    if (addPath.trim() === path) addPath = '';
  }

  async function load(id) {
    const thisLoad = ++latestLoad;
    error = '';
    busy = true;
    try {
      const response = await defaultFetchProjects(id);
      if (thisLoad !== latestLoad) return;
      projects = Array.isArray(response.projects) ? response.projects : [];
      filterEnabled = !!response.filterEnabled;
      loaded = true;
    } catch (err) {
      if (thisLoad === latestLoad) error = err.message || t('index.failedLoadProjects');
    } finally {
      if (thisLoad === latestLoad) busy = false;
    }
  }

  async function update(path, action) {
    const id = machineId;
    const thisVisit = visit;
    busy = true;
    error = '';
    try {
      await defaultUpdateProject(path, action, id);
      machineSessions(id).index.refresh();
      if (id === machineId) await load(id);
    } catch (err) {
      if (thisVisit !== visit) return;
      error = err.message || t('index.failedUpdateProject');
      busy = false;
    }
  }

  // Nothing of the previous machine stays on screen, and its pending replies
  // are ignored.
  function clearMachine() {
    latestLoad += 1;
    visit += 1;
    projects = [];
    filterEnabled = false;
    loaded = false;
    busy = false;
    error = '';
    query = '';
    addPath = '';
  }

  $effect(() => {
    void machineId;
    return () => untrack(clearMachine);
  });

  $effect(() => {
    if (!open) return;
    chosenId = startMachineId;
    // Its Undo would change this list unseen, and it covers the rows.
    hideToast('sidebar-action-toast');
    if (untrack(showsAllMachines)) refreshMachines();
    return () => (chosenId = null);
  });

  $effect(() => {
    if (!open) return;
    const id = machineId;
    untrack(() => load(id));
  });

  // A machine that comes back while its sheet is open loads by itself.
  $effect(() => {
    if (chosen?.status !== 'ready') return;
    untrack(() => {
      if (open && !loaded && !busy) load(machineId);
    });
  });
</script>

<div
  class="modal-overlay"
  id="projectsModalOverlay"
  class:visible={open}
  class:open
  role="presentation"
  onclick={(e) => {
    if (e.currentTarget === e.target) onClose();
  }}
>
  <div class="modal">
    <div class="modal-sheet-header">
      <button
        class="modal-sheet-back"
        id="projectsModalBackBtn"
        type="button"
        aria-label={t('index.closeManageProjects')}
        onclick={onClose}
      >
        <span aria-hidden="true">←</span>
        <span>{title}</span>
      </button>
    </div>
    <h2>{title}</h2>
    {#if choices.length > 0}
      <div class="projects-machine">
        <label for="projectsMachine">{t('machines.choose')}</label>
        <select id="projectsMachine" bind:value={() => machineId, (id) => (chosenId = id)}>
          {#each choices as { id, name, status } (id)}
            <option value={id}
              >{status === 'ready' ? name : `${name} (${machineStatusLabel(status)})`}</option
            >
          {/each}
        </select>
      </div>
      {#if chosen && chosen.status !== 'ready'}
        <div class="projects-machine-status" data-projects-machine-status role="status">
          <span class="machine-dot" data-status={chosen.status}></span>
          {machineStatusLabel(chosen.status)}
        </div>
      {/if}
    {/if}
    <label class="projects-filter-switch">
      <span class="projects-filter-text">
        <span class="projects-filter-title">{t('index.filterProjects')}</span>
        <span class="projects-filter-desc" id="projectsFilterDesc"
          >{filterEnabled ? t('index.filterOnDesc') : t('index.filterOffDesc')}</span
        >
      </span>
      <span class="switch"
        >{#key machineId}<input
            type="checkbox"
            id="projectsFilterToggle"
            checked={filterEnabled}
            disabled={locked}
            onchange={(e) =>
              update('', e.currentTarget.checked ? 'enable-filter' : 'disable-filter')}
          />{/key}<span class="switch-slider"></span></span
      >
    </label>
    <div class="projects-config" id="projectsConfig" class:filter-off={!filterEnabled}>
      <div class="projects-toolbar">
        <input
          type="search"
          id="projectsSearch"
          class="projects-search"
          placeholder={t('index.searchProjects')}
          autocomplete="off"
          bind:value={query}
        />
        <button
          class="projects-bulk-btn"
          id="projectsToggleAllBtn"
          type="button"
          disabled={busy || projects.length === 0}
          data-target={allEnabled ? 'disable' : 'enable'}
          onclick={() => update('', allEnabled ? 'disable-all' : 'enable-all')}
          >{allEnabled ? t('index.deselectAll') : t('index.selectAll')}</button
        >
      </div>
      <div class="projects-list" id="projectsList" data-projects-list>
        {#if choices.length > 0 && !loaded}
          {#if busy}<div class="projects-empty">{t('session.loadingProjects')}</div>{/if}
        {:else if projects.length === 0}
          <div class="projects-empty">{t('index.noProjectsFound')}</div>
        {:else if visibleProjects.length === 0}
          <div class="projects-empty" data-projects-no-results>{t('index.noProjectsMatch')}</div>
        {:else}
          {#each visibleProjects as project (project.path)}
            <div class="project-row" data-path={project.path}>
              <input
                type="checkbox"
                checked={!!project.enabled}
                disabled={busy}
                onchange={(e) =>
                  update(project.path, e.currentTarget.checked ? 'enable' : 'disable')}
              />
              <button
                type="button"
                class="project-row-name"
                disabled={busy}
                onclick={() => update(project.path, project.enabled ? 'disable' : 'enable')}
                ><bdi>{project.path}</bdi></button
              >
              <span class="project-row-count">{sessionsCountLabel(project.sessionCount || 0)}</span>
              {#if project.source === 'registered'}
                <button
                  type="button"
                  class="project-row-remove"
                  disabled={busy}
                  onclick={() => update(project.path, 'remove')}>{t('index.removeProject')}</button
                >
              {/if}
            </div>
          {/each}
        {/if}
      </div>
    </div>
    <div class="projects-footer">
      <label class="projects-footer-label" for="projectsAddPath">{t('index.registerFolder')}</label>
      <input
        type="text"
        id="projectsAddPath"
        placeholder={t('index.sessionPathPlaceholder')}
        bind:value={addPath}
        onkeydown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            registerProject();
          }
        }}
      />
      <div class="modal-error" id="projectsModalError">{error}</div>
      <div class="modal-actions">
        <button class="btn-secondary" id="projectsDoneBtn" type="button" onclick={onClose}
          >{t('common.done')}</button
        >
        <button
          class="btn-primary"
          id="projectsAddBtn"
          type="button"
          disabled={busy || !addPath.trim()}
          onclick={registerProject}>{t('common.add')}</button
        >
      </div>
    </div>
  </div>
</div>
