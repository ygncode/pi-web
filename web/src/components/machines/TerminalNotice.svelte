<script>
  // On the piremotecontrol website: said once in each browser when a machine
  // first has a terminal, also one that was connected before there were any.
  import { onMount } from 'svelte';
  import { t } from '../../shared/i18n.js';
  import { addMachineSheet, machinesStore } from '../../shared/machines-store.svelte.js';
  import {
    markTerminalsTold,
    PI_WEB,
    refreshTold,
    untoldTerminals,
  } from './terminal-told.svelte.js';

  const machines = $derived(untoldTerminals(machinesStore.machines));
  onMount(() => {
    refreshTold();
    window.addEventListener('storage', refreshTold);
    return () => window.removeEventListener('storage', refreshTold);
  });
</script>

<!-- Not over "Add machine", which may be about to name the computer. -->
{#if machines.length && !addMachineSheet.open}
  <section
    class="terminal-new"
    role="region"
    aria-labelledby="terminal-new-title"
    data-terminal-new
  >
    <h2 id="terminal-new-title">
      {t('service.terminalNewTitle', { names: machines.map(({ name }) => name).join(', ') })}
    </h2>
    <p>{t('service.terminalNew')}</p>
    <code>{PI_WEB} remote terminal off</code>
    <button type="button" class="btn-primary" onclick={() => markTerminalsTold(machines)}
      >{t('common.close')}</button
    >
  </section>
{/if}
