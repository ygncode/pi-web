<script>
  // "Running on mini-pc" above the message box. The name opens that machine's CPU and
  // memory, which are only asked for while they are shown.
  import { tick } from 'svelte';
  import { SvelteSet } from 'svelte/reactivity';
  import { t } from '../../shared/i18n.js';
  import { refreshMachines } from '../../shared/machines-store.svelte.js';
  import {
    machineEntries,
    machineStatusLabel,
    showsMachineUsage,
    viewedMachineName,
  } from './machine-entries.js';
  import MachineUsage from './MachineUsage.svelte';

  let { machineId } = $props();

  let open = $state(false);
  let buttonEl = $state(null);
  let popoverEl = $state(null);
  const withoutUsage = new SvelteSet();
  let readings = $state.raw(new Map());

  const name = $derived(viewedMachineName(machineId));
  // The name stands in another place in each language.
  const [before, after] = $derived(t('machines.runningOn', { name: '\n' }).split('\n'));
  const title = $derived(t('usage.title', { name }));
  const status = $derived(machineEntries().find(({ id }) => id === machineId)?.status || '');
  // Turned off in the settings, or over the website's live time.
  const neverShowsUsage = $derived(!showsMachineUsage({ status: 'ready' }));

  async function toggle() {
    open = !open;
    if (!open) return;
    withoutUsage.clear();
    readings = new Map();
    refreshMachines();
    await tick();
    popoverEl?.focus();
  }

  $effect(() => {
    if (!open) return;
    const onPointerDown = (event) => {
      if (!popoverEl?.contains(event.target) && !buttonEl?.contains(event.target)) open = false;
    };
    const onKeydown = (event) => {
      if (event.key === 'Tab') open = false;
      if (event.key !== 'Escape') return;
      event.preventDefault();
      open = false;
      buttonEl?.focus();
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('keydown', onKeydown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('keydown', onKeydown);
    };
  });
</script>

<span
  class="pi-chat-machine"
  class:pi-chat-machine--tappable={!neverShowsUsage}
  data-composer-machine
  >{#if neverShowsUsage}{t('machines.runningOn', { name })}{:else}<span
      class="pi-chat-machine-words">{before}</span
    ><button
      type="button"
      class="pi-chat-machine-button"
      bind:this={buttonEl}
      {title}
      aria-label={title}
      aria-haspopup="dialog"
      aria-expanded={open}
      onclick={toggle}><span class="pi-chat-machine-name">{name}</span></button
    ><span class="pi-chat-machine-words">{after}</span>{/if}</span
>

{#if open && !neverShowsUsage}
  <div
    class="row-menu machine-usage-popover"
    role="dialog"
    tabindex="-1"
    aria-label={title}
    aria-describedby="composer-machine-usage"
    data-machine-usage-popover
    bind:this={popoverEl}
  >
    <div class="machine-usage-popover-name">
      <span class="machine-dot" data-status={status}></span>
      <span>{name}</span>
    </div>
    {#if status !== 'ready'}
      <div class="machine-usage-popover-note">{machineStatusLabel(status)}</div>
    {:else if withoutUsage.has(machineId)}
      <div class="machine-usage-popover-note">{t('usage.none')}</div>
    {:else}
      <MachineUsage
        machine={{ id: machineId, name }}
        descriptionId="composer-machine-usage"
        unanswered={withoutUsage}
        {readings}
        readable
      />
    {/if}
  </div>
{/if}
