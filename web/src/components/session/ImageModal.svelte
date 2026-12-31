<script>
  import { onMount, tick } from 'svelte';
  import { icon, ChevronLeft, ChevronRight, X } from '../../shared/icons.js';
  import { t } from '../../shared/i18n.js';

  // The enlarged picture. One listener on the document catches clicks on pictures
  // wherever they are (messages, steps, composer). Pictures that belong together, by
  // data-gallery or by their container, can be paged through.
  const ZOOMABLE_SELECTOR = '.zoomable, .message-image, .step-image, .pi-chat-attachment-preview';
  const GROUP_SELECTOR = '.message-images, .tool-images, .step-body, .pi-chat-attachments';
  const SWIPE_DISTANCE = 50;

  let pictures = $state.raw([]);
  let index = $state(0);
  // null (not '') so the bound <img> drops its src attribute when closed.
  let src = $state(null);
  let containerEl = $state(null);
  let closeButton = $state(null);

  const open = $derived(pictures.length > 0);
  const picture = $derived(pictures[index] || null);
  const alt = $derived(picture?.alt || '');
  const name = $derived(picture?.dataset.name || alt);

  // The focus goes back here.
  let opener = null;
  let stopWatching = () => {};
  let swipeStart = null;
  let swiped = false;

  const buttonOf = (image) => image.closest('button') || image;

  function galleryOf(image) {
    const key = image.closest('[data-gallery]')?.dataset.gallery;
    const all = key
      ? [...document.querySelectorAll(ZOOMABLE_SELECTOR)].filter(
          (other) => other.closest('[data-gallery]')?.dataset.gallery === key,
        )
      : [...(image.closest(GROUP_SELECTOR)?.querySelectorAll(ZOOMABLE_SELECTOR) || [])];
    return all.includes(image) ? all : [image];
  }

  function show(next) {
    index = next;
    stopWatching();
    const image = pictures[next];
    const update = () => (src = image.currentSrc || image.src || null);
    update();
    // A picture that was not near the screen yet comes now.
    image.addEventListener('load', update);
    stopWatching = () => image.removeEventListener('load', update);
    image.dispatchEvent(new CustomEvent('pi-picture-needed'));
  }

  function openAt(image) {
    if (!(image.currentSrc || image.src)) return;
    opener = document.activeElement === document.body ? buttonOf(image) : document.activeElement;
    pictures = galleryOf(image);
    show(pictures.indexOf(image));
    void tick().then(() => closeButton?.focus({ preventScroll: true }));
  }

  function close() {
    stopWatching();
    const last = pictures[index];
    pictures = [];
    src = null;
    // To the picture seen last, if the one that opened it was one of them.
    const isPicture = opener?.matches?.('.image-button');
    const target = isPicture && last?.isConnected ? buttonOf(last) : opener;
    const visible = target?.offsetParent === null ? opener : target;
    if (visible?.isConnected) visible.focus?.({ preventScroll: true });
    opener = null;
  }

  const step = (by) => {
    if (pictures.length > 1) show((index + by + pictures.length) % pictures.length);
  };

  function keepFocus(event) {
    const buttons = [...containerEl.querySelectorAll('button')];
    const at = buttons.indexOf(document.activeElement);
    const next = (at + (event.shiftKey ? -1 : 1) + buttons.length) % buttons.length;
    buttons[at < 0 ? 0 : next]?.focus();
  }

  function onPointerDown(event) {
    swiped = false;
    // Two fingers zoom, and in a zoomed page one finger moves it.
    const isZoomed = (window.visualViewport?.scale || 1) > 1.01;
    swipeStart = event.isPrimary && !isZoomed ? { x: event.clientX, y: event.clientY } : null;
  }

  function onPointerUp(event) {
    if (!swipeStart || !event.isPrimary) return;
    const x = event.clientX - swipeStart.x;
    const y = event.clientY - swipeStart.y;
    swipeStart = null;
    if (Math.abs(x) < SWIPE_DISTANCE || Math.abs(x) < Math.abs(y)) return;
    swiped = true;
    step(x < 0 ? 1 : -1);
  }

  onMount(() => {
    const onClick = (event) => {
      if (containerEl?.contains(event.target)) {
        // A click beside the picture or on it closes, but not the end of a swipe.
        if (!event.target.closest('button') && !swiped) close();
        swiped = false;
        return;
      }
      const image =
        event.target.closest?.(ZOOMABLE_SELECTOR) ||
        event.target.closest?.('.image-button')?.querySelector(ZOOMABLE_SELECTOR);
      if (image) openAt(image);
    };
    // Before all others: while it is open, the keys are only for the picture.
    const onKeyDown = (event) => {
      if (!open) return;
      const actions = {
        Escape: close,
        ArrowLeft: () => step(-1),
        ArrowRight: () => step(1),
        Tab: () => keepFocus(event),
      };
      if (!Object.hasOwn(actions, event.key)) return;
      event.preventDefault();
      event.stopPropagation();
      actions[event.key]();
    };
    document.addEventListener('click', onClick);
    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      stopWatching();
      document.removeEventListener('click', onClick);
      window.removeEventListener('keydown', onKeyDown, true);
    };
  });
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG -->

<div
  id="image-modal"
  class="image-modal"
  class:open
  role="dialog"
  aria-modal="true"
  aria-label={name || t('files.viewer')}
  tabindex="-1"
  bind:this={containerEl}
  onpointerdown={onPointerDown}
  onpointerup={onPointerUp}
  onpointercancel={() => (swipeStart = null)}
>
  <div class="image-modal-bar">
    <span class="image-modal-name">{name}</span>
    {#if pictures.length > 1}<span class="image-modal-count" aria-live="polite"
        >{t('files.position', { number: index + 1, count: pictures.length })}</span
      >{/if}
    <button
      type="button"
      class="image-modal-button"
      aria-label={t('common.close')}
      bind:this={closeButton}
      onclick={close}>{@html icon(X, { size: 20 })}</button
    >
  </div>
  <div class="image-modal-stage">
    <img id="modal-image" {src} {alt} draggable="false" />
  </div>
  {#if pictures.length > 1}
    <button
      type="button"
      class="image-modal-button image-modal-previous"
      aria-label={t('files.previous')}
      onclick={() => step(-1)}>{@html icon(ChevronLeft, { size: 24 })}</button
    >
    <button
      type="button"
      class="image-modal-button image-modal-next"
      aria-label={t('files.next')}
      onclick={() => step(1)}>{@html icon(ChevronRight, { size: 24 })}</button
    >
  {/if}
</div>
