<script>
  import { t } from '../../../shared/i18n.js';
  import { ariaShortcut, shortcutLabel } from '../../../shared/keybindings.js';
  import { icon, Loader, X } from '../../../shared/icons.js';

  let { popover = false, compaction = null } = $props();

  const compacting = $derived(!!compaction?.isCompacting);
  const compactBlocked = $derived(!!compaction?.blockedReason);
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG and rendered session markdown -->

{#if !popover}
  <button
    type="button"
    id="pi-chat-context-usage"
    class="pi-chat-context-usage"
    style="display: none"
    title={t('composer.contextDetails')}
    aria-label={t('composer.contextUsageAria')}
    aria-haspopup="dialog"
    aria-expanded="false"
    aria-controls="pi-chat-context-popover"
  >
    <svg class="pi-context-circle" viewBox="0 0 36 36" aria-hidden="true">
      <path
        class="pi-context-bg"
        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
      />
      <path
        class="pi-context-fill"
        stroke-dasharray="0, 100"
        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
      />
    </svg>
    <span class="pi-context-text">0%</span>
  </button>
{:else}
  <div
    id="pi-chat-context-popover"
    class="pi-chat-context-popover"
    style="display: none;"
    role="dialog"
    aria-labelledby="pi-chat-context-popover-title"
  >
    <div class="pi-popover-arrow"></div>
    <div class="pi-popover-header">
      <span class="pi-popover-title" id="pi-chat-context-popover-title">{t('context.title')}</span>
      <button type="button" class="pi-popover-close" aria-label={t('common.close')}
        >{@html icon(X, { size: 13 })}</button
      >
    </div>
    <div class="pi-popover-body">
      <div class="pi-popover-hero">
        <span class="pi-popover-used">0</span>
        <span class="pi-popover-divider">/</span>
        <span class="pi-popover-limit">128k</span>
      </div>
      <div class="pi-popover-progress-container">
        <div class="pi-popover-progress-bar" style="width: 0%;"></div>
      </div>
      <div class="pi-popover-details">
        <div class="pi-popover-row">
          <span class="pi-row-label">{t('tokens.input')}</span>
          <span class="pi-row-value" id="pi-popover-val-input">0</span>
        </div>
        <div class="pi-popover-row">
          <span class="pi-row-label">{t('tokens.cacheRead')}</span>
          <span class="pi-row-value" id="pi-popover-val-cache-read">0</span>
        </div>
        <div class="pi-popover-row">
          <span class="pi-row-label">{t('tokens.cacheWrite')}</span>
          <span class="pi-row-value" id="pi-popover-val-cache-write">0</span>
        </div>
        <div class="pi-popover-row">
          <span class="pi-row-label">{t('tokens.output')}</span>
          <span class="pi-row-value" id="pi-popover-val-output">0</span>
        </div>
        <div class="pi-popover-separator"></div>
        <div class="pi-popover-row pi-popover-total">
          <span class="pi-row-label">{t('context.total')}</span>
          <span class="pi-row-value" id="pi-popover-val-total">0</span>
        </div>
      </div>
      {#if compaction}
        <!-- aria-disabled, not disabled: the button keeps focus while it is
             busy, and a screen reader can still reach it to hear why. -->
        <button
          type="button"
          id="pi-chat-compact"
          class="pi-popover-compact"
          class:busy={compacting}
          aria-disabled={compactBlocked}
          aria-keyshortcuts={ariaShortcut('compact-context')}
          aria-describedby={compaction.blockedHint ? 'pi-chat-compact-hint' : undefined}
        >
          {#if compacting}{@html icon(Loader, { size: 12, class: 'spinner' })}{/if}
          <span class="pi-popover-compact-label"
            >{compacting ? t('composer.compacting') : t('composer.compact')}</span
          >
          {#if !compacting && !compactBlocked}<kbd class="pi-popover-compact-key" aria-hidden="true"
              >{shortcutLabel('compact-context')}</kbd
            >{/if}
        </button>
        {#if compaction.blockedHint}
          <p id="pi-chat-compact-hint" class="pi-popover-compact-hint">{compaction.blockedHint}</p>
        {/if}
      {/if}
    </div>
  </div>
{/if}
