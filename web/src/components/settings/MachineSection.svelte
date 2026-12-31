<script>
  // One per-machine section for one machine. The page remounts it for another
  // machine or section, so nothing typed or loaded can carry over.
  // `settings` are the page's own, and `onConfirmed` puts what its machine has saved
  // there. Another machine's settings are loaded here, away from the page's cache.
  import { untrack } from 'svelte';
  import { t } from '../../shared/i18n.js';
  import { refreshMachines } from '../../shared/machines-store.svelte.js';
  import { createConfirmedValues } from '../../settings/confirmed-values.svelte.js';
  import {
    fetchMachineSettings,
    machineLoadError,
    saveMachineSetting,
  } from '../../settings/settings-support.js';
  import { machineStatusLabel } from '../machines/machine-entries.js';
  import DefaultModelSettings from './DefaultModelSettings.svelte';
  import MachineOptionsSettings from './MachineOptionsSettings.svelte';
  import McpServersSettings from './McpServersSettings.svelte';
  import SessionTitleSettings from './SessionTitleSettings.svelte';
  import DiffReviewSettings from './DiffReviewSettings.svelte';

  let { section, machine, settings, onConfirmed, onSaving, onSaved } = $props();

  const { id, current } = untrack(() => machine);
  const name = $derived(machine.name);
  const usesSettings = untrack(() =>
    ['sessionTitles', 'diffReview', 'machineOptions'].includes(section),
  );
  let mounted = true;
  $effect(() => () => (mounted = false));
  const savedHere = () => mounted && onSaved();

  // A machine without a usable model stays editable: a default may fix that.
  const unavailable = $derived(['offline', 'unauthorized', 'outdated'].includes(machine.status));

  const values = createConfirmedValues(
    async (key, value) => {
      await saveMachineSetting(key, value, id);
      if (current) onConfirmed(key, value);
    },
    { onSaved: savedHere },
  );
  if (current) {
    values.load(untrack(() => settings));
    // Changed elsewhere, or the page has loaded them again.
    $effect.pre(() => {
      const latest = settings;
      untrack(() => values.load(latest));
    });
  }
  $effect(() => {
    onSaving(values.saving);
    return () => onSaving(false);
  });
  let loaded = $state(untrack(() => current || !usesSettings));
  let loadError = $state('');
  let checking = $state(false);

  const form = $derived({
    settings: values.values,
    storage: current ? undefined : null,
    onSave: values.save,
  });

  async function load() {
    loadError = '';
    try {
      values.load(await fetchMachineSettings(id));
      loaded = true;
    } catch (err) {
      loadError = machineLoadError(name, err);
    }
  }

  $effect(() => {
    if (!unavailable && !untrack(() => loaded)) load();
  });

  async function checkAgain() {
    checking = true;
    await refreshMachines();
    checking = false;
  }
</script>

{#if unavailable}
  <section class="settings-section" data-settings-machine-unavailable={machine.status}>
    <div class="settings-row">
      <div class="settings-row-label" role="status">
        {t('settings.machineUnavailable', { status: machineStatusLabel(machine.status) })}
      </div>
      <div class="settings-control">
        <button
          type="button"
          class="settings-link"
          data-settings-machine-retry
          disabled={checking}
          onclick={checkAgain}>{t(checking ? 'machines.checking' : 'machines.retry')}</button
        >
      </div>
    </div>
  </section>
{:else if loadError}
  <section class="settings-section" data-settings-machine-load-error>
    <div class="settings-row">
      <div class="settings-mcp-status is-error" role="alert">{loadError}</div>
      <div class="settings-control">
        <button type="button" class="settings-link" onclick={load}>{t('machines.retry')}</button>
      </div>
    </div>
  </section>
{:else if !loaded}
  <p class="settings-machine-loading" role="status">{t('machines.checking')}</p>
{:else}
  {#if values.error}
    <p class="settings-mcp-status is-error" data-settings-machine-save-error role="alert">
      {t('settings.machineSaveFailed', { name, error: values.error })}
    </p>
  {/if}
  {#if section === 'defaultModel'}
    <DefaultModelSettings machineId={id} machineName={name} onSaved={savedHere} />
  {:else if section === 'mcpServers'}
    <McpServersSettings machineId={id} machineName={name} onSaved={savedHere} />
  {:else if section === 'sessionTitles'}
    <SessionTitleSettings {...form} machineId={id} />
  {:else if section === 'diffReview'}
    <DiffReviewSettings {...form} machineId={id} />
  {:else if section === 'machineOptions'}
    <MachineOptionsSettings {...form} />
  {/if}
{/if}
