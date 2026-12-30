<script>
  import { onMount } from 'svelte';
  import {
    icon,
    ArrowUp,
    Play,
    Pause,
    X,
    CornerDownRight,
    Layers,
    Image,
  } from '../../../shared/icons.js';
  import { t } from '../../../shared/i18n.js';

  let { store } = $props();

  // Hide the whole panel when there are no items, so the composer collapses
  // back to its normal height.
  const visible = $derived(!store.isEmpty);
  const queuedCount = $derived(store.queuedCount);
  const steerCount = $derived(store.steerCount);
  // Messages that Stop took back never leave by themselves.
  const onlyStopped = $derived(
    queuedCount > 0 && store.items.every((item) => item.kind !== 'queued' || item.stopped),
  );

  const statusLabel = $derived(
    store.paused ? t('composer.queuePaused') : t('composer.queueActive'),
  );
  const countLabel = $derived(formatCount(queuedCount, steerCount));
  const activeDescendantId = $derived(
    store.focusIndex >= 0 && store.focusIndex < store.items.length
      ? `pi-queue-item-${store.items[store.focusIndex].id}`
      : '',
  );

  function formatCount(queued, steers) {
    if (queued === 0 && steers === 0) return '';
    if (queued === 0) return `${steers} ${t('composer.queueSteeringCount')}`;
    if (steers === 0) return `${queued} ${t('composer.queueQueuedCount')}`;
    return `${queued} ${t('composer.queueQueuedCount')} · ${steers} ${t('composer.queueSteeringCount')}`;
  }

  function chipText(item) {
    const raw = (item.displayText || item.text || '').trim();
    if (raw || item.imageCount > 0) return raw;
    return t('composer.attachmentText');
  }

  function onResume() {
    store.actions.resume?.();
  }

  function onPause() {
    store.actions.pause?.();
  }

  // The row the user went to himself, by key or click.
  let chosenId = null;
  function rememberChoice() {
    chosenId = store.focusedItem()?.id ?? null;
  }

  function onItemClick(index) {
    store.setFocusIndex(index);
    rememberChoice();
  }

  function onDelete(item) {
    store.removeById(item.id);
  }

  // Document-level keyboard routing so the shortcuts work from anywhere on the
  // page, without forcing the user to first click the panel.
  //
  // Rule: shortcuts only fire when the textarea is empty (or the focus is not
  // inside any editable field). Once the user starts typing, every key — arrows,
  // backspace, enter, the letter "E" — goes to the textarea unmolested.
  function isEditableTarget(target) {
    if (!target) return false;
    const tag = target.tagName;
    if (tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'SELECT') return true;
    return !!target.isContentEditable;
  }

  // A focused button or link, or anything inside an open dialog, has its own
  // meaning for Enter, Escape and the rest. Without this, Enter on a focused
  // button elsewhere on the page sent the selected queued message instead of
  // pressing the button, and Escape never reached the dialog.
  function belongsToAnotherControl(target) {
    return !!target?.closest?.('button, a[href], [role="dialog"]');
  }

  function shouldHandleShortcut(target, key) {
    if (belongsToAnotherControl(target)) return false;
    if (key === 'Escape') return true;
    const composer = document.getElementById('pi-chat-composer');
    if (target && composer?.contains(target) && target.id === 'pi-chat-message') {
      // Inside the textarea: allow navigation/action keys only when empty.
      return target.value === '';
    }
    // Other focusable inputs (e.g. search) — don't hijack.
    return !isEditableTarget(target);
  }

  function onDocumentKeydown(event) {
    if (!visible) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    const known =
      key === 'ArrowUp' ||
      key === 'ArrowDown' ||
      key === 'Backspace' ||
      key === 'Delete' ||
      key === 'Enter' ||
      key === 'Escape' ||
      key === 'e' ||
      key === 'E';
    if (!known) return;
    if (!shouldHandleShortcut(event.target, key)) return;

    if (key === 'ArrowDown') {
      event.preventDefault();
      event.stopImmediatePropagation();
      store.focusDown();
      rememberChoice();
      return;
    }
    if (key === 'ArrowUp') {
      event.preventDefault();
      event.stopImmediatePropagation();
      store.focusUp();
      rememberChoice();
      return;
    }
    if (key === 'Escape') {
      event.preventDefault();
      event.stopImmediatePropagation();
      store.setFocusIndex(-1);
      const textarea = document.getElementById('pi-chat-message');
      textarea?.focus?.();
      return;
    }
    const focused = store.focusedItem();
    if (!focused) return;
    if (key === 'Backspace' || key === 'Delete') {
      event.preventDefault();
      event.stopImmediatePropagation();
      store.removeById(focused.id);
      return;
    }
    if (key === 'Enter') {
      event.preventDefault();
      event.stopImmediatePropagation();
      // One press sends one message: a held Enter must not empty the queue.
      if (focused.kind === 'queued' && !event.repeat) store.actions.sendNow?.(focused.id);
      return;
    }
    if (key === 'e' || key === 'E') {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (focused.kind === 'queued') store.actions.edit?.(focused.id);
    }
  }

  // Auto-focus the head row only on the 0 → N transition so the user can hit
  // ↑↓⌫↩E immediately without an arrow press first. After Esc clears the
  // focus (sets focusIndex to -1) we don't snap back to 0 — the user
  // explicitly left the panel.
  let lastItemCount = 0;
  $effect(() => {
    const count = store.items.length;
    if (count > 0 && lastItemCount === 0 && store.focusIndex < 0) {
      store.setFocusIndex(0);
    }
    lastItemCount = count;
    // Enter would send it and Backspace delete it, for a user who only sees the box.
    const focused = store.focusedItem();
    if (focused?.stopped && focused.id !== chosenId) store.setFocusIndex(-1);
  });

  onMount(() => {
    // capture: true beats textarea-controls.js's own keydown handler, which
    // would otherwise turn Enter into a form-submit before we see it.
    document.addEventListener('keydown', onDocumentKeydown, true);
    return () => document.removeEventListener('keydown', onDocumentKeydown, true);
  });
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG -->
{#if visible}
  <section
    class="pi-queue-panel"
    class:pi-queue-panel--paused={store.paused}
    aria-label={t('composer.queueAria')}
  >
    <header class="pi-queue-header">
      <div class="pi-queue-status">
        <span class="pi-queue-status-label">{statusLabel}</span>
        {#if countLabel}<span class="pi-queue-status-count"> · {countLabel}</span>{/if}
        {#if store.persistsLocally && !onlyStopped}
          <span
            class="pi-queue-status-saved"
            title={t('composer.queueSavedLocallyHint')}
            aria-label={t('composer.queueSavedLocallyHint')}
          >
            · {t('composer.queueSavedLocally')}</span
          >
        {/if}
      </div>
      <div class="pi-queue-header-actions">
        {#if store.paused}
          <button
            type="button"
            class="pi-queue-toggle pi-queue-toggle--resume"
            onclick={onResume}
            title={t('composer.queueResumeHint')}
          >
            {@html icon(Play, { size: 13 })}<span>{t('composer.resume')}</span>
          </button>
        {:else if !onlyStopped}
          <button
            type="button"
            class="pi-queue-toggle"
            onclick={onPause}
            title={t('composer.queuePauseHint')}
          >
            {@html icon(Pause, { size: 13 })}<span>{t('composer.pause')}</span>
          </button>
        {/if}
      </div>
    </header>

    <ul
      class="pi-queue-list"
      role="listbox"
      tabindex="-1"
      aria-label={t('composer.queueAria')}
      aria-activedescendant={activeDescendantId || undefined}
    >
      {#each store.items as item, i (item.id)}
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <!-- Keyboard navigation is handled at the document level. -->
        <li
          id={`pi-queue-item-${item.id}`}
          class="pi-queue-item"
          class:pi-queue-item--focused={store.focusIndex === i}
          class:pi-queue-item--steer={item.kind === 'steer'}
          role="option"
          aria-selected={store.focusIndex === i}
          onclick={() => onItemClick(i)}
          onmousedown={(event) => event.preventDefault()}
        >
          <span class="pi-queue-item-icon" aria-hidden="true">
            {@html icon(item.kind === 'steer' ? CornerDownRight : Layers, { size: 12 })}
          </span>
          <span class="pi-queue-item-text"
            >{chipText(item)}{#if item.unsure}<small class="pi-queue-item-warning"
                >{t('command.mayHaveRun')}</small
              >{/if}</span
          >
          {#if item.imageCount > 0}
            <span
              class="pi-queue-item-images"
              title={t('composer.queueImageCount', { count: item.imageCount })}
              aria-label={t('composer.queueImageCount', { count: item.imageCount })}
            >
              {@html icon(Image, { size: 12 })}<span>{item.imageCount}</span>
            </span>
          {/if}
          {#if item.kind === 'steer'}
            <span class="pi-queue-item-tag">{t('composer.steerTag')}</span>
          {:else if item.stopped}
            <span class="pi-queue-item-tag">{t('command.stopped')}</span>
          {/if}
          {#if item.kind === 'queued'}
            <button
              type="button"
              class="pi-queue-item-action pi-queue-item-send"
              title={t('composer.queueSendNow')}
              aria-label={t('composer.queueSendNow')}
              onclick={(event) => {
                event.stopPropagation();
                store.actions.sendNow?.(item.id);
              }}
            >
              {@html icon(ArrowUp, { size: 12 })}
            </button>
          {/if}
          <button
            type="button"
            class="pi-queue-item-action pi-queue-item-remove"
            aria-label={t('composer.removeQueued')}
            onclick={(event) => {
              event.stopPropagation();
              onDelete(item);
            }}
          >
            {@html icon(X, { size: 12 })}
          </button>
        </li>
      {/each}
    </ul>

    <footer class="pi-queue-shortcuts" aria-hidden="true">
      <span class="pi-queue-shortcut"><kbd>↑↓</kbd>{t('composer.queueNavigate')}</span>
      <span class="pi-queue-shortcut"><kbd>E</kbd>{t('composer.queueEdit')}</span>
      <span class="pi-queue-shortcut"><kbd>⌫</kbd>{t('composer.queueDelete')}</span>
      <span class="pi-queue-shortcut"><kbd>↩</kbd>{t('composer.queueSendNow')}</span>
      <span class="pi-queue-shortcut pi-queue-shortcut--right"
        ><kbd>Esc</kbd>{t('composer.queueExit')}</span
      >
    </footer>
  </section>
{/if}
