<script>
  // "Add machine…" from the machine menu. Mounted once in App.svelte, because
  // the header's backdrop-filter would confine a fixed sheet to the header.
  import FullScreenSheet from '../session/FullScreenSheet.svelte';
  import { t } from '../../shared/i18n.js';
  import { pageUrl, routePath } from '../../shared/machine.js';
  import { navigate } from '../../shared/navigation.js';
  import {
    addMachineSheet,
    machinesStore,
    refreshMachines,
  } from '../../shared/machines-store.svelte.js';
  import { showToast } from '../../shared/toast.js';
  import MachineForm from './MachineForm.svelte';
  import AddServiceMachine from './AddServiceMachine.svelte';
  import { isServiceMode } from '../../shared/line-events.js';

  const close = () => (addMachineSheet.open = false);

  function onSaved() {
    close();
    refreshMachines();
    showToast(t('common.saved'), { id: 'machine-saved-toast', duration: 1500 });
  }

  function openList() {
    const url = pageUrl('/settings?section=machines', '');
    // On a phone the sheet has an entry in the history: the list takes its place.
    if (window.history.state?.__piSheet) window.history.replaceState({}, '', url);
    else navigate(url);
    close();
  }
</script>

<FullScreenSheet
  bind:open={addMachineSheet.open}
  title={t('machines.add')}
  showBack={false}
  panelClass="add-machine-sheet"
>
  {#if isServiceMode()}
    <AddServiceMachine onDone={close} />
    {#if machinesStore.machines.length && routePath(window.location.pathname) !== '/settings'}
      <button type="button" class="add-machine-list" onclick={openList} data-machine-list
        >{t('service.manage')}</button
      >
    {/if}
  {:else}
    <p class="add-machine-intro">{t('machines.intro')}</p>
    <p class="add-machine-intro machine-security-note">{t('machines.securityNote')}</p>
    <MachineForm {onSaved} onCancel={close} />
  {/if}
</FullScreenSheet>
