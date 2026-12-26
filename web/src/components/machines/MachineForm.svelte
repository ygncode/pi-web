<script>
  // Adds a machine, or edits `machine` when it has an id. Always talks to the
  // hub, also while viewing another machine. Used by Settings and by the sheet
  // the machine menu opens.
  import { untrack } from 'svelte';
  import { postJSON } from '../../shared/api.js';
  import { t } from '../../shared/i18n.js';
  import { machineStatusLabel } from './machine-entries.js';

  let { machine = {}, title = '', busy = $bindable(false), onSaved, onCancel } = $props();

  const saved = untrack(() => machine);
  let name = $state(saved.name || '');
  let url = $state(saved.url || '');
  // Tokens are write-only, so it starts empty.
  let token = $state('');
  let error = $state('');
  let testing = $state(false);
  let testResult = $state(null);
  // The saved token only works for the saved URL.
  const usesSavedToken = $derived(!!saved.id && url.trim() === saved.url);
  // Raised whenever the form changes, so a slow test never reports on a URL or
  // token that has since been edited.
  let formRevision = 0;

  function resetTest() {
    formRevision++;
    testing = false;
    testResult = null;
  }

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const body = { url: url.trim() };
    if (name.trim()) body.name = name.trim();
    if (saved.id) body.id = saved.id;
    if (token.trim()) body.token = token.trim();
    busy = true;
    error = '';
    try {
      await postJSON('/api/machines', body);
    } catch (err) {
      error = t('machines.saveFailed', { error: err.message });
      return;
    } finally {
      busy = false;
    }
    onSaved();
  }

  async function testConnection() {
    resetTest();
    const revision = formRevision;
    testing = true;
    let result;
    try {
      result = await postJSON('/api/machines/test', { url: url.trim(), token: token.trim() });
    } catch (err) {
      result = { error: err.message };
    }
    if (revision !== formRevision) return;
    testing = false;
    testResult = result;
  }
</script>

<form
  class="settings-row settings-row-stacked settings-mcp-form"
  data-machine-form
  onsubmit={submit}
>
  {#if title}<div class="settings-row-label"><span class="name">{title}</span></div>{/if}
  <label class="settings-mcp-field">
    <span>{t('machines.url')}</span>
    <input
      type="url"
      data-machine-field="url"
      bind:value={url}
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
      bind:value={token}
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
      bind:value={name}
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
  {#if error}
    <div class="settings-mcp-status is-error" data-machine-error role="alert">{error}</div>
  {/if}
  <div class="settings-custom-languages-actions">
    <button
      type="button"
      class="btn-secondary"
      data-machine-test
      disabled={testing || !url.trim() || !(usesSavedToken || token.trim())}
      onclick={testConnection}>{t(testing ? 'machines.testing' : 'machines.test')}</button
    >
    <button type="button" class="btn-secondary" data-machine-cancel onclick={onCancel}
      >{t('common.cancel')}</button
    >
    <button type="submit" class="btn-primary" data-machine-save disabled={busy}
      >{t('common.save')}</button
    >
  </div>
</form>
