<script>
  // The ⋯ menu of the diff window. `items` is a list of
  // { label, action?, checked?, divider?, disabled?, onSelect }.
  import { tick } from 'svelte';
  import { Check, Ellipsis, icon } from '../../shared/icons.js';
  import { ariaShortcut, shortcutLabel } from '../../shared/keybindings.js';

  let { items, label, note = '', open = $bindable(false) } = $props();

  let wrapEl = $state(null);
  let buttonEl = $state(null);

  const entries = () => [...wrapEl.querySelectorAll('.diff-menu button:not(:disabled)')];

  async function toggle() {
    open = !open;
    if (!open) return;
    await tick();
    entries()[0]?.focus();
  }

  export function close() {
    open = false;
    buttonEl?.focus();
  }

  function onKeydown(event) {
    if (!open) return;
    const all = entries();
    const at = all.indexOf(document.activeElement);
    const next = {
      ArrowDown: all[(at + 1) % all.length],
      ArrowUp: all.at(at <= 0 ? -1 : at - 1),
      Home: all[0],
      End: all.at(-1),
    }[event.key];
    if (next) next.focus();
    else if (event.key === 'Escape') close();
    else if (event.key === 'Tab') return close();
    else return;
    event.preventDefault();
    event.stopPropagation();
  }

  $effect(() => {
    if (!open) return;
    const onPointerDown = (event) => {
      if (!wrapEl?.contains(event.target)) open = false;
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    return () => document.removeEventListener('pointerdown', onPointerDown, true);
  });
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG -->

<div class="diff-menu-wrap" role="presentation" bind:this={wrapEl} onkeydown={onKeydown}>
  <button
    type="button"
    class="diff-icon-button"
    aria-label={label}
    title={label}
    aria-haspopup="menu"
    aria-expanded={open}
    bind:this={buttonEl}
    onclick={toggle}>{@html icon(Ellipsis, { size: 16 })}</button
  >
  {#if open}
    <div class="diff-menu" role="menu" aria-label={label}>
      {#each items as item (item.label)}
        {#if item.divider}<div class="diff-menu-divider" role="separator"></div>{/if}
        <button
          type="button"
          role={item.checked === undefined ? 'menuitem' : 'menuitemcheckbox'}
          aria-checked={item.checked}
          aria-keyshortcuts={item.action && ariaShortcut(item.action)}
          disabled={item.disabled}
          onclick={() => {
            close();
            item.onSelect();
          }}
          ><span>{item.label}</span>{#if item.checked}{@html icon(Check, {
              size: 14,
            })}{/if}{#if item.action}<kbd aria-hidden="true">{shortcutLabel(item.action)}</kbd
            >{/if}</button
        >
      {/each}
      {#if note}<p>{note}</p>{/if}
    </div>
  {/if}
</div>
