<script>
  // Settings → Machines. `onSaved` flashes the page's "Saved" hint. The list
  // always belongs to the hub, also while viewing another machine.
  import { onMount } from 'svelte';
  import { getJSON } from '../../shared/api.js';
  import { confirmDialog } from '../../shared/confirm-dialog.svelte.js';
  import { t } from '../../shared/i18n.js';
  import { icon, Pencil, Plus, Trash2 } from '../../shared/icons.js';
  import { pageUrl } from '../../shared/machine.js';
  import { navigate } from '../../shared/navigation.js';
  import { pageMachineId } from '../../shared/view-machine.svelte.js';
  import { machinesStore, refreshMachines } from '../../shared/machines-store.svelte.js';
  import { machineStatusLabel } from './machine-entries.js';
  import MachineForm from './MachineForm.svelte';

  let { onSaved, openPage = navigate } = $props();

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

  onMount(refresh);

  function showForm(machine) {
    error = '';
    form = machine;
  }

  function onFormSaved() {
    form = null;
    onSaved();
    refresh();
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
  }
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG from icons.js -->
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

  {#each machinesStore.machines as machine (machine.id)}
    <div class="settings-row" data-machine-row={machine.id}>
      <div class="settings-row-label settings-mcp-server-label">
        <span class="name">{machine.name}</span>
        <span class="hint settings-mcp-summary">{machine.url}</span>
        <span class="hint machine-status">
          <span class="machine-dot" data-status={checking ? '' : machine.status}></span>
          {machineStatusLabel(checking ? '' : machine.status)}
          {#if machine.version}· {machine.version}{/if}
        </span>
      </div>
      <div class="settings-control settings-mcp-actions">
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
