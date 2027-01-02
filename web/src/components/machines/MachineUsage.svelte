<script>
  // CPU and memory in use on a machine in ⌘K, the machine menu and above the message box. It takes up its full
  // width from the start, so nothing moves when the numbers arrive.
  import { onMount } from 'svelte';
  import { t } from '../../shared/i18n.js';
  import { percent, pollSystemUsage, usageMaxAgeMs } from '../../shared/system-usage.js';

  // `unanswered` has the machines that gave no numbers since the list opened, or
  // gave them too slowly: they would come and go.
  // They are not asked again, also when a search hid their row in between.
  // `readings` has how often and when each machine was asked since then.
  // `readable`: a screen reader can also go to the numbers themselves, where there is no
  // row that they describe.
  let { machine, descriptionId, unanswered, readings, readable = false } = $props();

  let usage = $state(null);
  let description = $state('');
  let descriptionEl;
  let stop = () => {};

  function show(latest) {
    if (document.hidden) latest = null; // it would be old when the page is seen again
    usage = latest;
    // Some screen readers read a description aloud whenever it changes on the row
    // that has the focus.
    const focused = descriptionEl.closest('a, [role="dialog"]') === document.activeElement;
    if (!latest) description = '';
    else if (!description || !focused)
      description = `${t('usage.title', { name: machine.name })}: ${percent(latest.cpuPercent)}, ${percent(latest.memoryPercent)}`;
  }

  function giveUp() {
    show(null);
    unanswered.add(machine.id);
    stop();
  }

  $effect(() => {
    if (!usage) return;
    const timer = setTimeout(giveUp, usageMaxAgeMs());
    return () => clearTimeout(timer);
  });

  onMount(() => {
    if (unanswered.has(machine.id)) return;
    if (!readings.has(machine.id)) readings.set(machine.id, { count: 0, lastAt: 0 });
    stop = pollSystemUsage(
      machine.id,
      (latest) => (latest ? show(latest) : giveUp()),
      readings.get(machine.id),
    );
    return stop;
  });
</script>

<svelte:document onvisibilitychange={() => document.hidden && show(null)} />

<span class="machine-usage" class:machine-usage--known={usage} aria-hidden={!readable}>
  <span
    >{t('usage.cpu')}
    <span class="machine-usage-value" data-usage-cpu>{percent(usage?.cpuPercent)}</span></span
  >
  <span
    >{t('usage.memory')}
    <span class="machine-usage-value" data-usage-memory>{percent(usage?.memoryPercent)}</span></span
  >
</span>
<span id={descriptionId} bind:this={descriptionEl} hidden>{description}</span>
