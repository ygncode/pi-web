<script>
  import { icon, Archive, ChevronRight } from '../../shared/icons.js';
  import { t } from '../../shared/i18n.js';
  import { sessionIndex } from '../../index/session-index.svelte.js';
  import {
    fetchArchive as defaultFetchArchive,
    sidebarActions,
  } from '../../session/sidebar-actions.svelte.js';
  import { listedMachines } from '../machines/machine-entries.js';
  import SidebarArchiveList from './SidebarArchiveList.svelte';
  import SidebarMachineGroup from './SidebarMachineGroup.svelte';

  // Always-visible "Archive" row at the end of the Projects tab, independent
  // of the project filter. Expands inline to archived projects and their
  // sessions, each with Unarchive / Delete.
  let { fetchArchive = defaultFetchArchive, index = sessionIndex } = $props();

  const totals = $state({});
  const machines = $derived(listedMachines(index));
  // Only shown once it covers every machine that can answer. One that cannot says
  // so in its own heading.
  const counted = $derived(
    machines.filter((machine) => machine.current || machine.status === 'ready'),
  );
  const total = $derived(
    counted.every((machine) => totals[machine.id] != null)
      ? counted.reduce((sum, machine) => sum + totals[machine.id], 0)
      : null,
  );

  function toggle() {
    sidebarActions.archiveExpanded = !sidebarActions.archiveExpanded;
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
      {#if sidebarActions.archiveExpanded && total !== null}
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

  <div
    id="sidebar-archive-projects"
    class="sidebar-archive-projects"
    hidden={!sidebarActions.archiveExpanded}
  >
    {#each machines as machine (machine.id)}
      <SidebarMachineGroup {machine} list="archive">
        {#snippet children(expanded)}
          <SidebarArchiveList
            machineId={machine.id}
            index={machine.index}
            {fetchArchive}
            active={sidebarActions.archiveExpanded && expanded}
            bind:total={totals[machine.id]}
          />
        {/snippet}
      </SidebarMachineGroup>
    {/each}
  </div>
</section>
