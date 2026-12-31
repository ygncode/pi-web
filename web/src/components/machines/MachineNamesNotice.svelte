<script>
  // On the piremotecontrol website, which asks for each once per account: only after
  // this was read can connected computers see the names of the others, and change how the
  // website looks. Who read only the first is told the second alone.
  import { t } from '../../shared/i18n.js';
  import { machinesStore, refreshMachines } from '../../shared/machines-store.svelte.js';
  import { untoldTerminals } from './terminal-told.svelte.js';

  let { fetchImpl = (...args) => fetch(...args) } = $props();

  let busy = $state(false);
  let failed = $state(false);

  const names = $derived(machinesStore.namesNotice);
  const display = $derived(machinesStore.displayNotice === true);

  // The notice about terminals has the same place.
  const isShown = $derived(
    (names || display) && untoldTerminals(machinesStore.machines).length === 0,
  );

  async function confirm() {
    busy = true;
    failed = false;
    // What is on the screen now, not what a refresh may add meanwhile.
    const told = [names && 'names-told', display && 'display-told'].filter(Boolean);
    try {
      for (const what of told) {
        const res = await fetchImpl(`/api/machines/${what}`, { method: 'POST' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
      }
      await refreshMachines();
    } catch {
      failed = true;
    } finally {
      busy = false;
    }
  }
</script>

{#if isShown}
  <section
    class="terminal-new"
    role="region"
    aria-labelledby="machine-names-title"
    data-machine-names
  >
    <h2 id="machine-names-title">
      {names && display
        ? t('service.namesAndDisplayTitle')
        : names
          ? t('service.namesTitle')
          : t('service.displayTitle')}
    </h2>
    {#if names}<p data-names-notice>{t('service.names')}</p>{/if}
    {#if display}
      <p data-display-notice>{t('service.display')}</p>
      <p>
        {t('service.displayOff', { place: `${t('settings.title')} → ${t('machines.title')}` })}
      </p>
    {/if}
    {#if failed}<p role="alert">{t('service.namesFailed')}</p>{/if}
    <button type="button" class="btn-primary" disabled={busy} onclick={confirm}
      >{t('service.namesConfirm')}</button
    >
  </section>
{/if}
