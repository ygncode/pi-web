<script module>
  export const SYSTEM_USAGE_KEY = 'pi-web:v1:system-usage:enabled';
</script>

<script>
  // CPU and memory in use on the machine this session runs on, beside the btw
  // button. The setting is read again before every request, so a change made in
  // another tab or browser takes effect without a listener.
  import { onMount } from 'svelte';
  import { getJSON } from '../../shared/api.js';
  import { icon, Laptop } from '../../shared/icons.js';
  import { t } from '../../shared/i18n.js';
  import { apiUrl } from '../../shared/machine.js';
  import { viewMachine } from '../../shared/view-machine.svelte.js';
  import { viewedMachineName } from '../machines/machine-entries.js';

  const REFRESH_MS = 2000;

  const machineId = viewMachine();
  let usage = $state(null);
  const label = $derived(t('usage.title', { name: viewedMachineName(machineId) }));

  function isEnabled() {
    try {
      return window.localStorage.getItem(SYSTEM_USAGE_KEY) !== 'false';
    } catch {
      return true;
    }
  }

  function percent(value) {
    return Number.isFinite(value) ? `${Math.round(value)}%` : '–';
  }

  onMount(() => {
    let timer = null;
    let stopped = false;
    let request = null;

    async function refresh() {
      clearTimeout(timer);
      if (request || stopped) return;
      if (!isEnabled()) usage = null;
      else if (!document.hidden) {
        request = new AbortController();
        const { signal } = request;
        const timeout = setTimeout(() => request?.abort(), 5000);
        try {
          usage = await getJSON(apiUrl('/api/system-usage', machineId), {
            fetchImpl: (url, init) => window.fetch(url, { ...init, signal }),
          });
        } catch {
          usage = null; // an old number would look current
        }
        clearTimeout(timeout);
        request = null;
      }
      if (!stopped) timer = setTimeout(refresh, REFRESH_MS);
    }

    const onVisible = () => {
      if (!document.hidden) refresh();
    };
    document.addEventListener('visibilitychange', onVisible);
    refresh();
    return () => {
      stopped = true;
      clearTimeout(timer);
      request?.abort();
      document.removeEventListener('visibilitychange', onVisible);
    };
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
