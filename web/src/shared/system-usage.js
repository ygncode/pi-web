import { getJSON } from './api.js';
import { isServiceMode } from './line-events.js';
import { apiUrl } from './machine.js';

export const SYSTEM_USAGE_KEY = 'pi-web:v1:system-usage:enabled';

const REFRESH_MS = 2000;

// On the website every reading counts as about a second of the account's live time, so
// one every 2 seconds would take half of it. Above 10 seconds the machine has no earlier
// reading to compare with (systemUsageMaxInterval).
const WEBSITE_REFRESH_MS = 5000;

// A list that somebody left open costs nothing after about a minute.
const WEBSITE_MAX_READINGS = 12;

export function usageRefreshMs() {
  return isServiceMode() ? WEBSITE_REFRESH_MS : REFRESH_MS;
}

export function systemUsageEnabled() {
  try {
    return window.localStorage.getItem(SYSTEM_USAGE_KEY) !== 'false';
  } catch {
    return true;
  }
}

export function percent(value) {
  return Number.isFinite(value) ? `${Math.round(value)}%` : '–';
}

// Reports a machine's CPU and memory every 2 seconds, on the website every 5 seconds for
// about a minute, until the returned function is called. Reports null when they are not known. The setting is read again before every
// request, so a change made in another tab or browser takes effect without a listener.
export function pollSystemUsage(machineId, onUsage) {
  let timer = null;
  let stopped = false;
  let request = null;
  let readings = 0;

  async function refresh() {
    clearTimeout(timer);
    if (request || stopped) return;
    if (!systemUsageEnabled()) onUsage(null);
    else if (isServiceMode() && readings >= WEBSITE_MAX_READINGS) {
      onUsage(null);
      return;
    } else if (!document.hidden) {
      readings += 1;
      request = new AbortController();
      const { signal } = request;
      const timeout = setTimeout(() => request?.abort(), 5000);
      let usage = null; // after a failure an old number would look current
      try {
        usage = await getJSON(apiUrl('/api/system-usage', machineId), {
          fetchImpl: (url, init) => window.fetch(url, { ...init, signal }),
        });
      } catch {
        // Not reachable, too slow, or too old to know.
      }
      clearTimeout(timeout);
      request = null;
      if (!stopped) onUsage(usage);
    }
    if (!stopped) timer = setTimeout(refresh, usageRefreshMs());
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
}
