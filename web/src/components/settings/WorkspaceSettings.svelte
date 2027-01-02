<script>
  // Settings → Workspace. A pi-web answers only with the name. The piremotecontrol
  // website also has limits and a record, which are shown when the answer has `use`.
  import { onMount } from 'svelte';
  import { getJSON, postJSON } from '../../shared/api.js';
  import { t } from '../../shared/i18n.js';
  import { machinesStore } from '../../shared/machines-store.svelte.js';

  let { onSaved = () => {} } = $props();

  let workspace = $state.raw(null);
  let name = $state('');
  let error = $state('');
  let entries = $state.raw(null);
  let recordError = $state('');

  const recordText = {
    'machine-added': 'workspace.machineAdded',
    'machine-removed': 'workspace.machineRemoved',
    'update-asked': 'workspace.updateAsked',
    'auto-update-on': 'workspace.autoUpdateOn',
    'auto-update-off': 'workspace.autoUpdateOff',
    'line-replaced': 'workspace.lineReplaced',
    'control-on': 'workspace.controlOn',
    'control-off': 'workspace.controlOff',
    'control-read': 'workspace.controlRead',
    'control-started': 'workspace.controlStarted',
    'control-message': 'workspace.controlMessage',
    'control-stopped': 'workspace.controlStopped',
    'control-changed': 'workspace.controlChanged',
    'control-restarted': 'workspace.controlRestarted',
    'control-refused': 'workspace.controlRefused',
  };

  const number = (value) => value.toLocaleString(undefined, { maximumFractionDigits: 1 });
  const day = (at) =>
    new Date(at).toLocaleDateString(undefined, { day: 'numeric', month: 'long', timeZone: 'UTC' });
  const time = (at) =>
    new Date(at).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

  async function load() {
    error = '';
    try {
      workspace = await getJSON('/api/workspace');
      name = workspace.name;
    } catch (err) {
      error = t('workspace.loadFailed', { error: err.message });
      return;
    }
    if (workspace.use) loadRecord();
  }

  async function loadRecord() {
    recordError = '';
    try {
      entries = (await getJSON('/api/workspace/record')).entries;
    } catch (err) {
      recordError = t('workspace.recordFailed', { error: err.message });
    }
  }

  async function saveName() {
    const typed = name;
    error = '';
    try {
      const saved = await postJSON('/api/workspace', { name: typed });
      if (name === typed) name = saved.name;
      machinesStore.workspaceName = saved.name;
      onSaved();
    } catch (err) {
      // What was typed stays, to try again.
      error = t('workspace.saveFailed', { error: err.message });
    }
  }

  onMount(load);
</script>

{#snippet failure(message, retry)}
  <div class="settings-row" role="alert" data-workspace-error>
    <span class="settings-mcp-status is-error">{message}</span>
    <div class="settings-control">
      <button type="button" class="settings-link" onclick={retry}>{t('machines.retry')}</button>
    </div>
  </div>
{/snippet}

<section class="settings-section" data-workspace>
  <div class="settings-section-title">{t('workspace.title')}</div>
  <div class="settings-row">
    <label class="settings-row-label" for="workspace-name">
      <span class="name">{t('workspace.name')}</span>
      <span class="hint">{t('workspace.nameHint')}</span>
    </label>
    <div class="settings-control">
      <input
        id="workspace-name"
        type="text"
        bind:value={name}
        maxlength="40"
        placeholder={workspace ? t('workspace.personal') : ''}
        disabled={!workspace}
        autocomplete="off"
        onchange={saveName}
      />
    </div>
  </div>
  {#if error}{@render failure(error, workspace ? saveName : load)}{/if}
  {#if workspace?.use}
    {@const { machines, busyHours, resetsAt } = workspace.use}
    <div class="settings-row" data-workspace-machines>
      <div class="settings-row-label"><span class="name">{t('machines.title')}</span></div>
      <div class="settings-control">
        {t('workspace.of', { used: number(machines.used), max: number(machines.max) })}
      </div>
    </div>
    <div class="settings-row" data-workspace-hours>
      <div class="settings-row-label">
        <span class="name">{t('workspace.liveTime')}</span>
        <span class="hint">{t('workspace.liveTimeHint', { date: day(resetsAt) })}</span>
      </div>
      <div class="settings-control workspace-value">
        {t('workspace.hours', { used: number(busyHours.used), max: number(busyHours.max) })}
      </div>
    </div>
  {/if}
</section>

{#if workspace?.use}
  <section class="settings-section" data-workspace-record>
    <div class="settings-section-title">{t('workspace.record')}</div>
    <div class="settings-row">
      <div class="settings-row-label"><span class="hint">{t('workspace.recordHint')}</span></div>
    </div>
    {#if recordError}{@render failure(recordError, loadRecord)}{/if}
    {#each entries ?? [] as entry (entry.id)}
      <div class="settings-row" data-workspace-entry={entry.what}>
        <div class="settings-row-label">
          <span class="workspace-entry"
            >{recordText[entry.what]
              ? t(recordText[entry.what], { name: entry.detail || t('machines.name') })
              : `${entry.what} ${entry.detail}`}</span
          >
          <time class="hint" datetime={new Date(entry.at).toISOString()}>{time(entry.at)}</time>
        </div>
      </div>
    {:else}
      {#if entries}
        <div class="settings-row">
          <div class="settings-row-label">
            <span class="hint">{t('workspace.recordEmpty')}</span>
          </div>
        </div>
      {/if}
    {/each}
  </section>
{/if}
