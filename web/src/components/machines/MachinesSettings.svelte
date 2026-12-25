<script>
  // Settings → Machines. `onSaved` flashes the page's "Saved" hint. The list
  // always belongs to the hub, also while viewing another machine.
  import { onMount } from 'svelte';
  import { getJSON, postJSON } from '../../shared/api.js';
  import { confirmDialog } from '../../shared/confirm-dialog.svelte.js';
  import { t } from '../../shared/i18n.js';
  import { icon, Pencil, Plus, Trash2 } from '../../shared/icons.js';
  import { currentMachineId, pageUrl } from '../../shared/machine.js';
  import { machinesStore, refreshMachines } from '../../shared/machines-store.svelte.js';
  import { machineStatusLabel } from './machine-entries.js';

  let { onSaved, openPage = (url) => window.location.assign(url) } = $props();

  let checking = $state(false);
  let busy = $state(false);
  let error = $state('');
  // null = list only; otherwise the form being edited. `id` is the machine under
  // edit, or '' while adding one. Tokens are write-only, so it starts empty.
  let form = $state(null);
  // The saved token only works for the saved URL.
  const usesSavedToken = $derived(!!form?.id && form.url.trim() === form.savedUrl);
  let testing = $state(false);
  let testResult = $state(null);
  // Raised whenever the form changes, so a slow test never reports on a URL or
  // token that has since been edited.
  let formRevision = 0;

  async function refresh() {
    checking = true;
    await refreshMachines();
    checking = false;
  }

  onMount(refresh);

  function resetTest() {
    formRevision++;
    testing = false;
    testResult = null;
  }

  function showForm(next) {
    error = '';
    form = next;
    resetTest();
  }

  async function mutate(request) {
    if (busy) return false;
    busy = true;
    error = '';
    try {
      await request();
      onSaved();
      return true;
    } catch (err) {
      error = t('machines.saveFailed', { error: err.message });
      return false;
    } finally {
      busy = false;
    }
  }

  async function submitForm(event) {
    event.preventDefault();
    const machine = { url: form.url.trim() };
    if (form.name.trim()) machine.name = form.name.trim();
    if (form.id) machine.id = form.id;
    if (form.token.trim()) machine.token = form.token.trim();
    if (!(await mutate(() => postJSON('/api/machines', machine)))) return;
    showForm(null);
    refresh();
  }

  async function testConnection() {
    resetTest();
    const revision = formRevision;
    testing = true;
    let result;
    try {
      result = await postJSON('/api/machines/test', {
        url: form.url.trim(),
        token: form.token.trim(),
      });
    } catch (err) {
      result = { error: err.message };
    }
    if (revision !== formRevision) return;
    testing = false;
    testResult = result;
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
    const deleteMachine = () =>
      getJSON(url, { fetchImpl: (input, init) => fetch(input, { ...init, method: 'DELETE' }) });
    if (!(await mutate(deleteMachine))) return;
    if (machine.id === currentMachineId()) {
      openPage(pageUrl('/settings?section=machines', ''));
      return;
    }
    if (form?.id === machine.id) showForm(null);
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
          onclick={() =>
            showForm({
              id: machine.id,
              name: machine.name,
              url: machine.url,
              savedUrl: machine.url,
              token: '',
            })}>{@html icon(Pencil, { size: 14 })}</button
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
    <form
      class="settings-row settings-row-stacked settings-mcp-form"
      data-machine-form
      onsubmit={submitForm}
    >
      <div class="settings-row-label">
        <span class="name"
          >{form.id
            ? t('machines.edit', {
                name: machinesStore.machines.find(({ id }) => id === form.id)?.name || form.id,
              })
            : t('machines.add')}</span
        >
      </div>
      <label class="settings-mcp-field">
        <span>{t('machines.url')}</span>
        <input
          type="url"
          data-machine-field="url"
          bind:value={form.url}
          oninput={resetTest}
          required
          placeholder={t('machines.urlPlaceholder')}
          autocapitalize="off"
          autocomplete="off"
          spellcheck="false"
        />
      </label>
      <label class="settings-mcp-field">
        <span>{t('machines.token')}</span>
        <input
          type="password"
          data-machine-field="token"
          bind:value={form.token}
          oninput={resetTest}
          required={!usesSavedToken}
          autocomplete="new-password"
        />
        <span class="hint">{t('machines.tokenHint')}</span>
        {#if usesSavedToken}<span class="hint">{t('machines.tokenKeep')}</span>{/if}
      </label>
      <label class="settings-mcp-field">
        <span>{t('machines.name')}</span>
        <input
          type="text"
          data-machine-field="name"
          bind:value={form.name}
          autocapitalize="off"
          autocomplete="off"
          spellcheck="false"
        />
      </label>
      <div class="machine-status" data-machine-test-result role="status">
        {#if testResult?.error}
          <span class="settings-mcp-status is-error">{testResult.error}</span>
        {:else if testResult}
          <span class="machine-dot" data-status={testResult.status}></span>
          {[machineStatusLabel(testResult.status), testResult.hostname, testResult.version]
            .filter(Boolean)
            .join(' · ')}
        {/if}
      </div>
      <div class="settings-custom-languages-actions">
        <button
          type="button"
          class="btn-secondary"
          data-machine-test
          disabled={testing || !form.url.trim() || !(usesSavedToken || form.token.trim())}
          onclick={testConnection}>{t(testing ? 'machines.testing' : 'machines.test')}</button
        >
        <button
          type="button"
          class="btn-secondary"
          data-machine-cancel
          onclick={() => showForm(null)}>{t('common.cancel')}</button
        >
        <button type="submit" class="btn-primary" data-machine-save disabled={busy}
          >{t('common.save')}</button
        >
      </div>
    </form>
  {:else}
    <div class="settings-row">
      <div class="settings-row-label"></div>
      <div class="settings-control">
        <button
          type="button"
          class="settings-link settings-mcp-add"
          data-machine-add-button
          onclick={() => showForm({ id: '', name: '', url: '', token: '' })}
          >{@html icon(Plus, { size: 14 })}<span>{t('machines.add')}</span></button
        >
      </div>
    </div>
  {/if}
</section>
