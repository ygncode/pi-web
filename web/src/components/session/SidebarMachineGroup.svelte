<script>
  import { untrack } from 'svelte';
  import { icon, ChevronRight } from '../../shared/icons.js';
  import { t } from '../../shared/i18n.js';
  import { showsAllMachines } from '../../index/other-machines.svelte.js';
  import MachineLabel from '../machines/MachineLabel.svelte';

  // One machine's part of a sidebar list. It has a collapsible heading only while
  // every machine is listed. The content stays mounted when collapsed, so it keeps
  // its open folders; `children` receives whether it is visible.
  let { machine, list, running = false, spinnerChar = '', spinnerStyle = '', children } = $props();

  const storageKey = untrack(() => `pi-web:v1:machines:${list}-collapsed:${machine.id}`);

  function storedCollapsed() {
    try {
      return globalThis.localStorage?.getItem(storageKey) === 'true';
    } catch {
      return false;
    }
  }

  let collapsed = $state(storedCollapsed());
  const labelled = $derived(showsAllMachines());
  const expanded = $derived(!labelled || !collapsed);
  const contentId = $derived(`sidebar-${list}-machine-${machine.id}`);

  function toggle() {
    collapsed = !collapsed;
    try {
      if (collapsed) globalThis.localStorage?.setItem(storageKey, 'true');
      else globalThis.localStorage?.removeItem(storageKey);
    } catch {
      // The choice then lasts for this page only.
    }
  }
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG -->

<section
  class="sidebar-machine-group"
  class:sidebar-machine-group--labelled={labelled}
  data-machine-group={machine.id}
>
  {#if labelled}
    <button
      type="button"
      class="sidebar-machine-heading"
      aria-expanded={expanded}
      aria-controls={contentId}
      onclick={toggle}
    >
      <span
        class="sidebar-project-disclosure"
        class:sidebar-project-disclosure--expanded={expanded}
      >
        {@html icon(ChevronRight, { size: 12, strokeWidth: 1.8 })}
      </span>
      <MachineLabel name={machine.name} status={machine.status} />
      {#if running && !expanded}
        <span
          class="sidebar-project-running-spinner"
          data-machine-running-spinner
          aria-label={t('index.active')}
          style={spinnerStyle}>{spinnerChar}</span
        >
      {/if}
    </button>
  {/if}
  <div id={contentId} hidden={!expanded}>
    {@render children(expanded)}
  </div>
</section>
