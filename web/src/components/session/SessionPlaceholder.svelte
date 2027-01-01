<script>
  // Header and content column while a session loads or cannot be shown. The header
  // keeps its place and stays usable; the title is the one the sidebar knows.
  import { onDestroy, onMount } from 'svelte';
  import { claimTitle } from '../../shared/document-title.js';
  import { t } from '../../shared/i18n.js';
  import { machineSessions } from '../../index/machine-sessions.svelte.js';
  import SessionHeaderLeft from './SessionHeaderLeft.svelte';
  import SessionHeaderRight from './SessionHeaderRight.svelte';

  let { machineId = '', sessionId = '', children } = $props();

  const title = $derived(machineSessions(machineId).index.session(sessionId)?.name || '');

  const pageTitle = claimTitle();
  $effect(() => pageTitle.set(title));
  onDestroy(pageTitle.release);

  // Avoid flashing the indicator on fast loads.
  let slow = $state(false);
  onMount(() => {
    const timer = setTimeout(() => (slow = true), 200);
    return () => clearTimeout(timer);
  });
</script>

<div class="session-header-bar" class:cannot-show={!!children}>
  <SessionHeaderLeft />
  <span class="session-header-title">{title}</span>
  <SessionHeaderRight disabled {machineId} />
</div>
<div id="content-container" class="content-container">
  {@render children?.()}
  {#if !children && slow}
    <div class="session-loading" role="status" aria-live="polite">
      <span class="session-loading-spinner" aria-hidden="true"></span>
      <span class="session-loading-text">{t('session.loading')}</span>
    </div>
  {/if}
</div>
