<script>
  // Which app is on screen, and what can be done with it. It is a bar above the
  // app on desktop and part of the sheet's header on the mobile layout.
  import { t } from '../../shared/i18n.js';
  import { icon, ChevronDown, ExternalLink, RefreshCw } from '../../shared/icons.js';
  import {
    choosePreview,
    endPreview,
    loadAgain,
    previewOnScreen,
    previewPanel,
  } from '../../session/preview/preview-panel.svelte.js';
  import { previewName } from '../../settings/previews.js';

  // Beside the sheet's own close button, another one would be mistaken for it.
  let { sessionId = '', canClose = true } = $props();
  const shown = $derived(previewOnScreen(previewPanel, sessionId));
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG from icons.js -->
{#if previewPanel.list.length}
  <div class="preview-bar">
    <div class="preview-choice">
      <select
        aria-label={t('previews.choose')}
        value={String(shown?.appPort ?? 0)}
        onchange={(event) => choosePreview(Number(event.currentTarget.value))}
      >
        {#each previewPanel.list as preview (preview.appPort)}
          <option value={String(preview.appPort)}>{previewName(preview)}</option>
        {/each}
        <option value="0">{t('previews.another')}</option>
      </select>{@html icon(ChevronDown, { size: 16 })}
    </div>
    {#if shown}
      <button
        type="button"
        class="preview-action"
        title={t('previews.reload')}
        aria-label={t('previews.reload')}
        data-preview-reload
        onclick={() => loadAgain(shown.appPort)}>{@html icon(RefreshCw, { size: 16 })}</button
      >
      {#if shown.url}
        <a
          class="preview-action"
          href={shown.url}
          target="_blank"
          rel="noopener noreferrer"
          title={t('previews.newTab')}
          aria-label={t('previews.newTab')}>{@html icon(ExternalLink, { size: 16 })}</a
        >
      {/if}
      {#if canClose}
        <button
          type="button"
          class="preview-action"
          title={t('previews.end')}
          aria-label={t('previews.end')}
          data-preview-end
          onclick={() => endPreview(shown.appPort)}>{t('previews.close')}</button
        >
      {/if}
    {/if}
  </div>
{/if}
