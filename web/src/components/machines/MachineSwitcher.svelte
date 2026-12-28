<script>
  // Button and menu for choosing a machine. It is in the bottom row of every
  // sidebar tab, next to the settings gear, and in the header, where session.css
  // shows it only while the sidebar is not on screen. Takes no props: it reads
  // machinesStore, which App.svelte loads, and renders nothing until a machine
  // has been added. Opening the menu refreshes the statuses.
  // "All machines" only changes what the lists cover. Choosing a machine opens the
  // session last open there, or its newest one.
  import { tick } from 'svelte';
  import { icon, Check, ChevronDown, Plus } from '../../shared/icons.js';
  import { showAllMachines, showsAllMachines } from '../../index/other-machines.svelte.js';
  import { t } from '../../shared/i18n.js';
  import { pageUrl } from '../../shared/machine.js';
  import { handleNavClick } from '../../shared/navigation.js';
  import { matchesAction } from '../../shared/keybindings.js';
  import { sessionRuntime } from '../../session/session-runtime.js';
  import {
    addMachineSheet,
    machinesStore,
    refreshMachines,
  } from '../../shared/machines-store.svelte.js';
  import {
    hasSeveralMachines,
    machineEntries,
    machineStartUrl,
    loadMachineList,
    prepareMachine,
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
  const showsAll = $derived(showsAllMachines());
  const currentStatus = $derived(entries.find((entry) => entry.current)?.status || '');
  const currentName = $derived(viewedMachineName());

  async function openMenu() {
    refreshMachines();
    // So that the sidebar is not empty when one of them is chosen.
    for (const entry of entries) loadMachineList(entry);
    position = 'top:0;left:0';
    open = true;
    await tick();
    const rect = buttonEl.getBoundingClientRect();
    // The drawer has a transform, so there a fixed menu is placed from its corner.
    const origin = menuEl.getBoundingClientRect();
    const left = Math.max(8, Math.min(rect.left, window.innerWidth - menuEl.offsetWidth - 8));
    const fitsBelow = rect.bottom + 4 + menuEl.offsetHeight <= window.innerHeight - 8;
    const spaceAbove = rect.top - 12;
    const top = fitsBelow
      ? rect.bottom + 4
      : Math.max(8, rect.top - 4 - Math.min(menuEl.offsetHeight, spaceAbove));
    position = `top:${top - origin.top}px;left:${left - origin.left}px`;
    if (!fitsBelow) position += `;max-height:${spaceAbove}px`;
    (
      menuEl.querySelector('[aria-checked="true"]') || menuEl.querySelector('[role^="menuitem"]')
    ).focus();
  }

  function closeAndRefocus() {
    open = false;
    buttonEl?.focus();
  }

  function chooseAll() {
    showAllMachines(true);
    closeAndRefocus();
  }

  function choose(event, entry) {
    // A new tab leaves this one as it is.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    showAllMachines(false);
    if (entry.current) {
      event.preventDefault();
      closeAndRefocus();
      return;
    }
    open = false;
    if (sessionRuntime.layout?.isMobileLayout?.()) sessionRuntime.layout.closeSidebar();
    handleNavClick(event, machineStartUrl(entry.id));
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
      // The button moves between the sidebar and the header.
      if (matchesAction('toggle-sidebar', event)) open = false;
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
  {@const checked = entry.current && !showsAll}
  <a
    class="row-menu-item machine-menu-item"
    href={pageUrl('/', entry.id)}
    role="menuitemradio"
    aria-checked={checked}
    tabindex="-1"
    data-machine-option={entry.id}
    data-machine-status={entry.id ? entry.status : undefined}
    onclick={(event) => choose(event, entry)}
    onpointerenter={() => prepareMachine(entry)}
    onpointerdown={() => prepareMachine(entry)}
  >
    <span class="machine-menu-check"
      >{#if checked}{@html icon(Check, { size: 14 })}{/if}</span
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
    aria-label={showsAll
      ? t('machines.all')
      : `${t('machines.current', { name: currentName })} (${machineStatusLabel(currentStatus)})`}
    aria-haspopup="menu"
    aria-expanded={open}
    onclick={() => (open ? (open = false) : openMenu())}
  >
    {#if !showsAll}<span class="machine-dot" data-status={currentStatus}></span>{/if}
    <span class="session-header-machine-name">{showsAll ? t('machines.all') : currentName}</span>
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
      <button
        type="button"
        class="row-menu-item machine-menu-item"
        role="menuitemradio"
        aria-checked={showsAll}
        tabindex="-1"
        data-machine-all
        onclick={chooseAll}
      >
        <span class="machine-menu-check"
          >{#if showsAll}{@html icon(Check, { size: 14 })}{/if}</span
        >
        <span class="machine-menu-name">{t('machines.all')}</span>
      </button>
      <div class="row-menu-divider" role="separator"></div>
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
