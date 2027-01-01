<script>
  // In Settings and Schedules on the piremotecontrol website, while there is no
  // machine they could belong to: the list is loading, could not be loaded or is empty.
  import { t } from '../../shared/i18n.js';
  import { pageUrl } from '../../shared/machine.js';
  import {
    addMachineSheet,
    machinesStore,
    refreshMachines,
  } from '../../shared/machines-store.svelte.js';
  import { navigate } from '../../shared/navigation.js';

  let { onAdd = () => navigate(pageUrl('/settings?section=machines', '')) } = $props();

  let checking = $state(false);

  function add() {
    onAdd();
    addMachineSheet.open = true;
  }

  async function checkAgain() {
    checking = true;
    await refreshMachines();
    checking = false;
  }
</script>

<section class="settings-section" data-machine-needed>
  {#if machinesStore.loaded}
    <div class="settings-row">
      <div class="settings-row-label">
        <span class="name">{t('service.emptyTitle')}</span>
        <span class="hint">{t('service.machineNeeded')}</span>
      </div>
      <div class="settings-control">
        <button type="button" class="settings-link" data-machine-needed-add onclick={add}
          >{t('machines.add')}</button
        >
      </div>
    </div>
  {:else if machinesStore.error}
    <div class="settings-row">
      <div class="settings-mcp-status is-error" role="alert">
        {t('machines.loadFailed', { error: machinesStore.error })}
      </div>
      <div class="settings-control">
        <button
          type="button"
          class="settings-link"
          data-machine-needed-retry
          disabled={checking}
          onclick={checkAgain}>{t(checking ? 'machines.checking' : 'machines.retry')}</button
        >
      </div>
    </div>
  {:else}
    <p class="settings-machine-loading" role="status">{t('machines.checking')}</p>
  {/if}
</section>
