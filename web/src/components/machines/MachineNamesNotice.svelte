<script>
  // On the piremotecontrol website, which asks for it once per account: connected
  // computers can see the names of the others only after this was read.
  import { t } from '../../shared/i18n.js';
  import { machinesStore, refreshMachines } from '../../shared/machines-store.svelte.js';
  import { untoldTerminals } from './terminal-told.svelte.js';

  let { fetchImpl = (...args) => fetch(...args) } = $props();

  let busy = $state(false);
  let failed = $state(false);

  // The notice about terminals has the same place.
  const isShown = $derived(
    machinesStore.namesNotice && untoldTerminals(machinesStore.machines).length === 0,
  );

  async function confirm() {
    busy = true;
    failed = false;
    try {
      const res = await fetchImpl('/api/machines/names-told', { method: 'POST' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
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
    <h2 id="machine-names-title">{t('service.namesTitle')}</h2>
    <p>{t('service.names')}</p>
    {#if failed}<p role="alert">{t('service.namesFailed')}</p>{/if}
    <button type="button" class="btn-primary" disabled={busy} onclick={confirm}
      >{t('service.namesConfirm')}</button
    >
  </section>
{/if}
