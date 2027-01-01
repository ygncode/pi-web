<script>
  // "Add machine" on the piremotecontrol website: a command to run on the new computer,
  // which trades its one-time code for a key, and then the name of that computer.
  import { onDestroy, onMount } from 'svelte';
  import { postJSON } from '../../shared/api.js';
  import { t } from '../../shared/i18n.js';
  import { Check, ChevronRight, Copy, icon } from '../../shared/icons.js';
  import {
    addMachineSheet,
    machinesStore,
    refreshMachines,
  } from '../../shared/machines-store.svelte.js';
  import { markTerminalsTold, PI_WEB } from './terminal-told.svelte.js';

  let { onDone } = $props();

  const POLL_MS = 3000;
  const SYSTEMS = { unix: 'macOS / Linux', windows: 'Windows' };

  let busy = $state(false);
  let error = $state('');
  let copied = $state(false);
  let expired = $state(false);
  let readDetails = false;
  let added = $state.raw(null);
  let name = $state('');
  let poll = null;
  let closed = false;

  // Kept while the sheet is closed: the website gives out only a few codes at a time.
  const offer = $derived(addMachineSheet.offer);
  // A guess: the computer to add need not be the one with this page.
  let system = $state(/^win/i.test(navigator.platform) ? 'windows' : 'unix');
  // An older website has one command, for macOS and Linux.
  const shownSystem = $derived(offer?.commands?.[system] ? system : 'unix');
  const command = $derived(offer?.commands?.[shownSystem] ?? offer?.command);

  const newMachine = ({ before }) => machinesStore.machines.find(({ id }) => !before.has(id));

  async function askForCode() {
    addMachineSheet.offer = null;
    const before = new Set(machinesStore.machines.map(({ id }) => id));
    const { command, commands, expiresAt } = await postJSON('/api/machines/code', {});
    addMachineSheet.offer = { command, commands, expiresAt, before };
  }

  async function start() {
    error = '';
    expired = false;
    copied = false;
    busy = true;
    try {
      await refreshMachines();
      if (closed) return;
      // Without the list, a machine that was there would be taken for the new one.
      if (machinesStore.error) throw new Error(machinesStore.error);
      if (!offer || offer.expiresAt <= Date.now() || newMachine(offer)) {
        // One that is on its way is waited for, also when the sheet was closed meanwhile.
        addMachineSheet.asking ??= askForCode().finally(() => (addMachineSheet.asking = null));
        await addMachineSheet.asking;
      }
      if (!closed) poll = setInterval(look, POLL_MS);
    } catch (err) {
      error = err.message;
    } finally {
      busy = false;
    }
  }

  // Not while nobody looks at the page.
  async function look() {
    const current = offer;
    if (!current || document.visibilityState === 'hidden') return;
    if (Date.now() > current.expiresAt) {
      clearInterval(poll);
      addMachineSheet.offer = null;
      expired = true;
      return;
    }
    await refreshMachines();
    // The list can take so long that the code ran out, or another look was first.
    if (closed || offer !== current) return;
    const machine = newMachine(current);
    // Listed before it is connected: nothing would tell this page when it is.
    if (!machine || machine.status === 'offline') return;
    clearInterval(poll);
    addMachineSheet.offer = null;
    // Otherwise TerminalNotice.svelte says it once, when the sheet is closed.
    if (readDetails) markTerminalsTold([machine]);
    name = machine.name;
    added = machine;
  }

  onMount(start);
  onDestroy(() => {
    closed = true;
    clearInterval(poll);
  });

  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
      copied = true;
    } catch {
      copied = false;
    }
  }

  async function finish(event) {
    event.preventDefault();
    const wanted = name.trim();
    if (wanted && wanted !== added.name) {
      busy = true;
      error = '';
      try {
        await postJSON('/api/machines/rename', { id: added.id, name: wanted });
      } catch (err) {
        error = err.message;
        return;
      } finally {
        busy = false;
      }
      refreshMachines();
    }
    onDone();
  }
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG from icons.js -->
{#if added}
  <form class="add-machine" data-machine-added onsubmit={finish}>
    <p class="add-machine-lead add-machine-connected" role="status">
      {@html icon(Check, { size: 16 })}<span>{t('service.added', { name: added.name })}</span>
    </p>
    <label class="settings-mcp-field">
      <span>{t('machines.name')}</span>
      <input bind:value={name} maxlength="40" autocomplete="off" data-machine-name-input />
    </label>
    {#if error}
      <p class="settings-mcp-status is-error" data-machine-error role="alert">{error}</p>
    {/if}
    <div class="add-machine-actions">
      <button type="submit" class="btn-primary" disabled={busy} data-machine-done
        >{t('common.done')}</button
      >
    </div>
  </form>
{:else}
  <div class="add-machine" data-machine-adding>
    {#if offer && !busy && !error}
      <div>
        <p class="add-machine-lead">{t('service.runThis')}</p>
        <p class="hint">
          {t(shownSystem === 'windows' ? 'service.runThisHintWindows' : 'service.runThisHint')}
        </p>
      </div>
      {#if offer.commands?.windows}
        <div class="add-machine-systems" role="group" aria-label={t('service.system')}>
          {#each Object.entries(SYSTEMS) as [id, label] (id)}
            <button
              type="button"
              aria-pressed={shownSystem === id}
              data-machine-system={id}
              onclick={() => {
                system = id;
                copied = false;
              }}>{label}</button
            >
          {/each}
        </div>
      {/if}
      <code class="service-command" data-machine-command>{command}</code>
      {#if shownSystem === 'windows'}
        <p class="hint" data-machine-untried>{t('service.windowsTried')}</p>
      {/if}
      <div class="add-machine-actions">
        <span class="hint add-machine-waiting" role="status">{t('service.waiting')}</span>
        <button type="button" class="btn-primary" onclick={copy} data-machine-copy
          >{@html icon(copied ? Check : Copy, { size: 14 })}<span
            >{t(copied ? 'service.copied' : 'service.copy')}</span
          ></button
        >
      </div>
    {:else if expired || error}
      <div class="add-machine-actions">
        {#if error}
          <span class="settings-mcp-status is-error" data-machine-error role="alert">{error}</span>
        {:else}
          <span role="status" data-machine-code-expired>{t('service.codeExpired')}</span>
        {/if}
        <button type="button" class="btn-primary" onclick={start} data-machine-new-code
          >{t(error ? 'machines.retry' : 'service.newCode')}</button
        >
      </div>
    {:else}
      <p class="hint" role="status">{t('service.preparing')}</p>
    {/if}
    <div class="add-machine-about">
      <p>{t('service.addNote')}</p>
      <details ontoggle={(event) => (readDetails ||= event.currentTarget.open)}>
        <summary>{@html icon(ChevronRight, { size: 14 })}{t('service.whatItCan')}</summary>
        <ul>
          <li data-machine-terminal-notice>
            {t('service.terminalNotice')}
            <code>{PI_WEB} <span>remote terminal off</span></code>
          </li>
          <li data-machine-updates-notice>{t('service.updatesAdding')}</li>
          {#if machinesStore.displayNotice !== null}
            <li data-machine-display-notice>{t('service.displayAdd')}</li>
          {/if}
          <li>{t('service.passesThrough')}</li>
        </ul>
      </details>
      <a
        href={shownSystem === 'windows' ? '/install.ps1' : '/install'}
        target="_blank"
        rel="noopener">{t('service.readScript')}</a
      >
    </div>
  </div>
{/if}
