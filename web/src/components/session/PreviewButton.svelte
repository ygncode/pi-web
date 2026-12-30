<script>
  import { tick } from 'svelte';
  // Under pi's answer: opens the app pi showed.
  import { icon, AppWindow } from '../../shared/icons.js';
  import { t } from '../../shared/i18n.js';
  import { viewMachine } from '../../shared/view-machine.svelte.js';
  import { sessionRuntime } from '../../session/session-runtime.js';
  import { previewAvailable } from '../../session/preview/preview-panel.svelte.js';
  import { isAtBottom, scrollToBottom } from '../../session/live/live-scroll.js';
  import { previewName } from '../../settings/previews.js';

  let { appPort, title = '', path = '/' } = $props();
  const machineId = viewMachine();
  const available = $derived(previewAvailable(machineId));
  let wasAvailable = previewAvailable(machineId);

  // The list of previews can come after the page has scrolled to its end.
  $effect.pre(() => {
    if (available && !wasAvailable && isAtBottom()) tick().then(() => scrollToBottom(false));
    wasAvailable = available;
  });
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG from icons.js -->
{#if available}
  <button
    type="button"
    class="preview-button"
    data-preview-button={appPort}
    onclick={() => sessionRuntime.showPreview?.({ appPort, path })}
    >{@html icon(AppWindow, { size: 16 })}<span class="preview-button-name"
      >{previewName({ title, appPort })}</span
    ><span class="preview-button-action">{t('previews.openPreview')}</span></button
  >
{/if}
