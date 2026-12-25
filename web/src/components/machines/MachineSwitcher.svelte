<script>
  // Header button and menu for choosing a machine. Takes no props: it reads
  // machinesStore, which App.svelte loads, and renders nothing until a machine
  // has been added. Opening the menu refreshes the statuses.
  // Machines are plain links marked rel="external", so the SPA router leaves them
  // alone: switching machine is a full page load.
  import { tick } from 'svelte';
  import { icon, Check, ChevronDown, Plus } from '../../shared/icons.js';
  import { t } from '../../shared/i18n.js';
  import { pageUrl } from '../../shared/machine.js';
  import {
    addMachineSheet,
    machinesStore,
    refreshMachines,
  } from '../../shared/machines-store.svelte.js';
  import {
    hasSeveralMachines,
    machineEntries,
    machineStatusLabel,
    viewedMachineName,
  } from './machine-entries.js';

  let open = $state(false);
  let position = $state('');
  let buttonEl = $state(null);
  let menuEl = $state(null);

  const entries = $derived(machineEntries());
  const hub = $derived(entries[0]);
  const remotes = $derived(entries.slice(1));
  const currentStatus = $derived(entries.find((entry) => entry.current)?.status || '');
  const currentName = $derived(viewedMachineName());

  async function openMenu() {
    refreshMachines();
    open = true;
    await tick();
    const rect = buttonEl.getBoundingClientRect();
    const left = Math.max(8, Math.min(rect.left, window.innerWidth - menuEl.offsetWidth - 8));
    position = `top:${rect.bottom + 4}px;left:${left}px`;
    (menuEl.querySelector('[aria-checked="true"]') || menuEl.querySelector('a')).focus();
  }

  function closeAndRefocus() {
    open = false;
    buttonEl?.focus();
  }

  function choose(event, entry) {
    if (entry.current) {
      event.preventDefault();
      closeAndRefocus();
    } else open = false;
  }

  function addMachine() {
    closeAndRefocus();
    addMachineSheet.open = true;
  }

  function onMenuKeydown(event) {
    const links = [...menuEl.querySelectorAll('[role^="menuitem"]')];
    const focused = links.indexOf(document.activeElement);
    const target = {
      ArrowDown: links[(focused + 1) % links.length],
      ArrowUp: links.at(focused <= 0 ? -1 : focused - 1),
      Home: links[0],
      End: links.at(-1),
    }[event.key];
    if (target) {
      event.preventDefault();
      target.focus();
    } else if (event.key === ' ') {
      event.preventDefault();
      links[focused]?.click();
    } else if (event.key === 'Tab') open = false;
  }

  $effect(() => {
    if (!open) return;
    const onPointerDown = (event) => {
      if (!menuEl?.contains(event.target) && !buttonEl?.contains(event.target)) open = false;
    };
    const onKeydown = (event) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      closeAndRefocus();
    };
    const close = () => (open = false);
    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('keydown', onKeydown);
    window.addEventListener('resize', close);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('keydown', onKeydown);
      window.removeEventListener('resize', close);
    };
  });
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG -->

{#snippet machineLink(entry)}
  <a
    class="row-menu-item machine-menu-item"
    href={pageUrl('/', entry.id)}
    rel="external"
    role="menuitemradio"
    aria-checked={entry.current}
    tabindex="-1"
    data-machine-option={entry.id}
    data-machine-status={entry.id ? entry.status : undefined}
    onclick={(event) => choose(event, entry)}
  >
    <span class="machine-menu-check"
      >{#if entry.current}{@html icon(Check, { size: 14 })}{/if}</span
    >
    <span class="machine-dot" data-status={entry.status}></span>
    <span class="machine-menu-name">{entry.name}</span>
    <span class="machine-menu-status">{machineStatusLabel(entry.status)}</span>
  </a>
{/snippet}

{#if hasSeveralMachines()}
  <button
    type="button"
    class="session-header-machine"
    data-machine-switcher
    bind:this={buttonEl}
    title={t('machines.switch')}
    aria-label={`${t('machines.current', { name: currentName })} (${machineStatusLabel(currentStatus)})`}
    aria-haspopup="menu"
    aria-expanded={open}
    onclick={() => (open ? (open = false) : openMenu())}
  >
    <span class="machine-dot" data-status={currentStatus}></span>
    <span class="session-header-machine-name">{currentName}</span>
    <span class="session-header-machine-chevron">{@html icon(ChevronDown, { size: 12 })}</span>
  </button>

  {#if open}
    <div
      class="row-menu machine-menu"
      role="menu"
      tabindex="-1"
      aria-label={t('machines.switch')}
      bind:this={menuEl}
      style={position}
      onkeydown={onMenuKeydown}
    >
      <div role="group" aria-label={t('machines.thisMachine')}>
        <div class="machine-menu-heading" aria-hidden="true">{t('machines.thisMachine')}</div>
        {@render machineLink(hub)}
      </div>
      <div class="row-menu-divider" role="separator"></div>
      {#if remotes.length > 0}
        <div role="group" aria-label={t('machines.connected')}>
          <div class="machine-menu-heading" aria-hidden="true">{t('machines.connected')}</div>
          {#each remotes as entry (entry.id)}
            {@render machineLink(entry)}
          {/each}
        </div>
        <div class="row-menu-divider" role="separator"></div>
      {/if}
      {#if machinesStore.error}
        <div class="machine-menu-error" role="alert">
          {t('machines.loadFailed', { error: machinesStore.error })}
        </div>
      {/if}
      <button
        type="button"
        class="row-menu-item machine-menu-item"
        role="menuitem"
        tabindex="-1"
        data-machine-add
        onclick={addMachine}
      >
        <span class="machine-menu-check">{@html icon(Plus, { size: 14 })}</span>
        <span>{t('machines.add')}…</span>
      </button>
    </div>
  {/if}
{/if}
