<script>
  // Reusable full-screen sheet: a centered dialog on desktop, a fullscreen
  // bottom-sheet on mobile (≤ 900px). Svelte port of the former
  // live/full-screen-sheet.js (showSheet) — same markup/classes/behavior:
  // scroll-lock (ref-counted), focus trap, Escape/backdrop close, and a
  // synthetic history entry on mobile so the back gesture closes the sheet.
  // The mobile header is a plain title and a close-X in every sheet; showBack
  // and showClose only choose what the desktop dialog shows.
  //
  // Driven by a single bindable `open`; internal triggers (Escape, backdrop,
  // back/close buttons, mobile popstate) set `open = false` and an $effect runs
  // the open/close side effects. Body content is provided as the default snippet.
  import { onMount, tick } from 'svelte';
  import { icon, X } from '../../shared/icons.js';
  import { t } from '../../shared/i18n.js';

  let {
    open = $bindable(false),
    title = '',
    showBack = true,
    showClose = true,
    closeOnEscape = true,
    closeOnBackdrop = true,
    // While true nothing closes the sheet, also not the back gesture.
    locked = false,
    onClose = null,
    // The back gesture on mobile asks this first. Return true if it went back
    // inside the sheet, which then stays open.
    onBack = null,
    // Per-modal styling hooks (the former showSheet consumers tagged the
    // backdrop/panel/body with their own classes for CSS).
    backdropClass = '',
    panelClass = '',
    bodyClass = '',
    children,
    // Without it the content has its own bar and close button.
    showHeader = true,
    // Controls in the header, before the close button.
    headerExtra = null,
  } = $props();

  const SHEET_BREAKPOINT = 900;
  const REMOVE_DELAY = 300; // must match the CSS transition duration

  let mounted = $state(false); // DOM presence (stays true through the close anim)
  let shown = $state(false); // toggles the `.open` class for the CSS transition
  let mobile = $state(false);
  let backdropEl = $state(null);
  let panelEl = $state(null);

  let previousActive = null;
  let removeTimer = null;
  let popHandler = null;
  let historyMarker = '';
  let skipHistoryOnce = false;

  function close() {
    if (!locked) open = false;
  }

  // Backdrop click-to-close, attached imperatively (not inline onclick) to match
  // the codebase's delegated-listener convention and avoid an a11y lint on a
  // non-interactive element — Escape (onKey) is the keyboard equivalent.
  function onBackdrop(e) {
    if (closeOnBackdrop && e.target === backdropEl) close();
  }

  function isMobile() {
    return (
      typeof window.matchMedia === 'function' &&
      window.matchMedia(`(max-width: ${SHEET_BREAKPOINT}px)`).matches
    );
  }

  let scrollLocked = false;

  // Ref-counted page-scroll lock so nested/stacked sheets don't unlock early.
  function lockScroll() {
    if (scrollLocked) return;
    scrollLocked = true;
    const body = document.body;
    const count = Number(body.dataset.piSheetCount || '0') + 1;
    body.dataset.piSheetCount = String(count);
    body.classList.add('pi-sheet-open');
  }
  function unlockScroll() {
    if (!scrollLocked) return;
    scrollLocked = false;
    const body = document.body;
    const count = Math.max(0, Number(body.dataset.piSheetCount || '0') - 1);
    if (count === 0) {
      delete body.dataset.piSheetCount;
      body.classList.remove('pi-sheet-open');
    } else {
      body.dataset.piSheetCount = String(count);
    }
  }

  function getFocusable(container) {
    if (!container) return [];
    return Array.from(
      container.querySelectorAll(
        'button:not([disabled]):not([hidden]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    );
  }

  // Dialogs that can open on top of a sheet close themselves; the focus stays in them.
  const DIALOG_ON_TOP =
    '.image-modal.open, .label-modal-backdrop, .annotation-note-modal:not([hidden])';

  function onKey(e) {
    if (e.defaultPrevented) return;
    const dialogOnTop = document.querySelector(DIALOG_ON_TOP);
    if (closeOnEscape && !dialogOnTop && e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close();
      return;
    }
    if (e.key !== 'Tab') return;
    const container = dialogOnTop || panelEl;
    const focusables = getFocusable(container);
    if (focusables.length === 0) {
      e.preventDefault();
      return;
    }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey) {
      if (document.activeElement === first || !container.contains(document.activeElement)) {
        e.preventDefault();
        last.focus();
      }
    } else if (document.activeElement === last || !container.contains(document.activeElement)) {
      e.preventDefault();
      first.focus();
    }
  }

  function pushHistoryEntry() {
    const cur =
      window.history.state && typeof window.history.state === 'object' ? window.history.state : {};
    try {
      window.history.pushState({ ...cur, __piSheet: historyMarker }, '', window.location?.href);
    } catch {
      /* ignore */
    }
  }

  // A page in an iframe adds its own entries to the history, and history.back()
  // would only undo the last of them. The Navigation API counts this page's alone.
  function leaveHistoryEntry() {
    try {
      if (!window.navigation?.canGoBack) return window.history.back();
      const { committed, finished } = window.navigation.back();
      for (const step of [committed, finished]) step?.catch(() => {});
    } catch {
      /* ignore */
    }
  }

  async function doOpen() {
    mounted = true;
    shown = false;
    mobile = isMobile();
    previousActive = document.activeElement;
    lockScroll();
    document.addEventListener('keydown', onKey);

    if (mobile && window.history && typeof window.history.pushState === 'function') {
      historyMarker = `pi-sheet:${Math.random().toString(36).slice(2, 8)}`;
      pushHistoryEntry();
      popHandler = () => {
        if (locked || onBack?.()) {
          pushHistoryEntry();
          return;
        }
        skipHistoryOnce = true;
        open = false;
      };
      window.addEventListener('popstate', popHandler);
    }

    await tick();
    backdropEl?.addEventListener('click', onBackdrop);
    requestAnimationFrame(() => {
      // Closed again already, for example with a quick Escape.
      if (!open) return;
      shown = true;
      // Focus the panel itself (tabindex=-1, outline:none) rather than the
      // first focusable control. Focusing a button shows :focus-visible after
      // any keyboard-mode trigger (e.g. opening via URL after Cmd-R refresh),
      // which surfaces a stray focus ring on the back arrow. The focus trap
      // still works — Tab moves into the contained focusables. A field that is
      // already in use keeps the focus, or what is typed next would be lost.
      if (!panelEl?.contains(document.activeElement)) panelEl?.focus();
    });
  }

  function doClose() {
    backdropEl?.removeEventListener('click', onBackdrop);
    document.removeEventListener('keydown', onKey);
    if (popHandler) {
      window.removeEventListener('popstate', popHandler);
      if (!skipHistoryOnce && window.history?.state?.__piSheet === historyMarker) {
        leaveHistoryEntry();
      }
      popHandler = null;
    }
    skipHistoryOnce = false;
    unlockScroll();
    shown = false;
    clearTimeout(removeTimer);
    // At once, not after the animation: the user may type somewhere else by then.
    // A focus that is outside the sheet already was put there on purpose.
    const { activeElement } = document;
    if (activeElement === document.body || panelEl?.contains(activeElement)) {
      previousActive?.focus?.();
    }
    removeTimer = setTimeout(() => {
      mounted = false;
    }, REMOVE_DELAY);
    if (onClose) onClose();
  }

  // Single source of truth: the bindable `open` drives mount + teardown.
  $effect(() => {
    if (open && !mounted) doOpen();
    else if (!open && mounted) doClose();
  });

  // Release any global listeners / scroll-lock / pending timer if the component
  // is destroyed while still open (e.g. SPA route change).
  onMount(() => () => {
    document.removeEventListener('keydown', onKey);
    backdropEl?.removeEventListener('click', onBackdrop);
    if (popHandler) window.removeEventListener('popstate', popHandler);
    clearTimeout(removeTimer);
    unlockScroll();
  });
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG and rendered session markdown -->

{#if mounted}
  <div
    class="pi-sheet-backdrop {backdropClass}"
    class:pi-sheet-mobile={mobile}
    class:open={shown}
    bind:this={backdropEl}
  >
    <div
      class="pi-sheet-panel {panelClass}"
      class:pi-sheet-mobile={mobile}
      class:open={shown}
      bind:this={panelEl}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      tabindex="-1"
    >
      {#if !mobile || !showHeader}<h2 class="sr-only">{title}</h2>{/if}
      {#if showHeader}<div class="pi-sheet-header">
          {#if mobile}
            <h2 class="pi-sheet-title">{title}</h2>
          {:else if showBack}
            <button
              class="pi-sheet-back"
              aria-label={t('common.closeNamed', { name: title })}
              disabled={locked}
              onclick={close}
            >
              <span aria-hidden="true">←</span><span>{title}</span>
            </button>
          {:else}
            <div></div>
          {/if}
          {#if headerExtra}
            <div class="pi-sheet-header-extra">{@render headerExtra()}</div>
          {/if}
          {#if showClose || mobile}
            <button
              class="pi-sheet-close-x"
              aria-label={t('common.close')}
              disabled={locked}
              onclick={close}>{@html icon(X, { size: mobile ? 20 : 16 })}</button
            >
          {/if}
        </div>{/if}
      <div class="pi-sheet-body {bodyClass}">{@render children?.()}</div>
    </div>
  </div>
{/if}
