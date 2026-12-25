<script>
  // A machine's name in a list heading, with its status in words unless ready.
  import { machineStatusLabel } from './machine-entries.js';

  let { name, status } = $props();
</script>

<span class="machine-dot" data-status={status}></span>
<span class="sidebar-machine-name">{name}</span>
{#if status !== 'ready'}
  <span class="sidebar-machine-status">{machineStatusLabel(status)}</span>
{/if}
