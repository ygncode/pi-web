<script>
  import { tick } from 'svelte';
  import { icon, EllipsisVertical } from '../../shared/icons.js';

  // Kebab button + popover for a sidebar row. `items` is a list of
  // { key, label, icon, danger?, onSelect }; a `divider: true` item draws a
  // separator before it. The popover is position:fixed so the scrolling
  // sidebar lists never clip it.
  let { items = [], label = '' } = $props();

  let open = $state(false);
  let buttonEl = $state(null);
  let menuEl = $state(null);
  let position = $state('');

  async function toggle(event) {
    event.preventDefault();
    event.stopPropagation();
    if (open) {
      open = false;
      return;
    }
    open = true;
    await tick();
    const rect = buttonEl.getBoundingClientRect();
    const menuHeight = menuEl?.offsetHeight || 0;
    const menuWidth = menuEl?.offsetWidth || 0;
    const fitsBelow = rect.bottom + 4 + menuHeight <= window.innerHeight - 8;
    const top = fitsBelow ? rect.bottom + 4 : Math.max(8, rect.top - 4 - menuHeight);
    const left = Math.max(8, Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 8));
    position = `top:${top}px;left:${left}px`;
    menuEl?.querySelector('button')?.focus();
  }

  function select(event, item) {
    event.preventDefault();
    event.stopPropagation();
    open = false;
    // A dialog opened by the item gives the focus back to what had it.
    buttonEl?.focus();
    // A click without a count comes from the keyboard or a screen reader.
    item.onSelect({ focusFrom: event.detail === 0 ? buttonEl : null });
  }

  $effect(() => {
    if (!open) return;
    const onPointerDown = (event) => {
      if (!menuEl?.contains(event.target) && !buttonEl?.contains(event.target)) open = false;
    };
    const onKeydown = (event) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      open = false;
      buttonEl?.focus();
    };
    const close = () => (open = false);
    // The menu is position:fixed next to the button, so only a scroll that
    // moves the button leaves it misplaced. Other panes scroll on their own
    // (the message list follows a running session) and must not close it.
    const onScroll = (event) => {
      if (event.target.contains?.(buttonEl)) close();
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('keydown', onKeydown);
    window.addEventListener('resize', close);
    document.addEventListener('scroll', onScroll, true);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('keydown', onKeydown);
      window.removeEventListener('resize', close);
      document.removeEventListener('scroll', onScroll, true);
    };
  });
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG -->

<button
  type="button"
  class="row-menu-button"
  class:row-menu-button--open={open}
  bind:this={buttonEl}
  aria-label={label}
  title={label}
  aria-haspopup="menu"
  aria-expanded={open}
  onclick={toggle}
>
  {@html icon(EllipsisVertical, { size: 14 })}
</button>

{#if open}
  <div class="row-menu" role="menu" aria-label={label} bind:this={menuEl} style={position}>
    {#each items as item (item.key)}
      {#if item.divider}<div class="row-menu-divider" role="separator"></div>{/if}
      <button
        type="button"
        role="menuitem"
        class="row-menu-item"
        class:row-menu-item--danger={item.danger}
        onclick={(event) => select(event, item)}
      >
        {@html icon(item.icon, { size: 14 })}
        <span>{item.label}</span>
      </button>
    {/each}
  </div>
{/if}
