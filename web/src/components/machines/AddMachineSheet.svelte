<script>
  // "Add machine…" from the machine menu. Mounted once in App.svelte, because
  // the header's backdrop-filter would confine a fixed sheet to the header.
  import FullScreenSheet from '../session/FullScreenSheet.svelte';
  import { t } from '../../shared/i18n.js';
  import { addMachineSheet, refreshMachines } from '../../shared/machines-store.svelte.js';
  import { showToast } from '../../shared/toast.js';
  import MachineForm from './MachineForm.svelte';
  import ServiceMachines from './ServiceMachines.svelte';
  import { isServiceMode } from '../../shared/line-events.js';

  const close = () => (addMachineSheet.open = false);

  function onSaved() {
    close();
    refreshMachines();
    showToast(t('common.saved'), { id: 'machine-saved-toast', duration: 1500 });
  }
</script>

<FullScreenSheet
  bind:open={addMachineSheet.open}
  title={t('machines.add')}
  panelClass="add-machine-sheet"
>
  {#if isServiceMode()}
    <ServiceMachines {onSaved} />
  {:else}
    <p class="add-machine-intro">{t('machines.intro')}</p>
    <p class="add-machine-intro machine-security-note">{t('machines.securityNote')}</p>
    <MachineForm {onSaved} onCancel={close} />
  {/if}
</FullScreenSheet>
