<script>
  // On the piremotecontrol website: what the computer of this page did by itself at night.
  // Asked once, and again when that computer comes back, as it does after an update. It can
  // be back before it knows how the update ended.
  import { machinesStore } from '../../shared/machines-store.svelte.js';
  import { pageMachineId } from '../../shared/view-machine.svelte.js';
  import { knowsAutoUpdate, loadAutoUpdate } from './auto-update.js';
  import AutoUpdateNotice from './AutoUpdateNotice.svelte';
  import { untoldTerminals } from './terminal-told.svelte.js';

  const ASK_AGAIN_MS = 5000;
  // The computer needs 2 minutes at most.
  const MAX_ASKED = 30;

  const machine = $derived(machinesStore.machines.find(({ id }) => id === pageMachineId()));
  const askedId = $derived(machine && knowsAutoUpdate(machine) ? machine.id : '');
  let told = $state.raw(null);

  $effect(() => {
    const id = askedId;
    if (!id) return;
    let isCurrent = true;
    let timer;
    const ask = async (count) => {
      const { unread, last, updating } = await loadAutoUpdate(id);
      if (!isCurrent) return;
      told = unread ? { id, last } : null;
      if (updating && count < MAX_ASKED) {
        timer = setTimeout(() => ask(count + 1).catch(() => {}), ASK_AGAIN_MS);
      }
    };
    ask(1).catch(() => {});
    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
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
