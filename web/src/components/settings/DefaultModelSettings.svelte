<script>
  import { onMount, untrack } from 'svelte';
  import { THINKING_LEVELS } from '../../session/chat/chat-selectors.js';
  import { createConfirmedValues } from '../../settings/confirmed-values.svelte.js';
  import { fetchDefaultModel, saveDefaultModel } from '../../settings/default-model.js';
  import { fetchModelGroups, machineLoadError } from '../../settings/settings-support.js';
  import { t } from '../../shared/i18n.js';
  import ModelSelect from './ModelSelect.svelte';

  let { machineId, machineName, onSaved = () => {} } = $props();

  // Fixed for this form's lifetime; the page remounts it for another machine.
  const target = untrack(() => ({ machineId }));
  const saved = createConfirmedValues((field, value) => saveDefaultModel(field, value, target), {
    machineName: () => machineName,
    onSaved: () => onSaved(),
  });

  let loaded = $state(false);
  let loadError = $state('');
  let modelsError = $state('');
  let modelGroups = $state([]);

  $effect(() => (loadError ? undefined : saved.watch()));

  const level = $derived(saved.values.thinkingLevel || '');
  const levels = $derived([...new Set([...THINKING_LEVELS, 'max', level])].filter(Boolean));

  async function load() {
    loadError = '';
    try {
      saved.load(await fetchDefaultModel(target));
      loaded = true;
    } catch (err) {
      loadError = machineLoadError(machineName, err);
    }
  }

  async function loadModels() {
    modelsError = '';
    try {
      modelGroups = await fetchModelGroups(target);
      if (!modelGroups.length) modelsError = t('machines.status.pi_not_ready');
    } catch (err) {
      modelsError = machineLoadError(machineName, err);
    }
  }

  // Apart from each other: the model list can be slow or missing.
  onMount(() => {
    load();
    loadModels();
  });
</script>

<section class="settings-section" data-default-model-settings>
  <div class="settings-section-title">{t('settings.defaultModel')}</div>
  {#if loadError}
    <div class="settings-row">
      <div class="settings-mcp-status is-error" data-default-model-load-error role="alert">
        {loadError}
      </div>
      <div class="settings-control">
        <button type="button" class="settings-link" onclick={load}>{t('machines.retry')}</button>
      </div>
    </div>
  {:else}
    <div class="settings-row">
      <div class="settings-row-label">
        <span class="name">{t('settings.defaultModel')}</span>
        <span class="hint">{t('settings.defaultModelHint')}</span>
        {#if modelsError}
          <span class="settings-mcp-status is-error" data-default-model-list-error role="status"
            >{modelsError}</span
          >
        {/if}
      </div>
      <div class="settings-control">
        <ModelSelect
          data-default-model
          aria-label={t('settings.defaultModel')}
          disabled={!loaded}
          value={saved.values.model || ''}
          groups={modelGroups}
          emptyLabel={t('settings.piDefault')}
          onChange={(value) => saved.save('model', value)}
        />
      </div>
    </div>
    <div class="settings-row">
      <div class="settings-row-label">
        <span class="name">{t('settings.defaultThinking')}</span>
        <span class="hint">{t('settings.defaultThinkingHint')}</span>
      </div>
      <div class="settings-control">
        <select
          data-default-thinking
          aria-label={t('settings.defaultThinking')}
          disabled={!loaded}
          value={level}
          onchange={(e) => saved.save('thinkingLevel', e.currentTarget.value)}
        >
          <option value="">{t('settings.piDefault')}</option>
          {#each levels as option (option)}<option value={option}>{option}</option>{/each}
        </select>
      </div>
    </div>
    {#if saved.error}
      <div class="settings-row">
        <div class="settings-mcp-status is-error" data-default-model-save-error role="alert">
          {t('settings.machineSaveFailed', { name: machineName, error: saved.error })}
        </div>
      </div>
    {/if}
  {/if}
</section>
