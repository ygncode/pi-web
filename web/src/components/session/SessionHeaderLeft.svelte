<script>
  // The part of the header that is the same in every session view, also while one
  // loads: sidebar toggle, Manage Projects and the machine menu.
  import { onMount } from 'svelte';
  import { icon, FolderGit2, PanelLeft } from '../../shared/icons.js';
  import { t } from '../../shared/i18n.js';
  import { sessionModals, toggleProjects } from '../../session/session-modals.svelte.js';
  import { syncTreeToggle, toggleSidebar } from '../../session/ui/sidebar.js';
  import MachineSwitcher from '../machines/MachineSwitcher.svelte';

  // The sidebar outlives this header; reflect its current collapsed state.
  onMount(() => syncTreeToggle());
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG from icons.js -->

<div class="session-header-left">
  <button
    id="tree-toggle"
    class="session-header-actions session-header-tree-toggle"
    title={t('session.toggleTree')}
    aria-label={t('session.toggleTree')}
    aria-pressed="true"
    onclick={() => toggleSidebar()}>{@html icon(PanelLeft, { size: 14 })}</button
  >
  <button
    type="button"
    class="session-header-projects"
    data-manage-projects-btn
    title={t('index.manageProjectsTitle')}
    aria-label={t('index.manageProjectsTitle')}
    aria-expanded={sessionModals.projects}
    onclick={toggleProjects}
    ><span class="session-header-projects-icon" aria-hidden="true"
      >{@html icon(FolderGit2, { size: 14 })}</span
    ><span class="session-header-projects-label">{t('index.manageProjects')}</span></button
  >
  <MachineSwitcher />
</div>
