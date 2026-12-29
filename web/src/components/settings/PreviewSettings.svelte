<script>
  import { onMount } from 'svelte';
  import { t } from '../../shared/i18n.js';
  import { icon, ExternalLink } from '../../shared/icons.js';
  import {
    closeAllPreviews,
    closePreview,
    fetchPreviews,
    openPreview,
    switchPreviews,
  } from '../../settings/previews.js';

  let { onSaved = () => {} } = $props();

  // Apps start and stop without telling pi-web.
  const REFRESH_MS = 5000;

  let current = $state(null);
  let error = $state('');
  let busy = $state(false);
  let port = $state('');
  const errorKeys = {
    off: 'previews.errorOff',
    bad_port: 'previews.errorBadPort',
    own_port: 'previews.errorOwnPort',
    no_port: 'previews.errorNoPort',
    address: 'previews.errorAddress',
  };
  const textOf = (err) =>
    errorKeys[err.code] ? t(errorKeys[err.code], { error: err.message }) : err.message;

  // A list requested before a change must not replace the one after it.
  let changes = 0;

  async function refresh() {
    if (busy || document.hidden) return;
    const before = changes;
    try {
      const loaded = await fetchPreviews();
      if (before === changes) current = loaded;
      if (before === changes && !busy) error = '';
    } catch (err) {
      if (!current) error = textOf(err);
    }
  }

  async function change(request) {
    if (busy) return false;
    busy = true;
    changes++;
    error = '';
    try {
      current = await request();
      onSaved();
      return true;
    } catch (err) {
      error = textOf(err);
      return false;
    } finally {
      changes++;
      busy = false;
    }
  }

  async function toggle(e) {
    const input = e.currentTarget;
    if (!(await change(() => switchPreviews(input.checked)))) input.checked = Boolean(current?.on);
  }

  async function add(e) {
    e.preventDefault();
    if (await change(() => openPreview(Number(port)))) port = '';
  }

  const nameOf = (preview) =>
    preview.title || t('previews.untitled', { port: String(preview.appPort) });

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

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG from icons.js -->
<section class="settings-section settings-previews" data-preview-settings>
  <div class="settings-section-title">{t('previews.title')}</div>
  <div class="settings-row settings-previews-switch">
    <div class="settings-row-label">
      <span class="name">{t('previews.name')}</span>
      <span class="hint">{t('previews.hint')}</span>
      {#if current}
        <span class="hint" data-preview-access
          >{t(current.tailnet ? 'previews.access' : 'previews.localOnly')}</span
        >
      {/if}
    </div>
    <div class="settings-control">
      <label class="settings-toggle"
        ><input
          type="checkbox"
          aria-label={t('previews.name')}
          data-preview-switch
          checked={Boolean(current?.on)}
          disabled={!current || busy}
          onchange={toggle}
        /><span class="slider"></span></label
      >
    </div>
  </div>
  {#if current?.on}
    {#if current.previews.length}
      <div class="settings-row settings-previews-heading">
        <span class="name">{t('previews.openNow')}</span>
        <button
          type="button"
          class="settings-link"
          data-preview-close-all
          disabled={busy}
          onclick={() => change(closeAllPreviews)}>{t('previews.closeAll')}</button
        >
      </div>
    {/if}
    {#each current.previews as preview (preview.appPort)}
      <div class="settings-row settings-preview" data-preview={preview.appPort}>
        <span class="settings-preview-dot" class:running={preview.running} aria-hidden="true"
        ></span>
        <div class="settings-row-label">
          <span class="name" title={nameOf(preview)}>{nameOf(preview)}</span>
          <span class="hint" data-preview-status
            >{t(preview.running ? 'previews.running' : 'previews.stopped', {
              port: String(preview.appPort),
            })}</span
          >
        </div>
        <div class="settings-control settings-mcp-actions">
          {#if preview.url}
            <a
              class="settings-link settings-preview-open"
              href={preview.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t('previews.openNamed', { name: nameOf(preview) })}
              >{t('previews.open')}{@html icon(ExternalLink, { size: 14 })}</a
            >
          {/if}
          <button
            type="button"
            class="settings-link"
            data-preview-close
            aria-label={t('previews.closeNamed', { name: nameOf(preview) })}
            disabled={busy}
            onclick={() => change(() => closePreview(preview.appPort))}
            >{t('previews.close')}</button
          >
        </div>
      </div>
    {:else}
      <div class="settings-row" data-preview-empty>
        <div class="settings-row-label"><span class="hint">{t('previews.empty')}</span></div>
      </div>
    {/each}
    <form class="settings-row settings-preview-add" onsubmit={add}>
      <label for="preview-port">{t('previews.port')}</label>
      <div class="settings-control">
        <input
          id="preview-port"
          type="text"
          inputmode="numeric"
          pattern="[0-9]+"
          maxlength="5"
          autocomplete="off"
          placeholder="5173"
          required
          bind:value={port}
        />
        <button type="submit" class="settings-link" data-preview-add disabled={busy}
          >{t('previews.add')}</button
        >
      </div>
    </form>
  {/if}
  {#if error}
    <div class="settings-row">
      <div class="settings-mcp-status is-error" data-preview-error role="alert">{error}</div>
    </div>
  {/if}
</section>
