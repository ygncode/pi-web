<script>
  import { icon, ArrowUp, Paperclip, Play, Square } from '../../../shared/icons.js';
  import { t } from '../../../shared/i18n.js';
  import { ChatToolbarState } from './chat-toolbar-state.svelte.js';
  import ContextUsage from './ContextUsage.svelte';

  let { chatAvailable = true, toolbar = new ChatToolbarState(), modelLabel = '' } = $props();

  const statusText = $derived(
    toolbar.statusText || (chatAvailable ? t('composer.idle') : t('composer.unavailable')),
  );
  const showStop = $derived((toolbar.isRunning || toolbar.isCommandRunning) && !toolbar.hasDraft);
  const sendLabel = $derived.by(() => {
    if (toolbar.commandDraft) return t('command.run');
    return toolbar.isRunning ? t('composer.queueHint') : t('composer.send');
  });
  const stopLabel = $derived.by(() => {
    if (toolbar.externalRun) return t('composer.cancelExternalRun');
    if (toolbar.isCommandRunning) return t('command.stop');
    if (toolbar.isCompacting) return t('composer.cancelCompaction');
    return t('composer.cancelRunning');
  });
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG and rendered session markdown -->

<div class="pi-chat-toolbar">
  <div class="pi-chat-toolbar-left">
    <button
      type="button"
      id="pi-chat-attach"
      class="pi-chat-icon-button pi-chat-photo-button"
      title={t('composer.attachPhotos')}
      aria-label={t('composer.attachPhotos')}
      disabled={!chatAvailable}>{@html icon(Paperclip, { size: 15 })}</button
    >
    <span id="pi-chat-status" class="pi-chat-status {toolbar.statusClass}">{statusText}</span>
    <button
      type="button"
      id="pi-chat-thinking-label"
      class="pi-chat-thinking-label {toolbar.thinkingLevel
        ? 'thinking-' + toolbar.thinkingLevel
        : ''}"
      style:display={toolbar.thinkingLevel ? '' : 'none'}
      title={t('composer.switchEffort')}
      disabled={!chatAvailable}>{toolbar.thinkingLevel}</button
    >
    <button
      type="button"
      id="pi-chat-model-label"
      class="pi-chat-model-label"
      title={t('composer.switchModel')}
      style:display={chatAvailable ? '' : 'none'}
      disabled={!chatAvailable}
      >{toolbar.modelLabel || modelLabel || t('composer.modelPlaceholder')}</button
    >
    <ContextUsage />
  </div>
  <div class="actions">
    <button
      type="button"
      id="pi-chat-cancel"
      class="pi-chat-action pi-chat-cancel"
      style:display={showStop ? '' : 'none'}
      title={stopLabel}
      aria-label={stopLabel}
      disabled={toolbar.statusText === 'cancelling' || !chatAvailable}
      >{@html icon(Square, { size: 10, strokeWidth: 3 })}</button
    >
    <button
      type="submit"
      id="pi-chat-send"
      class="pi-chat-action pi-chat-send"
      style:display={showStop ? 'none' : ''}
      title={sendLabel}
      aria-label={sendLabel}
      disabled>{@html icon(toolbar.commandDraft ? Play : ArrowUp, { size: 18 })}</button
    >
  </div>
</div>
