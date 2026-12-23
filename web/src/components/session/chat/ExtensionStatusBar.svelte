<script module>
  import { t } from '../../../shared/i18n.js';

  export function formatStatusAge(updatedAt, now = Date.now()) {
    const minutes = Math.floor(Math.max(0, now - updatedAt) / 60000);
    if (minutes < 1) return t('composer.extensionStatusJustNow');
    if (minutes < 60) return t('composer.extensionStatusMinutes', { count: minutes });
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return t('composer.extensionStatusHours', { count: hours });
    return t('composer.extensionStatusDays', { count: Math.floor(hours / 24) });
  }
</script>

<script>
  import { onMount } from 'svelte';
  import { icon, GripVertical, X } from '../../../shared/icons.js';

  let { store } = $props();

  let open = $state(false);
  let now = $state(Date.now());
  let root = $state();

  const statuses = $derived(store.statuses);

  $effect(() => {
    if (statuses.length === 0) open = false;
  });

  function toggle() {
    now = Date.now();
    open = !open;
  }

  onMount(() => {
    const onDocumentPointerDown = (event) => {
      if (open && !root?.contains(event.target)) open = false;
    };
    const onDocumentKeydown = (event) => {
      if (open && event.key === 'Escape') open = false;
    };
    const ageTimer = setInterval(() => (now = Date.now()), 30000);
    document.addEventListener('pointerdown', onDocumentPointerDown);
    document.addEventListener('keydown', onDocumentKeydown);
    return () => {
      clearInterval(ageTimer);
      document.removeEventListener('pointerdown', onDocumentPointerDown);
      document.removeEventListener('keydown', onDocumentKeydown);
    };
  });
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG -->
{#if statuses.length}
  <div class="pi-ext-status" bind:this={root}>
    {#if open}
      <section
        id="pi-ext-status-popover"
        class="pi-ext-status-popover"
        aria-label={t('composer.extensionStatusAria')}
      >
        <header class="pi-ext-status-popover-header">
          <span class="pi-ext-status-popover-title">{t('composer.extensionStatusTitle')}</span>
          <button type="button" class="pi-ext-status-clear-all" onclick={() => store.dismiss()}
            >{t('composer.extensionStatusClearAll')}</button
          >
        </header>
        <ul class="pi-ext-status-list">
          {#each statuses as status (status.key)}
            <li class="pi-ext-status-item" data-status-key={status.key}>
              <div class="pi-ext-status-item-main">
                <span class="pi-ext-status-item-key">{status.key}</span>
                <span class="pi-ext-status-item-text" title={status.text}>{status.text}</span>
              </div>
              <span class="pi-ext-status-item-age">{formatStatusAge(status.updatedAt, now)}</span>
              <button
                type="button"
                class="pi-ext-status-item-clear"
                title={t('composer.extensionStatusClear')}
                aria-label={`${t('composer.extensionStatusClear')} ${status.key}`}
                onclick={() => store.dismiss(status.key)}>{@html icon(X, { size: 13 })}</button
              >
            </li>
          {/each}
        </ul>
        <footer class="pi-ext-status-hint">{t('composer.extensionStatusHint')}</footer>
      </section>
    {/if}
    <button
      type="button"
      class="pi-ext-status-chip"
      aria-expanded={open}
      aria-controls="pi-ext-status-popover"
      onclick={toggle}
    >
      <span class="pi-ext-status-chip-icon">{@html icon(GripVertical, { size: 13 })}</span>
      <!-- A single line reads at a glance; several collapse to a count. -->
      <span class="pi-ext-status-chip-label"
        >{t('composer.extensionStatus')} · {statuses.length === 1
          ? statuses[0].text
          : statuses.length}</span
      >
    </button>
  </div>
{/if}
