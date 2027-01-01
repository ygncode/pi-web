<script>
  // One line in the row of a computer whose last automatic update failed. Asked once; the
  // options of the computer (AutoUpdateSetting.svelte) have the details.
  import { cleanVersion } from '../../shared/version.js';
  import { describeAutoUpdate, loadAutoUpdate } from './auto-update.js';

  let { machineId, version = '' } = $props();

  // Derived, so that reading the list of machines again does not ask the computer again.
  const id = $derived(machineId);
  let last = $state.raw(null);

  $effect(() => {
    let isCurrent = true;
    loadAutoUpdate(id).then(
      (status) => isCurrent && (last = status.last),
      () => {},
    );
    return () => (isCurrent = false);
  });

  // Over once the computer got another version in some other way.
  const isStill = $derived(
    !last?.from || !version || cleanVersion(last.from) === cleanVersion(version),
  );
  const told = $derived(last && isStill ? describeAutoUpdate(last) : null);
</script>

{#if told?.failed}
  <p class="machine-update-result is-error" data-auto-update-failed>{told.title}</p>
{/if}
