<script module>
  // Texts that were not saved when the section was left, by machine.
  const unsaved = {};
</script>

<script>
  // The texts that sessions of a swarm get, see internal/server/swarm_rules.go.
  import { onDestroy, onMount } from 'svelte';
  import { getJSON, postJSON } from '../../shared/api.js';
  import { t } from '../../shared/i18n.js';
  import { apiUrl } from '../../shared/machine.js';
  import { machineLoadError } from '../../settings/settings-support.js';

  let { machineId, machineName, onSaved = () => {} } = $props();

  const url = apiUrl('/api/swarm-rules', machineId);
  const fields = [
    { key: 'lead', label: 'swarm.rulesLead', hint: 'swarm.rulesLeadHint' },
    { key: 'node', label: 'swarm.rulesNode', hint: 'swarm.rulesNodeHint' },
  ];
  const limitFields = [
    { key: 'running', label: 'swarm.limitRunning', step: 1 },
    { key: 'memoryGB', label: 'swarm.limitMemory', step: 'any' },
    { key: 'diskGB', label: 'swarm.limitDisk', step: 'any' },
    { key: 'load', label: 'swarm.limitLoad', step: 'any' },
  ];
  let saved = $state.raw(null);
  let limits = $state({});
  let text = $state({});
  let error = $state('');
  let saving = $state(false);

  function show(rules) {
    saved = rules;
    text = { lead: rules.lead, node: rules.node, ...unsaved[machineId] };
    limits = { ...rules.limits };
  }

  async function load() {
    error = '';
    try {
      show(await getJSON(url));
    } catch (err) {
      error = machineLoadError(machineName, err);
    }
  }

  const isChanged = (key) => !!saved && text[key] !== saved[key];

  function save(key) {
    const sent = text[key];
    send({ [key]: sent }, (rules) => {
      if (text[key] === sent) text[key] = rules[key]; // else he has typed on
    });
  }

  function saveLimit(event, key) {
    const { valueAsNumber, validity } = event.currentTarget;
    // An empty or wrong field keeps what is saved.
    if (!validity.valid || Number.isNaN(valueAsNumber)) {
      event.currentTarget.value = saved.limits[key];
      return;
    }
    // Only this one: the answer to the change before may not be here yet.
    send({ limits: { [key]: valueAsNumber } }, (rules) => {
      limits[key] = rules.limits[key];
    });
  }

  async function send(change, show) {
    saving = true;
    error = '';
    try {
      const rules = await postJSON(url, change);
      saved = rules;
      show(rules);
      onSaved();
    } catch (err) {
      error = t('settings.machineSaveFailed', { name: machineName, error: err.message });
    } finally {
      saving = false;
    }
  }

  onMount(load);
  onDestroy(() => {
    const left = fields.filter(({ key }) => isChanged(key)).map(({ key }) => [key, text[key]]);
    if (left.length > 0) unsaved[machineId] = Object.fromEntries(left);
    else if (saved) delete unsaved[machineId];
  });

  function onBeforeUnload(event) {
    if (fields.some(({ key }) => isChanged(key))) event.preventDefault();
  }
</script>

<svelte:window onbeforeunload={onBeforeUnload} />

<section class="settings-section">
  <div class="settings-section-title">{t('swarm.title')}</div>
  {#if error}<p class="settings-mcp-status is-error" role="alert">{error}</p>{/if}
  {#if saved}
    {#if saved.limits}
      <div class="swarm-rules-field">
        <strong>{t('swarm.limits')}</strong>
        <p>{t('swarm.limitsHint')}</p>
      </div>
      {#each limitFields as { key, label, step } (key)}
        <label class="settings-row swarm-limit-row">
          <span class="settings-row-label"><span class="name">{t(label)}</span></span>
          <input
            type="number"
            class="swarm-limit"
            min="0"
            max="1000"
            {step}
            value={limits[key]}
            onchange={(event) => saveLimit(event, key)}
          />
        </label>
      {/each}
    {/if}
    {#each fields as { key, label, hint } (key)}
      <div class="swarm-rules-field">
        <label for={`swarm-rules-${key}`}>{t(label)}</label>
        <p id={`swarm-rules-${key}-hint`}>{t(hint)}</p>
        <textarea
          id={`swarm-rules-${key}`}
          aria-describedby={`swarm-rules-${key}-hint`}
          rows="12"
          maxlength="8000"
          spellcheck="false"
          bind:value={text[key]}
        ></textarea>
        <div class="swarm-rules-actions">
          <button
            type="button"
            class="settings-link"
            disabled={saving || !text[key].trim() || text[key] === saved[key]}
            onclick={() => save(key)}>{t('common.save')}</button
          >
          {#if text[key] !== saved.original[key]}
            <button
              type="button"
              class="settings-link"
              disabled={saving}
              onclick={() => (text[key] = saved.original[key])}>{t('swarm.rulesOriginal')}</button
            >
          {/if}
        </div>
      </div>
    {/each}
    <p class="swarm-rules-note">
      {t('swarm.rulesWords', { names: '{max_sessions}, {max_report_runs}, {swarm}, {parent}' })}
    </p>
  {:else if error}
    <button type="button" class="settings-link" onclick={load}>{t('machines.retry')}</button>
  {/if}
</section>
