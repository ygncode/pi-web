<script>
  // Settings → Machines. `onSaved` flashes the page's "Saved" hint. The list
  // always belongs to the hub, also while viewing another machine.
  import { onDestroy, onMount } from 'svelte';
  import { getJSON } from '../../shared/api.js';
  import { confirmDialog } from '../../shared/confirm-dialog.svelte.js';
  import { t } from '../../shared/i18n.js';
  import { icon, Pencil, Plus, Trash2 } from '../../shared/icons.js';
  import { pageUrl } from '../../shared/machine.js';
  import { navigate } from '../../shared/navigation.js';
  import { pageMachineId } from '../../shared/view-machine.svelte.js';
  import { machinesStore, refreshMachines } from '../../shared/machines-store.svelte.js';
  import { cleanVersion } from '../../shared/version.js';
  import { machineStatusLabel } from './machine-entries.js';
  import { canUpdate, MachineUpdates, updateWarning } from './machine-updates.svelte.js';
  import AutoUpdateSetting from './AutoUpdateSetting.svelte';
  import MachineForm from './MachineForm.svelte';

  let { onSaved, openPage = navigate, reload = () => window.location.reload() } = $props();

  const updates = new MachineUpdates({ reload: () => reload() });

  let checking = $state(false);
  let busy = $state(false);
  let error = $state('');
  // null = list only; otherwise the machine being edited, or {} while adding one.
  let form = $state.raw(null);

  async function refresh() {
    checking = true;
    await refreshMachines();
    checking = false;
  }

  onMount(() => {
    refresh();
    updates.start();
  });
  onDestroy(() => updates.stop());

  // Asks with what is running now, not when the page was opened. `id` is one
  // machine ('' = the hub); without it every machine with an update is meant.
  async function update(id) {
    if (busy) return;
    busy = true;
    error = '';
    try {
      if (!(await updates.loadVersions())) return;
      const all = id === undefined;
      const targets = all ? updates.updatable : [updates.version(id)].filter(canUpdate);
      if (!targets.length) return;
      const skipped = all ? updates.versions.filter((version) => !targets.includes(version)) : [];
      const confirmed = await confirmDialog({
        title: all
          ? t('machines.confirmUpdateAll')
          : t('machines.confirmUpdate', { name: targets[0].name }),
        message: updateWarning(targets, skipped),
        confirmLabel: t(all ? 'machines.updateAll' : 'machines.update'),
        danger: targets.some(
          ({ runningSessions, openTerminals, backgroundJobs }) =>
            runningSessions.length || openTerminals?.length || backgroundJobs,
        ),
      });
      if (confirmed) await updates.update(targets);
    } catch (err) {
      error = t('version.updateFailed', { error: err.message });
    } finally {
      busy = false;
    }
  }

  function showForm(machine) {
    error = '';
    form = machine;
  }

  function onFormSaved() {
    form = null;
    onSaved();
    refresh();
    updates.loadVersions();
  }

  async function remove(machine) {
    const confirmed = await confirmDialog({
      title: t('machines.confirmRemove', { name: machine.name }),
      message: t('machines.confirmRemoveMessage'),
      confirmLabel: t('machines.remove', { name: machine.name }),
      danger: true,
    });
    if (!confirmed) return;
    const url = `/api/machines?id=${encodeURIComponent(machine.id)}`;
    if (busy) return;
    busy = true;
    error = '';
    try {
      await getJSON(url, {
        fetchImpl: (input, init) => fetch(input, { ...init, method: 'DELETE' }),
      });
    } catch (err) {
      error = t('machines.saveFailed', { error: err.message });
      return;
    } finally {
      busy = false;
    }
    onSaved();
    if (machine.id === pageMachineId()) {
      openPage(pageUrl('/settings?section=machines', ''));
      return;
    }
    if (form?.id === machine.id) form = null;
    refresh();
    updates.loadVersions();
  }
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG from icons.js -->
{#snippet versionInfo(id, knownVersion)}
  {@const version = updates.version(id)}
  {@const current = version?.current || knownVersion}
  {#if current}<span>· {cleanVersion(current)}</span>{/if}
  {#if version?.isDev}
    <span>· {t('machines.devBuild')}</span>
  {:else if version?.error === 'check_failed'}
    <span>· {t('version.couldNotCheck')}</span>
  {:else if version?.latest && !version.hasUpdate && !version.error}
    <span>· {t('machines.upToDate')}</span>
  {/if}
{/snippet}

{#snippet updateProgress(id)}
  {@const version = updates.version(id)}
  {#if canUpdate(version)}
    <span class="hint machine-update-available"
      >{t('machines.updateAvailable', { version: cleanVersion(version.latest) })}</span
    >
  {/if}
  {@const progress = updates.progress(id)}
  <span
    class="machine-update-result"
    class:is-error={progress?.error}
    data-machine-update-result
    role="status">{progress?.text || ''}</span
  >
{/snippet}

{#snippet updateButton(id, name)}
  {#if canUpdate(updates.version(id)) && !updates.progress(id)?.busy}
    <button
      type="button"
      class="settings-link"
      data-machine-update
      aria-label={t('machines.updateMachine', { name })}
      disabled={busy || updates.active}
      onclick={() => update(id)}>{t('machines.update')}</button
    >
  {/if}
{/snippet}

<section class="settings-section" data-machines-settings>
  <div class="settings-section-title">{t('machines.title')}</div>
  <div class="settings-row settings-row-stacked">
    <div class="settings-row-label">
      <span class="hint">{t('machines.intro')}</span>
      <span class="hint machine-security-note">{t('machines.securityNote')}</span>
    </div>
    {#if machinesStore.error && !checking}
      <div class="settings-mcp-status is-error" data-machines-load-error role="alert">
        {t('machines.loadFailed', { error: machinesStore.error })}
      </div>
    {/if}
    {#if error}
      <div class="settings-mcp-status is-error" data-machine-error role="alert">{error}</div>
    {/if}
  </div>

  <div class="settings-row" data-machine-updates>
    <div class="settings-row-label">
      <span class="name">{t('machines.updates')}</span>
      <span class="hint">{t('machines.updatesHint')}</span>
      {#if updates.error}
        <span class="settings-mcp-status is-error" data-machine-versions-error role="alert"
          >{updates.error}</span
        >
      {/if}
    </div>
    <div class="settings-control settings-mcp-actions">
      <button
        type="button"
        class="settings-link"
        data-machines-check-updates
        disabled={busy || updates.checking || updates.active}
        onclick={() => updates.loadVersions({ check: true })}
        >{t(updates.checking ? 'version.checking' : 'version.checkForUpdates')}</button
      >
      {#if updates.updatable.length > 1}
        <button
          type="button"
          class="settings-link"
          data-machines-update-all
          disabled={busy || updates.active}
          onclick={() => update()}>{t('machines.updateAll')}</button
        >
      {/if}
    </div>
  </div>

  <div class="settings-row" data-machine-row="">
    <div class="settings-row-label settings-mcp-server-label">
      <span class="name">{machinesStore.self?.name || t('machines.thisMachine')}</span>
      <span class="hint machine-status">
        <span>{t('machines.thisMachine')}</span>
        {@render versionInfo('', '')}
      </span>
      {@render updateProgress('')}
    </div>
    <div class="settings-control settings-mcp-actions">
      {@render updateButton('', machinesStore.self?.name || t('machines.thisMachine'))}
    </div>
  </div>
  <AutoUpdateSetting name={machinesStore.self?.name || t('machines.thisMachine')} {onSaved} />

  {#each machinesStore.machines as machine (machine.id)}
    <div class="settings-row" data-machine-row={machine.id}>
      <div class="settings-row-label settings-mcp-server-label">
        <span class="name">{machine.name}</span>
        <span class="hint settings-mcp-summary">{machine.url}</span>
        <span class="hint machine-status">
          <span class="machine-dot" data-status={checking ? '' : machine.status}></span>
          {machineStatusLabel(checking ? '' : machine.status)}
          {@render versionInfo(machine.id, machine.version)}
        </span>
        {@render updateProgress(machine.id)}
      </div>
      <div class="settings-control settings-mcp-actions">
        {@render updateButton(machine.id, machine.name)}
        <button
          type="button"
          class="settings-link"
          data-machine-edit
          aria-label={t('machines.edit', { name: machine.name })}
          title={t('machines.edit', { name: machine.name })}
          disabled={busy}
          onclick={() => showForm(machine)}>{@html icon(Pencil, { size: 14 })}</button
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
  {:else}
    {#if checking || machinesStore.loaded}
      <div class="settings-row" data-machines-empty>
        <div class="settings-row-label">
          <span class="hint">{t(checking ? 'machines.checking' : 'machines.empty')}</span>
        </div>
      </div>
    {/if}
  {/each}

  {#if form}
    {#key form}
      <MachineForm
        machine={form}
        title={form.id ? t('machines.edit', { name: form.name }) : t('machines.add')}
        bind:busy
        onSaved={onFormSaved}
        onCancel={() => (form = null)}
      />
    {/key}
  {:else}
    <div class="settings-row">
      <div class="settings-row-label"></div>
      <div class="settings-control">
        <button
          type="button"
          class="settings-link settings-mcp-add"
          data-machine-add-button
          onclick={() => showForm({})}
          >{@html icon(Plus, { size: 14 })}<span>{t('machines.add')}</span></button
        >
      </div>
    </div>
  {/if}
</section>
