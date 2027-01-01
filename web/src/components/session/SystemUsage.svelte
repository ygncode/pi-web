<script>
  // CPU and memory in use on the machine this session runs on, beside the btw button.
  // Not on the website: a session stays open for hours, and each reading costs live time.
  import { onMount } from 'svelte';
  import { icon, Laptop } from '../../shared/icons.js';
  import { t } from '../../shared/i18n.js';
  import { isServiceMode } from '../../shared/line-events.js';
  import { percent, pollSystemUsage } from '../../shared/system-usage.js';
  import { viewMachine } from '../../shared/view-machine.svelte.js';
  import { viewedMachineName } from '../machines/machine-entries.js';

  const machineId = viewMachine();
  let usage = $state(null);
  const label = $derived(t('usage.title', { name: viewedMachineName(machineId) }));

  onMount(() => {
    if (!isServiceMode()) return pollSystemUsage(machineId, (latest) => (usage = latest));
  });
</script>

<!-- eslint-disable svelte/no-at-html-tags -- trusted: Lucide icon SVG -->

{#if usage}
  <span class="pi-system-usage" data-system-usage role="group" aria-label={label} title={label}>
    <span class="pi-system-usage-icon" aria-hidden="true">{@html icon(Laptop, { size: 14 })}</span>
    <span>{t('usage.cpu')} <span data-usage-cpu>{percent(usage.cpuPercent)}</span></span>
    <span>{t('usage.memory')} <span data-usage-memory>{percent(usage.memoryPercent)}</span></span>
  </span>
{/if}
