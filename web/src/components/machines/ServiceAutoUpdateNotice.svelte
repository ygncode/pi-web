<script>
  // On the piremotecontrol website: what the computer of this page did by itself at night.
  // Asked once, and again when that computer comes back, as it does after an update.
  import { machinesStore } from '../../shared/machines-store.svelte.js';
  import { pageMachineId } from '../../shared/view-machine.svelte.js';
  import { knowsAutoUpdate, loadAutoUpdate } from './auto-update.js';
  import AutoUpdateNotice from './AutoUpdateNotice.svelte';
  import { untoldTerminals } from './terminal-told.svelte.js';

  const machine = $derived(machinesStore.machines.find(({ id }) => id === pageMachineId()));
  const askedId = $derived(machine && knowsAutoUpdate(machine) ? machine.id : '');
  let told = $state.raw(null);

  $effect(() => {
    const id = askedId;
    if (!id) return;
    let isCurrent = true;
    loadAutoUpdate(id).then(
      ({ unread, last }) => isCurrent && (told = unread ? { id, last } : null),
      () => {},
    );
    return () => (isCurrent = false);
  });

  // The other notices have the same place, and go first.
  const isShown = $derived(
    told?.id === machine?.id &&
      !machinesStore.namesNotice &&
      machinesStore.displayNotice !== true &&
      untoldTerminals(machinesStore.machines).length === 0,
  );
</script>

{#if told && isShown}
  <AutoUpdateNotice update={told.last} machineId={told.id} name={machine.name} />
{/if}
