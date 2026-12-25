// Loads a window of earlier full entries ([from, from + count) in file order)
// and puts them in front of what the model already has. Shared by Load earlier,
// outline click-to-load and deep links. Live-only: the export embeds every entry.
//
// Returns how many entries were added. Entries at or past model.from are dropped,
// so overlapping requests (two clicks, or a live reload landing first) can't
// duplicate what is already loaded.
import { apiUrl } from '../../shared/machine.js';

export async function loadEntries({
  model,
  sessionId,
  from,
  count,
  fetchImpl = window.fetch.bind(window),
}) {
  const url = apiUrl(
    `/api/session?id=${encodeURIComponent(sessionId)}&from=${from}&count=${count}`,
  );
  const res = await fetchImpl(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const payload = await res.json();
  const fetched = Array.isArray(payload?.entries) ? payload.entries : [];
  if (fetched.length === 0) {
    model.from = 0;
    model.truncated = false;
    return 0;
  }
  const earlier = fetched.slice(0, Math.max(0, model.from - from));
  if (earlier.length === 0) return 0;
  model.reconcile([...earlier, ...model.entries], { from });
  return earlier.length;
}
