<script>
  import { onMount } from 'svelte';
  import { t } from '../../shared/i18n.js';
  import { icon, ExternalLink } from '../../shared/icons.js';
  import { confirmDialog } from '../../shared/confirm-dialog.svelte.js';
  import { pageUrl } from '../../shared/machine.js';
  import {
    changeTelegram,
    fetchTelegram,
    isTelegramProblem,
    personName,
    telegramErrorText,
    telegramStateText,
  } from '../../settings/telegram.js';

  let { onSaved = () => {} } = $props();

  // The connection changes, and the account is paired, without telling the page.
  const REFRESH_MS = 3000;

  let current = $state(null);
  let error = $state('');
  let busy = $state(false);
  let token = $state('');
  let folder = $state('~/pi-telegram');
  let showsTokenForm = $state(false);
  let showsFolderForm = $state(false);
  // Only this page has the code, until it is used.
  let pair = $state(null);
  let now = $state(Date.now());
  // An answer from before a change must not replace the one after it.
  let changes = 0;

  const isPairing = $derived(pair && !current?.owner);
  const isExpired = $derived(pair && now >= Date.parse(pair.until));

  async function refresh() {
    now = Date.now();
    if (busy || document.hidden) return;
    const before = changes;
    try {
      const loaded = await fetchTelegram();
      if (before !== changes) return;
      if (!current) error = '';
      current = loaded;
      if (loaded.owner) pair = null;
    } catch (err) {
      if (!current) error = telegramErrorText(err);
    }
  }

  async function change(action, values) {
    if (busy) return false;
    busy = true;
    changes++;
    error = '';
    try {
      current = await changeTelegram(action, values);
      pair = current.pair ?? null;
      now = Date.now();
      if (action !== 'pair') onSaved();
      return true;
    } catch (err) {
      error = telegramErrorText(err);
      return false;
    } finally {
      changes++;
      busy = false;
    }
  }

  async function connect(e) {
    e.preventDefault();
    if (await change('connect', { token, folder })) {
      token = '';
      showsTokenForm = false;
    }
  }

  async function saveFolder(e) {
    e.preventDefault();
    if (await change('folder', { folder })) showsFolderForm = false;
  }

  async function toggle(e) {
    const input = e.currentTarget;
    if (!(await change('switch', { on: input.checked }))) input.checked = Boolean(current?.on);
  }

  async function unpair() {
    const confirmed = await confirmDialog({
      title: t('telegram.unpairTitle', { name: personName(current.owner) }),
      message: t('telegram.unpairMessage'),
      confirmLabel: t('telegram.unpair'),
      danger: true,
    });
    if (confirmed) await change('unpair');
  }

  async function remove() {
    const confirmed = await confirmDialog({
      title: t('telegram.removeTitle'),
      message: t('telegram.removeMessage'),
      confirmLabel: t('telegram.remove'),
      danger: true,
    });
    if (confirmed && (await change('remove'))) showsTokenForm = showsFolderForm = false;
  }

  function openForm(which) {
    error = '';
    folder = current.folder;
    showsTokenForm = which === 'token';
    showsFolderForm = which === 'folder';
  }

  onMount(() => {
    refresh();
    const timer = setInterval(refresh, REFRESH_MS);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  });
</script>

{#snippet tokenField()}
  <label class="settings-mcp-field">
    <span>{t('telegram.token')}</span>
    <!-- Not a password: a browser would offer to save it. -->
    <input
      type="text"
      class="settings-telegram-token"
      data-telegram-token
      bind:value={token}
      required
      autocapitalize="off"
      autocomplete="off"
      spellcheck="false"
    />
    <span class="hint">{t('telegram.tokenHint')}</span>
  </label>
{/snippet}

{#snippet folderField()}
  <label class="settings-mcp-field">
    <span>{t('telegram.folder')}</span>
    <input
      type="text"
      data-telegram-folder
      bind:value={folder}
      required
      autocapitalize="off"
      autocomplete="off"
      spellcheck="false"
    />
    <span class="hint">{t('telegram.folderHint')}</span>
  </label>
{/snippet}

{#snippet cancelButton()}
  <button
    type="button"
    class="btn-secondary"
    onclick={() => {
      token = error = '';
      showsTokenForm = showsFolderForm = false;
    }}>{t('common.cancel')}</button
  >
{/snippet}

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG from icons.js -->
<section class="settings-section settings-telegram" data-telegram-settings>
  <div class="settings-section-title">{t('telegram.title')}</div>
  {#if current && !current.isSetUp}
    <div class="settings-row settings-row-stacked">
      <p class="settings-telegram-text">{t('telegram.intro')}</p>
      <p class="settings-telegram-text settings-telegram-warning" data-telegram-warning>
        {t('telegram.warning')}
      </p>
      {#if isTelegramProblem(current.state)}
        <div class="settings-mcp-status is-error" data-telegram-state>
          {telegramStateText(current.state)}
        </div>
      {/if}
    </div>
    <form
      class="settings-row settings-row-stacked settings-mcp-form"
      data-telegram-form
      onsubmit={connect}
    >
      <ol class="settings-telegram-steps">
        <li>{t('telegram.stepBot')}</li>
        <li>{t('telegram.stepToken')}</li>
        <li>{t('telegram.stepPair')}</li>
      </ol>
      {@render tokenField()}
      {@render folderField()}
      <div class="settings-custom-languages-actions">
        <button
          type="submit"
          class="btn-primary"
          data-telegram-connect
          disabled={busy || current.state === 'not_here'}
          >{t(busy ? 'telegram.connecting' : 'telegram.connect')}</button
        >
      </div>
    </form>
  {:else if current}
    <div class="settings-row settings-telegram-line">
      <div class="settings-row-label">
        <span class="name">{personName(current.bot)}</span>
        <span
          class="hint"
          class:settings-telegram-problem={isTelegramProblem(current.state)}
          data-telegram-state
          role="status">{telegramStateText(current.state)}</span
        >
      </div>
      <div class="settings-control">
        <label class="settings-toggle"
          ><input
            type="checkbox"
            aria-label={t('telegram.switch', { name: personName(current.bot) })}
            data-telegram-switch
            checked={current.on}
            disabled={busy || current.state === 'not_here'}
            onchange={toggle}
          /><span class="slider"></span></label
        >
      </div>
    </div>

    {#if current.owner}
      <div class="settings-row">
        <div class="settings-row-label">
          <span class="name" data-telegram-owner
            >{t('telegram.owner', { name: personName(current.owner) })}</span
          >
          <span class="hint">{t('telegram.ownerHint')}</span>
        </div>
        <div class="settings-control">
          <button
            type="button"
            class="settings-link"
            data-telegram-unpair
            disabled={busy}
            onclick={unpair}>{t('telegram.unpair')}</button
          >
        </div>
      </div>
    {:else if current.on}
      <div class="settings-row" class:settings-row-stacked={isPairing}>
        <div class="settings-row-label">
          <span class="name">{t('telegram.pairName')}</span>
          <span class="hint">{t(isPairing ? 'telegram.pairSteps' : 'telegram.pairHint')}</span>
        </div>
        {#if isPairing && !isExpired}
          <code class="settings-telegram-code" data-telegram-code>{pair.code}</code>
          <div class="settings-telegram-pair">
            <span class="hint" role="status">{t('telegram.pairWaiting')}</span>
            <a
              class="btn-primary settings-telegram-open"
              data-telegram-link
              href={pair.link}
              target="_blank"
              rel="noopener noreferrer"
              >{t('telegram.pairOpen')}{@html icon(ExternalLink, { size: 14 })}</a
            >
          </div>
        {:else}
          <div class="settings-telegram-pair">
            {#if isPairing}<span class="hint" role="status">{t('telegram.pairExpired')}</span>{/if}
            <button
              type="button"
              class="btn-primary"
              data-telegram-pair
              disabled={busy}
              onclick={() => change('pair')}>{t('telegram.pairStart')}</button
            >
          </div>
        {/if}
      </div>
    {/if}

    {#if showsFolderForm}
      <form class="settings-row settings-row-stacked settings-mcp-form" onsubmit={saveFolder}>
        {@render folderField()}
        <div class="settings-custom-languages-actions">
          {@render cancelButton()}
          <button type="submit" class="btn-primary" data-telegram-save-folder disabled={busy}
            >{t('common.save')}</button
          >
        </div>
      </form>
    {:else}
      <div class="settings-row">
        <div class="settings-row-label">
          <span class="name">{t('telegram.folder')}</span>
          <span class="hint settings-mcp-path">{current.folder}</span>
        </div>
        <div class="settings-control settings-telegram-actions">
          {#if current.session}
            <a
              class="settings-link"
              data-telegram-session
              href={pageUrl(`/session?id=${encodeURIComponent(current.session)}`, '')}
              >{t('telegram.openSession')}</a
            >
          {/if}
          <button
            type="button"
            class="settings-link"
            data-telegram-change-folder
            aria-label={`${t('telegram.change')}: ${t('telegram.folder')}`}
            disabled={busy}
            onclick={() => openForm('folder')}>{t('telegram.change')}</button
          >
        </div>
      </div>
    {/if}

    {#if showsTokenForm}
      <form
        class="settings-row settings-row-stacked settings-mcp-form"
        data-telegram-form
        onsubmit={connect}
      >
        {@render tokenField()}
        <div class="settings-custom-languages-actions">
          {@render cancelButton()}
          <button type="submit" class="btn-primary" data-telegram-connect disabled={busy}
            >{t(busy ? 'telegram.connecting' : 'telegram.connect')}</button
          >
        </div>
      </form>
    {:else}
      <div class="settings-row settings-telegram-actions settings-telegram-last">
        <button
          type="button"
          class="settings-telegram-quiet"
          data-telegram-new-token
          disabled={busy}
          onclick={() => openForm('token')}>{t('telegram.newToken')}</button
        >
        <button
          type="button"
          class="settings-telegram-quiet"
          data-telegram-remove
          disabled={busy}
          onclick={remove}>{t('telegram.remove')}</button
        >
      </div>
    {/if}
  {/if}
  {#if error}
    <div class="settings-row">
      <div class="settings-mcp-status is-error" data-telegram-error role="alert">{error}</div>
    </div>
  {/if}
</section>
