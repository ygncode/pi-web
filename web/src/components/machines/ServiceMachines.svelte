<script>
  // Settings → Machines on the piremotecontrol website (service mode). There is
  // no machine of the website's own and no Tailscale; AddServiceMachine.svelte adds one.
  import { UPDATE_BY_HAND_URL } from '../../shared/links.js';
  import { onDestroy, onMount, untrack } from 'svelte';
  import { confirmDialog } from '../../shared/confirm-dialog.svelte.js';
  import { t } from '../../shared/i18n.js';
  import { ChevronDown, icon, Pencil, Plus, Trash2 } from '../../shared/icons.js';
  import { pageUrl } from '../../shared/machine.js';
  import { navigate } from '../../shared/navigation.js';
  import { pageMachineId } from '../../shared/view-machine.svelte.js';
  import {
    addMachineSheet,
    machinesStore,
    refreshMachines,
  } from '../../shared/machines-store.svelte.js';
  import { cleanVersion } from '../../shared/version.js';
  import { PI_WEB } from './terminal-told.svelte.js';
  import { machineStatusLabel } from './machine-entries.js';
  import { knowsAutoUpdate } from './auto-update.js';
  import AutoUpdateFailure from './AutoUpdateFailure.svelte';
  import AutoUpdateSetting from './AutoUpdateSetting.svelte';
  import {
    knowsUpdates,
    markUpdatesTold,
    refusedText,
    ServiceUpdates,
    updatesTold,
    whatRuns,
  } from './service-updates.svelte.js';

  let { onSaved, openPage = navigate, fetchImpl = (...args) => fetch(...args) } = $props();

  let busy = $state(false);
  let error = $state('');
  let renaming = $state('');
  let newName = $state('');
  // The machine whose options are shown.
  let opened = $state('');

  async function post(path, body) {
    const res = await fetchImpl(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body ?? {}),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
  }

  const updates = new ServiceUpdates({
    fetchImpl: (...args) => fetchImpl(...args),
    onFinished: () => refreshMachines(), // the row has the new version then
  });
  let told = $state(updatesTold());
  const hasOptions = (machine) =>
    typeof machine.displayAllowed === 'boolean' ||
    typeof machine.controlAllowed === 'boolean' ||
    (machine.status !== 'offline' &&
      (typeof machine.terminal === 'boolean' || knowsAutoUpdate(machine)));
  const known = $derived(machinesStore.machines.filter(knowsUpdates));
  const updatable = $derived(known.filter(({ id }) => updates.canUpdate(id)));

  onMount(() => refreshMachines());
  onDestroy(() => updates.stop());

  // Asks each machine once, also one that is connected later.
  $effect(() => {
    if (known.length) untrack(() => updates.load(known));
  });

  function confirmTold() {
    markUpdatesTold();
    told = true;
  }

  const CHOICES = [
    { value: 'idle', label: t('service.updateWhenFinished') },
    { value: 'now', label: t('service.updateStopNow') },
  ];

  // Resolves with 'now', 'idle' or false. `targets` are { name, status }.
  function askForUpdate({ title, targets, first = '', confirmLabel }) {
    const running = targets.flatMap(({ name, status }) => {
      const lines = whatRuns(status);
      return lines.length && targets.length > 1 ? [`${name}:`, ...lines] : lines;
    });
    return confirmDialog({
      title,
      message: [
        first,
        `${t('machines.confirmRestart')} ${t('machines.confirmBackground')}`,
        running.length ? [t('service.updateRunning'), ...running].join('\n') : '',
      ]
        .filter(Boolean)
        .join('\n\n'),
      confirmLabel,
      choices: running.length ? CHOICES : null,
    }).then((answer) => (answer === true ? 'now' : answer));
  }

  async function update(machine) {
    // Again: what runs may have changed since the page was opened.
    const status = await updates.refreshNow(machine.id);
    if (!updates.canUpdate(machine.id)) return;
    const when = await askForUpdate({
      title: t('machines.confirmUpdate', { name: machine.name }),
      targets: [{ name: machine.name, status }],
      confirmLabel: t('machines.update'),
    });
    if (when) await updates.update(machine.id, when, status);
  }

  async function updateAll() {
    await Promise.all(updatable.map(({ id }) => updates.refreshNow(id)));
    const isIdle = ({ status }) => whatRuns(status).length === 0;
    const targets = updatable.map(({ id, name }) => ({ id, name, status: updates.statuses[id] }));
    if (!targets.length) return;
    // One where nothing runs goes first: it shows soonest whether the release works.
    targets.sort((a, b) => isIdle(b) - isIdle(a));
    const when = await askForUpdate({
      title: t('machines.confirmUpdateAll'),
      first: t('service.updateAllOrder', { names: targets.map(({ name }) => name).join(', ') }),
      targets,
      confirmLabel: t('machines.updateAll'),
    });
    if (when) await updates.updateAll(targets, when);
  }

  async function saveName(machine) {
    busy = true;
    error = '';
    try {
      await post('/api/machines/rename', { id: machine.id, name: newName });
      renaming = '';
      await refreshMachines();
      onSaved?.();
    } catch (err) {
      error = err.message;
    } finally {
      busy = false;
    }
  }

  async function save(path, body) {
    busy = true;
    error = '';
    try {
      await post(path, body);
    } catch (err) {
      error = err.message;
    } finally {
      await refreshMachines();
      busy = false;
    }
  }

  async function remove(machine) {
    const confirmed = await confirmDialog({
      title: t('service.confirmRemove', { name: machine.name }),
      message: t('service.confirmRemoveMessage', { name: machine.name }),
      commands: [
        {
          hint: t('service.uninstallHint', { name: machine.name }),
          command: `curl -fsSL ${location.origin}/install | sh -s -- --uninstall`,
        },
        {
          hint: t('service.uninstallHintWindows'),
          command: `irm ${location.origin}/uninstall.ps1 | iex`,
        },
      ],
      confirmLabel: t('machines.remove', { name: machine.name }),
      danger: true,
    });
    if (!confirmed) return;
    busy = true;
    error = '';
    try {
      await post('/api/machines/remove', { id: machine.id });
    } catch (err) {
      error = err.message;
      return;
    } finally {
      busy = false;
    }
    onSaved?.();
    await refreshMachines();
    if (machine.id === pageMachineId()) openPage(pageUrl('/settings?section=machines', ''));
  }
</script>

{#snippet byHandGuide()}
  <a href={UPDATE_BY_HAND_URL} target="_blank" rel="noreferrer">{t('service.updateByHandGuide')}</a>
{/snippet}

{#snippet updateState(machine)}
  {@const status = updates.statuses[machine.id]}
  {@const progress = updates.progress(machine.id)}
  {#if progress}
    <div class="service-machine-update">
      <span
        class="machine-update-result"
        class:is-error={progress.error}
        role="status"
        data-machine-update-result>{progress.text}</span
      >
      {#if told && progress.waits}
        <button
          type="button"
          class="settings-link"
          data-machine-cancel-wait
          onclick={() => updates.cancelWait(machine.id)}>{t('service.updateCancelWait')}</button
        >
      {:else}
        {@render updateButton(machine)}
      {/if}
    </div>
  {:else if status?.hasUpdate}
    <div class="service-machine-update">
      <span class="machine-update-available" data-machine-update-available
        >{t('machines.updateAvailable', { version: cleanVersion(status.latest) })}</span
      >
      {@render updateButton(machine)}
    </div>
    {#if status.refused}
      <p data-machine-update-refused>
        {refusedText(status.refused, status.latest)}
        {#if status.refused === 'installed_elsewhere'}{@render byHandGuide()}{/if}
      </p>
    {/if}
  {:else if machine.status !== 'offline' && machine.update === 0}
    <p data-machine-update-by-hand>{t('service.updateByHand')} {@render byHandGuide()}</p>
  {/if}
{/snippet}

{#snippet updateButton(machine)}
  {#if told && updates.canUpdate(machine.id)}
    <button
      type="button"
      class="settings-link"
      data-machine-update
      aria-label={t('machines.updateMachine', { name: machine.name })}
      disabled={busy || updates.busy}
      onclick={() => update(machine)}>{t('machines.update')}</button
    >
  {/if}
{/snippet}

{#snippet options(machine)}
  <div class="service-machine-options" id={`machine-options-${machine.id}`}>
    {#if typeof machine.displayAllowed === 'boolean'}
      <div class="service-machine-option">
        <div>
          <span class="name">{t('service.displayAllowedShort')}</span>
          <span class="hint" id={`display-hint-${machine.id}`}
            >{t('service.displayAllowedHint')}</span
          >
        </div>
        <label class="settings-toggle"
          ><input
            type="checkbox"
            data-machine-display
            aria-label={t('service.displayAllowed', { name: machine.name })}
            aria-describedby={`display-hint-${machine.id}`}
            checked={machine.displayAllowed}
            disabled={busy}
            onchange={(event) => {
              const wanted = event.currentTarget.checked;
              // Shown as it is until the website has saved it.
              event.currentTarget.checked = machine.displayAllowed;
              save('/api/machines/display', { id: machine.id, allowed: wanted });
            }}
          /><span class="slider"></span></label
        >
      </div>
    {/if}
    {#if knowsAutoUpdate(machine)}
      <!-- A fault in what one computer answers stays with that computer. -->
      <svelte:boundary>
        <AutoUpdateSetting machineId={machine.id} name={machine.name} {onSaved} />
        {#snippet failed()}{/snippet}
      </svelte:boundary>
    {/if}
    {#if machine.status !== 'offline' && typeof machine.terminal === 'boolean'}
      <div class="service-machine-option" data-machine-terminal={machine.terminal ? 'on' : 'off'}>
        <div>
          <span class="name">{t('terminal.title')}</span>
          <span class="hint"
            >{machine.terminal
              ? t('service.terminalOn')
              : t('service.terminalOff', {
                  place: `${t('settings.title')} → ${t('terminal.title')}`,
                })}
            <code>{PI_WEB} <span>remote terminal {machine.terminal ? 'off' : 'on'}</span></code
            ></span
          >
        </div>
        <span class="hint">{t(machine.terminal ? 'service.on' : 'service.off')}</span>
      </div>
    {/if}
    {#if typeof machine.controlAllowed === 'boolean'}
      <div class="service-machine-option" data-machine-control={machine.id}>
        <div>
          <span class="name">{t('control.allowedShort')}</span>
          <span class="hint" id={`control-hint-${machine.id}`}
            >{t('control.allowedHint', { name: machine.name })}
            {#if machine.controlOn === false}
              {t('control.offThere')}
              <code>{PI_WEB} <span>remote control on</span></code>
            {:else if machine.status !== 'offline' && machine.control !== 2}
              {t('control.tooOld')}
            {/if}</span
          >
        </div>
        <label class="settings-toggle"
          ><input
            type="checkbox"
            aria-label={t('control.allowed', { name: machine.name })}
            aria-describedby={`control-hint-${machine.id}`}
            checked={machine.controlAllowed}
            disabled={busy}
            onchange={(event) => {
              const wanted = event.currentTarget.checked;
              event.currentTarget.checked = machine.controlAllowed;
              save('/api/machines/control', { id: machine.id, allowed: wanted });
            }}
          /><span class="slider"></span></label
        >
      </div>
    {/if}
  </div>
{/snippet}

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG from icons.js -->
<section class="settings-section service-machines" data-service-machines>
  <div class="service-machines-head">
    <h2 class="settings-section-title">{t('machines.title')}</h2>
    {#if machinesStore.machines.length}
      <div class="service-machines-actions">
        {#if told && (updatable.length > 1 || updates.busy)}
          <button
            type="button"
            class="settings-link"
            data-machines-update-all
            disabled={busy || updates.busy}
            onclick={updateAll}>{t('machines.updateAll')}</button
          >
        {/if}
        {@render addButton('settings-link')}
      </div>
      <p>{t('service.securityNote')}</p>
    {/if}
    {#if error}
      <p class="settings-mcp-status is-error" data-machine-error role="alert">{error}</p>
    {/if}
  </div>

  {#if known.length && !told}
    <div class="settings-row settings-row-stacked" data-updates-notice>
      <div class="settings-row-label">
        <span class="name">{t('service.updatesTitle')}</span>
        <span class="hint machine-security-note">{t('service.updatesNotice')}</span>
      </div>
      <div class="settings-control">
        <button type="button" class="settings-link" onclick={confirmTold} data-updates-told
          >{t('service.updatesConfirm')}</button
        >
      </div>
    </div>
  {/if}

  {#each machinesStore.machines as machine (machine.id)}
    <div class="service-machine" data-machine-row={machine.id}>
      {#if renaming === machine.id}
        <form
          class="service-rename"
          onsubmit={(event) => {
            event.preventDefault();
            saveName(machine);
          }}
        >
          <input
            aria-label={t('machines.name')}
            bind:value={newName}
            maxlength="40"
            data-machine-name-input
          />
          <button type="submit" class="settings-link" disabled={busy}>{t('common.save')}</button>
          <button type="button" class="settings-link" onclick={() => (renaming = '')}
            >{t('common.cancel')}</button
          >
        </form>
      {:else}
        <div class="service-machine-head">
          <span class="service-machine-name">{machine.name}</span>
          <div class="service-machine-actions">
            <button
              type="button"
              data-machine-rename
              aria-label={t('service.rename', { name: machine.name })}
              title={t('service.rename', { name: machine.name })}
              disabled={busy}
              onclick={() => {
                renaming = machine.id;
                newName = machine.name;
              }}>{@html icon(Pencil, { size: 16 })}</button
            >
            <button
              type="button"
              data-machine-remove
              aria-label={t('machines.remove', { name: machine.name })}
              title={t('machines.remove', { name: machine.name })}
              disabled={busy}
              onclick={() => remove(machine)}>{@html icon(Trash2, { size: 16 })}</button
            >
            {#if hasOptions(machine)}
              <button
                type="button"
                data-machine-options
                aria-label={t('service.options', { name: machine.name })}
                title={t('service.options', { name: machine.name })}
                aria-expanded={opened === machine.id}
                aria-controls={opened === machine.id ? `machine-options-${machine.id}` : undefined}
                onclick={() => (opened = opened === machine.id ? '' : machine.id)}
                >{@html icon(ChevronDown, { size: 16 })}</button
              >
            {/if}
          </div>
        </div>
      {/if}
      <div class="machine-status">
        <span class="machine-dot" data-status={machine.status}></span>
        {machineStatusLabel(machine.status)}
        {#if machine.version}<span>· {cleanVersion(machine.version)}</span>{/if}
      </div>
      {@render updateState(machine)}
      {#if knowsAutoUpdate(machine)}
        <svelte:boundary>
          <AutoUpdateFailure machineId={machine.id} version={machine.version} />
          {#snippet failed()}{/snippet}
        </svelte:boundary>
      {/if}
      {#if opened === machine.id}{@render options(machine)}{/if}
    </div>
  {:else}
    {#if machinesStore.loaded}
      <div class="service-machines-empty" data-machines-empty>
        <span class="name">{t('service.emptyTitle')}</span>
        <span class="hint">{t('service.empty')}</span>
        {@render addButton('btn-primary')}
      </div>
    {/if}
  {/each}
</section>

{#snippet addButton(look)}
  <button
    type="button"
    class="{look} settings-mcp-add"
    data-machine-add-button
    onclick={() => (addMachineSheet.open = true)}
    >{@html icon(Plus, { size: 14 })}<span>{t('machines.add')}</span></button
  >
{/snippet}
