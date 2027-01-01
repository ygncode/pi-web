<script>
  // The texts that sessions of a swarm get, see internal/server/swarm_rules.go.
  import { onMount } from 'svelte';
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
  let saved = $state.raw(null);
  let text = $state({});
  let error = $state('');
  let saving = $state(false);

  function show(rules) {
    saved = rules;
    text = { lead: rules.lead, node: rules.node };
  }

  async function load() {
    error = '';
    try {
      show(await getJSON(url));
    } catch (err) {
      error = machineLoadError(machineName, err);
    }
  }

  async function save(key) {
    saving = true;
    error = '';
    try {
      const rules = await postJSON(url, { [key]: text[key] });
      saved = rules;
      text[key] = rules[key];
      onSaved();
    } catch (err) {
      error = t('settings.machineSaveFailed', { name: machineName, error: err.message });
    } finally {
      saving = false;
    }
  }

  onMount(load);
</script>

<section class="settings-section">
  <div class="settings-section-title">{t('swarm.title')}</div>
  {#if error}<p class="settings-mcp-status is-error" role="alert">{error}</p>{/if}
  {#if saved}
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
