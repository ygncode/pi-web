<script>
  // Settings → Machines on the piremotecontrol website (service mode). There is
  // no machine of the website's own and no Tailscale: a machine is added by
  // running a command on it, which trades a one-time code for its key.
  import { UPDATE_BY_HAND_URL } from '../../shared/links.js';
  import { onDestroy, onMount, untrack } from 'svelte';
  import { confirmDialog } from '../../shared/confirm-dialog.svelte.js';
  import { t } from '../../shared/i18n.js';
  import { Copy, icon, Pencil, Plus, Trash2 } from '../../shared/icons.js';
  import { pageUrl } from '../../shared/machine.js';
  import { navigate } from '../../shared/navigation.js';
  import { pageMachineId } from '../../shared/view-machine.svelte.js';
  import { machinesStore, refreshMachines } from '../../shared/machines-store.svelte.js';
  import { cleanVersion } from '../../shared/version.js';
  import { markTerminalsTold, PI_WEB } from './terminal-told.svelte.js';
  import { machineStatusLabel } from './machine-entries.js';
  import { knowsAutoUpdate } from './auto-update.js';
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
  // While adding: the code and its command, and the machines there were before.
  let adding = $state.raw(null);
  let renaming = $state('');
  let newName = $state('');
  let copied = $state(false);
  let poll = null;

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
  const known = $derived(machinesStore.machines.filter(knowsUpdates));
  const updatable = $derived(known.filter(({ id }) => updates.canUpdate(id)));

  onMount(() => refreshMachines());
  onDestroy(() => {
    clearInterval(poll);
    updates.stop();
  });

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

  async function startAdding() {
    error = '';
    busy = true;
    try {
      const before = new Set(machinesStore.machines.map((m) => m.id));
      const { code, command, expiresAt } = await post('/api/machines/code');
      adding = { code, command, expiresAt, before };
      copied = false;
      clearInterval(poll);
      // Only while this window is open: every three seconds.
      poll = setInterval(async () => {
        if (Date.now() > adding?.expiresAt) {
          stopAdding();
          return;
        }
        await refreshMachines();
        const added = machinesStore.machines.find((m) => !adding?.before.has(m.id));
        // Listed before it is connected: nothing would tell this page when it is.
        if (added && added.status !== 'offline') {
          stopAdding();
          markTerminalsTold([added]); // Beside the command.
          onSaved?.();
        }
      }, 3000);
    } catch (err) {
      error = err.message;
    } finally {
      busy = false;
    }
  }

  function stopAdding() {
    clearInterval(poll);
    poll = null;
    adding = null;
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(adding.command);
      copied = true;
    } catch {
      copied = false;
    }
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

  async function allowDisplay(machine, allowed) {
    busy = true;
    error = '';
    try {
      await post('/api/machines/display', { id: machine.id, allowed });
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
      command: `curl -fsSL ${location.origin}/install | sh -s -- --uninstall`,
      commandHint: t('service.uninstallHint', { name: machine.name }),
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
    <span
      class="machine-update-result"
      class:is-error={progress.error}
      role="status"
      data-machine-update-result>{progress.text}</span
    >
  {:else if status?.hasUpdate}
    <span class="hint machine-update-available" data-machine-update-available
      >{t('machines.updateAvailable', { version: cleanVersion(status.latest) })}</span
    >
    {#if status.refused}
      <span class="hint" data-machine-update-refused
        >{refusedText(status.refused, status.latest)}
        {#if status.refused === 'installed_elsewhere'}{@render byHandGuide()}{/if}</span
      >
    {/if}
  {:else if machine.status !== 'offline' && machine.update === 0}
    <span class="hint" data-machine-update-by-hand
      >{t('service.updateByHand')} {@render byHandGuide()}</span
    >
  {/if}
{/snippet}

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG from icons.js -->
<section class="settings-section" data-service-machines>
  <div class="settings-section-title">{t('machines.title')}</div>
  <div class="settings-row settings-row-stacked">
    <div class="settings-row-label">
      <span class="hint">{t('service.intro')}</span>
      <span class="hint machine-security-note">{t('service.securityNote')}</span>
    </div>
    {#if error}
      <div class="settings-mcp-status is-error" data-machine-error role="alert">{error}</div>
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
  {:else if updatable.length > 1 || updates.busy}
    <div class="settings-row">
      <div class="settings-row-label">
        <span class="name">{t('machines.updates')}</span>
      </div>
      <div class="settings-control">
        <button
          type="button"
          class="settings-link"
          data-machines-update-all
          disabled={busy || updates.busy}
          onclick={updateAll}>{t('machines.updateAll')}</button
        >
      </div>
    </div>
  {/if}

  {#each machinesStore.machines as machine (machine.id)}
    <div class="settings-row" data-machine-row={machine.id}>
      <div class="settings-row-label settings-mcp-server-label">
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
          <span class="name">{machine.name}</span>
        {/if}
        <span class="hint machine-status">
          <span class="machine-dot" data-status={machine.status}></span>
          {machineStatusLabel(machine.status)}
          {#if machine.version}<span>· {cleanVersion(machine.version)}</span>{/if}
        </span>
        {@render updateState(machine)}
        {#if machine.status !== 'offline' && typeof machine.terminal === 'boolean'}
          <span class="hint" data-machine-terminal={machine.terminal ? 'on' : 'off'}>
            {machine.terminal
              ? t('service.terminalOn')
              : t('service.terminalOff', {
                  place: `${t('settings.title')} → ${t('terminal.title')}`,
                })}
            <code>{PI_WEB} remote terminal {machine.terminal ? 'off' : 'on'}</code>
          </span>
        {/if}
        {#if typeof machine.displayAllowed === 'boolean'}
          <span class="service-display">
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
                  allowDisplay(machine, wanted);
                }}
              /><span class="slider"></span></label
            >
            <span class="hint" id={`display-hint-${machine.id}`}
              >{t('service.displayAllowed', { name: machine.name })}<br />{t(
                'service.displayAllowedHint',
              )}</span
            >
          </span>
        {/if}
      </div>
      <div class="settings-control settings-mcp-actions">
        {#if told && updates.progress(machine.id)?.waits}
          <button
            type="button"
            class="settings-link"
            data-machine-cancel-wait
            onclick={() => updates.cancelWait(machine.id)}>{t('service.updateCancelWait')}</button
          >
        {:else if told && updates.canUpdate(machine.id)}
          <button
            type="button"
            class="settings-link"
            data-machine-update
            aria-label={t('machines.updateMachine', { name: machine.name })}
            disabled={busy || updates.busy}
            onclick={() => update(machine)}>{t('machines.update')}</button
          >
        {/if}
        <button
          type="button"
          class="settings-link"
          data-machine-rename
          aria-label={t('service.rename', { name: machine.name })}
          title={t('service.rename', { name: machine.name })}
          disabled={busy}
          onclick={() => {
            renaming = machine.id;
            newName = machine.name;
          }}>{@html icon(Pencil, { size: 14 })}</button
        >
        <button
          type="button"
          class="settings-link"
          data-machine-remove
          aria-label={t('machines.remove', { name: machine.name })}
          title={t('machines.remove', { name: machine.name })}
          disabled={busy}
          onclick={() => remove(machine)}>{@html icon(Trash2, { size: 14 })}</button
        >
      </div>
    </div>
    {#if knowsAutoUpdate(machine)}
      <!-- A fault in what one computer answers stays with that computer. -->
      <svelte:boundary>
        <AutoUpdateSetting machineId={machine.id} name={machine.name} {onSaved} />
        {#snippet failed()}{/snippet}
      </svelte:boundary>
    {/if}
  {:else}
    {#if machinesStore.loaded && !adding}
      <div class="settings-row" data-machines-empty>
        <div class="settings-row-label">
          <span class="name">{t('service.emptyTitle')}</span>
          <span class="hint">{t('service.empty')}</span>
        </div>
      </div>
    {/if}
  {/each}

  {#if adding}
    <div class="settings-row settings-row-stacked" data-machine-adding>
      <div class="settings-row-label">
        <span class="name">{t('service.runThis')}</span>
        <span class="hint">{t('service.runThisHint')}</span>
        <span class="hint machine-security-note" data-machine-terminal-notice
          >{t('service.terminalNotice')}<br /><code>{PI_WEB} remote terminal off</code></span
        >
        {#if machinesStore.displayNotice !== null}
          <span class="hint machine-security-note" data-machine-display-notice
            >{t('service.displayAdd')}</span
          >
        {/if}
        <span class="hint machine-security-note" data-machine-updates-notice
          >{t('service.updatesAdding')}</span
        >
      </div>
      <div class="service-command">
        <code data-machine-command>{adding.command}</code>
        <button type="button" class="settings-link" onclick={copy} data-machine-copy
          >{@html icon(Copy, { size: 14 })}<span
            >{copied ? t('service.copied') : t('service.copy')}</span
          ></button
        >
      </div>
      <div class="settings-row-label">
        <span class="hint" role="status">{t('service.waiting')}</span>
        <span class="hint"
          ><a href="/install" target="_blank" rel="noopener">{t('service.readScript')}</a></span
        >
      </div>
      <div class="settings-control">
        <button type="button" class="settings-link" onclick={stopAdding}
          >{t('common.cancel')}</button
        >
      </div>
    </div>
  {:else}
    <div class="settings-row">
      <div class="settings-row-label"></div>
      <div class="settings-control">
        <button
          type="button"
          class="settings-link settings-mcp-add"
          data-machine-add-button
          disabled={busy}
          onclick={startAdding}
          >{@html icon(Plus, { size: 14 })}<span>{t('machines.add')}</span></button
        >
      </div>
    </div>
  {/if}
</section>
