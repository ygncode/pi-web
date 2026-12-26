<script>
  import { onMount, untrack } from 'svelte';
  import { t } from '../../shared/i18n.js';
  import { icon, Pencil, Plus, Trash2 } from '../../shared/icons.js';
  import { confirmDialog } from '../../shared/confirm-dialog.svelte.js';
  import { hasSeveralMachines } from '../machines/machine-entries.js';
  import { machineLoadError } from '../../settings/settings-support.js';
  import {
    fetchMcpServers,
    linesToList,
    pairsToText,
    removeMcpServer,
    saveMcpServer,
    setMcpServerEnabled,
    textToPairs,
  } from '../../settings/mcp-servers.js';

  let { machineId = undefined, machineName = '', onSaved = () => {} } = $props();

  // Fixed for this form's lifetime: a prop read after an await could already be
  // the next machine. The page remounts the form for another machine.
  const target = untrack(() => ({ machineId }));
  const namesMachine = $derived(machineName && hasSeveralMachines());

  const exposures = ['codemode', 'deferred', 'direct', 'hidden'];

  let servers = $state([]);
  let configPath = $state('');
  let configError = $state('');
  let loaded = $state(false);
  let error = $state('');
  let busy = $state(false);
  // null = list only; otherwise the form being edited. `original` is the name
  // of the server under edit, or '' while adding one.
  let form = $state(null);

  function applyResponse(data) {
    servers = Array.isArray(data?.servers) ? data.servers : [];
    configPath = data?.path || '';
    configError = data?.configError || '';
  }

  onMount(() => {
    fetchMcpServers(target)
      .then((data) => {
        applyResponse(data);
        loaded = true;
      })
      .catch((err) => {
        error = namesMachine ? machineLoadError(machineName, err) : err.message;
      });
  });

  function openAdd() {
    error = '';
    form = {
      original: '',
      name: '',
      transport: 'stdio',
      command: '',
      args: '',
      env: '',
      cwd: '',
      url: '',
      headers: '',
      description: '',
      exposure: '',
      enabled: true,
      keptFields: [],
    };
  }

  function openEdit(server) {
    error = '';
    form = {
      original: server.name,
      name: server.name,
      transport: server.transport || 'stdio',
      command: server.command,
      args: (server.args || []).join('\n'),
      env: pairsToText(server.env),
      cwd: server.cwd,
      url: server.url,
      headers: pairsToText(server.headers),
      description: server.description,
      exposure: server.exposure,
      enabled: server.enabled,
      keptFields: server.keptFields || [],
    };
  }

  async function mutate(request) {
    if (busy) return false;
    busy = true;
    error = '';
    try {
      applyResponse(await request());
      onSaved();
      return true;
    } catch (err) {
      error = namesMachine
        ? t('settings.machineSaveFailed', { name: machineName, error: err.message })
        : err.message;
      return false;
    } finally {
      busy = false;
    }
  }

  async function submitForm(e) {
    e.preventDefault();
    const stdio = form.transport === 'stdio';
    const parsed = textToPairs(stdio ? form.env : form.headers);
    if (parsed.badLine) {
      error = t('settings.mcpBadPair', { line: parsed.badLine });
      return;
    }
    const server = {
      name: form.name.trim(),
      transport: form.transport,
      description: form.description,
      exposure: form.exposure,
      enabled: form.enabled,
      ...(stdio
        ? { command: form.command, args: linesToList(form.args), env: parsed.pairs, cwd: form.cwd }
        : { url: form.url, headers: parsed.pairs }),
    };
    if (await mutate(() => saveMcpServer(server, { create: !form.original, ...target })))
      form = null;
  }

  async function remove(server) {
    const message = t('settings.mcpConfirmRemoveMessage');
    const confirmed = await confirmDialog({
      title: t('settings.mcpConfirmRemove', { name: server.name }),
      message: namesMachine
        ? `${t('machines.confirmDeleteOn', { name: machineName })} ${message}`
        : message,
      confirmLabel: t('settings.mcpRemove'),
      danger: true,
    });
    if (confirmed) await mutate(() => removeMcpServer(server.name, target));
  }

  function summary(server) {
    if (server.transport === 'http') return server.url;
    if (server.transport === 'stdio') return [server.command, ...(server.args || [])].join(' ');
    return t('settings.mcpIncomplete');
  }
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG from icons.js -->
<section class="settings-section" data-mcp-settings>
  <div class="settings-section-title">{t('settings.mcpServers')}</div>
  <div class="settings-row settings-row-stacked">
    <div class="settings-row-label">
      <span class="hint">{t('settings.mcpIntro')}</span>
      {#if configPath}<span class="hint settings-mcp-path">{configPath}</span>{/if}
      <span class="hint">{t('settings.mcpApplyHint')}</span>
    </div>
    {#if configError}
      <div class="settings-mcp-status is-error" data-mcp-config-error>
        {t('settings.mcpConfigError', { error: configError })}
      </div>
    {/if}
    {#if error}
      <div class="settings-mcp-status is-error" data-mcp-error role="alert">{error}</div>
    {/if}
  </div>

  {#each servers as server (server.name)}
    <div class="settings-row" data-mcp-server={server.name}>
      <div class="settings-row-label settings-mcp-server-label">
        <span class="name"
          >{server.name}<span class="settings-mcp-badge"
            >{server.transport === 'http' ? 'HTTP' : 'stdio'}</span
          ></span
        >
        <span class="hint settings-mcp-summary">{summary(server)}</span>
        {#if server.description}<span class="hint">{server.description}</span>{/if}
      </div>
      <div class="settings-control settings-mcp-actions">
        <label class="settings-toggle" title={t('settings.mcpEnabled')}
          ><input
            type="checkbox"
            aria-label={t('settings.mcpEnabledNamed', { name: server.name })}
            data-mcp-enabled
            checked={server.enabled}
            disabled={busy}
            onchange={(e) => {
              const input = e.currentTarget;
              mutate(() => setMcpServerEnabled(server.name, input.checked, target)).then((ok) => {
                if (!ok) input.checked = server.enabled;
              });
            }}
          /><span class="slider"></span></label
        >
        <button
          type="button"
          class="settings-link"
          data-mcp-edit
          aria-label={t('settings.mcpEditNamed', { name: server.name })}
          title={t('settings.mcpEdit')}
          disabled={busy}
          onclick={() => openEdit(server)}>{@html icon(Pencil, { size: 14 })}</button
        >
        <button
          type="button"
          class="settings-link"
          data-mcp-remove
          aria-label={t('settings.mcpRemoveNamed', { name: server.name })}
          title={t('settings.mcpRemove')}
          disabled={busy}
          onclick={() => remove(server)}>{@html icon(Trash2, { size: 14 })}</button
        >
      </div>
    </div>
  {:else}
    {#if loaded && !configError}
      <div class="settings-row" data-mcp-empty>
        <div class="settings-row-label"><span class="hint">{t('settings.mcpEmpty')}</span></div>
      </div>
    {/if}
  {/each}

  {#if form}
    <form
      class="settings-row settings-row-stacked settings-mcp-form"
      data-mcp-form
      onsubmit={submitForm}
    >
      <div class="settings-row-label">
        <span class="name"
          >{form.original
            ? t('settings.mcpEditTitle', { name: form.original })
            : t('settings.mcpAddTitle')}</span
        >
      </div>
      <label class="settings-mcp-field">
        <span>{t('settings.mcpName')}</span>
        <input
          type="text"
          data-mcp-field="name"
          bind:value={form.name}
          readonly={!!form.original}
          required
          pattern="[A-Za-z0-9_\-]+"
          title={t('settings.mcpNameHint')}
          autocapitalize="off"
          autocomplete="off"
          spellcheck="false"
        />
        <span class="hint">{t('settings.mcpNameHint')}</span>
      </label>
      <label class="settings-mcp-field">
        <span>{t('settings.mcpTransport')}</span>
        <select data-mcp-field="transport" bind:value={form.transport}>
          <option value="stdio">{t('settings.mcpTransportStdio')}</option>
          <option value="http">{t('settings.mcpTransportHttp')}</option>
        </select>
      </label>
      {#if form.transport === 'stdio'}
        <label class="settings-mcp-field">
          <span>{t('settings.mcpCommand')}</span>
          <input
            type="text"
            data-mcp-field="command"
            bind:value={form.command}
            required
            placeholder="npx"
            autocapitalize="off"
            autocomplete="off"
            spellcheck="false"
          />
          <span class="hint">{t('settings.mcpCommandHint')}</span>
        </label>
        <label class="settings-mcp-field">
          <span>{t('settings.mcpArgs')}</span>
          <textarea
            data-mcp-field="args"
            rows="3"
            bind:value={form.args}
            placeholder={'-y\n@modelcontextprotocol/server-filesystem\n.'}
            autocapitalize="off"
            spellcheck="false"
          ></textarea>
          <span class="hint">{t('settings.mcpArgsHint')}</span>
        </label>
        <label class="settings-mcp-field">
          <span>{t('settings.mcpEnv')}</span>
          <textarea
            data-mcp-field="env"
            rows="3"
            bind:value={form.env}
            placeholder={'API_KEY=${MY_API_KEY}'}
            autocapitalize="off"
            spellcheck="false"
          ></textarea>
          <span class="hint">{t('settings.mcpPairsHint')}</span>
        </label>
        <label class="settings-mcp-field">
          <span>{t('settings.mcpCwd')}</span>
          <input
            type="text"
            data-mcp-field="cwd"
            bind:value={form.cwd}
            autocapitalize="off"
            autocomplete="off"
            spellcheck="false"
          />
        </label>
      {:else}
        <label class="settings-mcp-field">
          <span>{t('settings.mcpUrl')}</span>
          <input
            type="url"
            data-mcp-field="url"
            bind:value={form.url}
            required
            placeholder="https://example.com/mcp"
            autocapitalize="off"
            autocomplete="off"
            spellcheck="false"
          />
          <span class="hint">{t('settings.mcpUrlHint')}</span>
        </label>
        <label class="settings-mcp-field">
          <span>{t('settings.mcpHeaders')}</span>
          <textarea
            data-mcp-field="headers"
            rows="3"
            bind:value={form.headers}
            placeholder={'Authorization=Bearer ${MY_TOKEN}'}
            autocapitalize="off"
            spellcheck="false"
          ></textarea>
          <span class="hint">{t('settings.mcpPairsHint')}</span>
        </label>
      {/if}
      <label class="settings-mcp-field">
        <span>{t('settings.mcpDescription')}</span>
        <input type="text" data-mcp-field="description" bind:value={form.description} />
        <span class="hint">{t('settings.mcpDescriptionHint')}</span>
      </label>
      <label class="settings-mcp-field">
        <span>{t('settings.mcpExposure')}</span>
        <select data-mcp-field="exposure" bind:value={form.exposure}>
          <option value="">{t('settings.mcpExposureDefault')}</option>
          {#each exposures as exposure (exposure)}
            <option value={exposure}>{exposure}</option>
          {/each}
        </select>
        <span class="hint">{t('settings.mcpExposureHint')}</span>
      </label>
      {#if form.keptFields.length}
        <div class="hint" data-mcp-kept>
          {t('settings.mcpKeptFields', { fields: form.keptFields.join(', ') })}
        </div>
      {/if}
      <div class="settings-custom-languages-actions">
        <button
          type="button"
          class="btn-secondary"
          data-mcp-cancel
          onclick={() => {
            form = null;
            error = '';
          }}>{t('common.cancel')}</button
        >
        <button type="submit" class="btn-primary" data-mcp-save disabled={busy}
          >{t('common.save')}</button
        >
      </div>
    </form>
  {:else if loaded && !configError}
    <div class="settings-row">
      <div class="settings-row-label"></div>
      <div class="settings-control">
        <button type="button" class="settings-link settings-mcp-add" data-mcp-add onclick={openAdd}
          >{@html icon(Plus, { size: 14 })}<span>{t('settings.mcpAdd')}</span></button
        >
      </div>
    </div>
  {/if}
</section>
