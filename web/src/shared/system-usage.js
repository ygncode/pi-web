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

const ANSWER_MS = 5000;

// How long a list shows a number without a new one. In pi-web less than an answer may
// take. The way to a machine is longer through the website, so there it waits for the answer.
export function usageMaxAgeMs() {
  return isServiceMode() ? WEBSITE_REFRESH_MS + ANSWER_MS : REFRESH_MS + 2000;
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

// Reports a machine's CPU and memory every 2 seconds until the returned function is
// called; on the website every 5 seconds, for about a minute. Reports null when they are
// not known. The setting is read again before every request, so a change made in another
// tab or browser takes effect without a listener. A list whose rows come and go passes
// the same `readings` again, so that the website's limits hold for as long as it is open.
export function pollSystemUsage(machineId, onUsage, readings = { count: 0, lastAt: 0 }) {
  const isWebsite = isServiceMode();
  const refreshMs = isWebsite ? WEBSITE_REFRESH_MS : REFRESH_MS;
  let timer = null;
  let stopped = false;
  let request = null;

  async function refresh() {
    clearTimeout(timer);
    if (request || stopped) return;
    const waitMs = isWebsite ? readings.lastAt + refreshMs - Date.now() : 0;
    if (!systemUsageEnabled()) onUsage(null);
    else if (isWebsite && readings.count >= WEBSITE_MAX_READINGS) {
      onUsage(null);
      return;
    } else if (waitMs > 0) {
      timer = setTimeout(refresh, waitMs);
      return;
    } else if (!document.hidden) {
      readings.count += 1;
      readings.lastAt = Date.now();
      request = new AbortController();
      const { signal } = request;
      const timeout = setTimeout(() => request?.abort(), ANSWER_MS);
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
      readings.lastAt = Date.now();
      if (!stopped) onUsage(usage);
    }
    if (!stopped) timer = setTimeout(refresh, refreshMs);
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
