<script>
  import { untrack } from 'svelte';
  import { t } from '../../shared/i18n.js';
  import {
    endPreview,
    loadAgain,
    previewOnScreen,
    previewPanel,
    refreshPreviews,
    showApp,
    stopGrabbing,
  } from '../../session/preview/preview-panel.svelte.js';
  import { previewErrorText, previewName } from '../../settings/previews.js';
  import { keepKeyboard } from '../../session/preview/keep-keyboard.js';
  import PreviewBar from './PreviewBar.svelte';

  // `active` is false while another tab hides the panel. The app stays loaded.
  // `alone` is true in the sheet, which covers everything else.
  let { sessionId = '', active = true, alone = false, showBar = true, onAsk = () => {} } = $props();

  // Apps start and stop without telling pi-web.
  const REFRESH_MS = 3000;

  const shown = $derived(previewOnScreen(previewPanel, sessionId));
  const name = $derived(shown ? previewName(shown) : '');
  const isGrabbing = $derived(previewPanel.grabbing.includes(shown?.appPort));
  const frameUrl = $derived(
    shown?.running && shown.url && !isGrabbing
      ? `/preview-frame?${new URLSearchParams({ port: String(shown.appPort), path: previewPanel.path })}`
      : '',
  );
  const frameKey = $derived(`${frameUrl} ${previewPanel.loads}`);
  let loadedKey = $state('');
  let port = $state('');
  let busy = $state(false);

  $effect(() => {
    if (!active) return undefined;
    const refresh = () => {
      if (!document.hidden) refreshPreviews();
    };
    refresh();
    const timer = setInterval(refresh, REFRESH_MS);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  });

  const guard = (iframe) => {
    // Not tracked: the list is refreshed all the time, and the guard would start anew.
    const { appPort } = untrack(() => shown);
    return keepKeyboard(iframe, {
      mayEnter: () => active,
      isAlone: () => alone,
      onGrabbing: () => stopGrabbing(appPort),
    });
  };

  async function add(event) {
    event.preventDefault();
    busy = true;
    await showApp(Number(port), { sessionId });
    busy = false;
    if (!previewPanel.error) port = '';
  }
</script>

<div class="preview-panel">
  {#if showBar}<PreviewBar {sessionId} />{/if}
  {#if frameUrl}
    <div class="preview-app">
      {#key frameKey}
        <iframe
          {@attach guard}
          title={name}
          src={frameUrl}
          class:loaded={loadedKey === frameKey}
          onload={() => (loadedKey = frameKey)}
        ></iframe>
      {/key}
      {#if loadedKey !== frameKey}
        <p class="preview-loading" role="status">{t('previews.loading', { name })}</p>
      {/if}
    </div>
  {:else if shown}
    <div class="preview-message" data-preview-stopped>
      {#if shown.running && isGrabbing}
        <p role="status">{t('previews.grabbing', { name })}</p>
        <button
          type="button"
          class="btn-primary"
          data-preview-show-again
          onclick={() => loadAgain(shown.appPort)}>{t('previews.showAgain')}</button
        >
      {:else if shown.running}
        <p>{t('previews.localOnly')}</p>
      {:else}
        <h3>{t('previews.stoppedTitle', { name })}</h3>
        <p>{t('previews.stoppedText', { port: String(shown.appPort) })}</p>
        <button
          type="button"
          class="btn-primary"
          onclick={() => onAsk(t('previews.askText', { port: String(shown.appPort) }))}
          >{t('previews.ask')}</button
        >
      {/if}
      <button type="button" class="preview-end" onclick={() => endPreview(shown.appPort)}
        >{t('previews.end')}</button
      >
    </div>
  {:else}
    <form class="preview-message" onsubmit={add}>
      <h3>{t('previews.emptyTitle')}</h3>
      <p>{t('previews.empty')}</p>
      <div class="preview-port">
        <input
          type="text"
          inputmode="numeric"
          pattern="[0-9]+"
          maxlength="5"
          autocomplete="off"
          placeholder="5173"
          aria-label={t('previews.port')}
          required
          bind:value={port}
        />
        <button type="submit" class="btn-primary" disabled={busy}>{t('previews.open')}</button>
      </div>
    </form>
  {/if}
  {#if previewPanel.error}
    <p class="preview-error" role="alert">{previewErrorText(previewPanel.error)}</p>
  {/if}
</div>
