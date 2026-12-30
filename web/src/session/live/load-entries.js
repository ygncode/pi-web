// What a page loads of a session it already shows. A long session opens with its
// newest entries only; the rest of the tail and the outline follow at once.
//
// Every request names the entries the page holds (`until` and their fingerprint).
// The server refuses with { reset: true } when the file was rewritten since, so that
// parts of two versions never end up in one conversation. An older pi-web ignores that.
import { tick } from 'svelte';
import { apiUrl } from '../../shared/machine.js';

/** Runs `change`, which adds something in front, and keeps what is on screen in place. */
async function keepPlace(change) {
  const content = document.getElementById('content');
  const below = content && content.scrollHeight - content.scrollTop;
  change();
  await tick();
  if (content) content.scrollTop = content.scrollHeight - below;
}

async function fetchPart({ model, sessionId, machineId, from, count, query = '', fetchImpl }) {
  const held = model.hash ? `&until=${model.total}&hash=${encodeURIComponent(model.hash)}` : '';
  const url = apiUrl(
    `/api/session?id=${encodeURIComponent(sessionId)}&from=${from}&count=${count}${query}${held}`,
    machineId,
  );
  const res = await fetchImpl(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const payload = await res.json();
  if (payload?.reset) throw new Error('the session file was replaced');
  return payload;
}

// Loads a window of earlier full entries ([from, from + count) in file order)
// and puts them in front of what the model already has. Shared by the opening, Load
// earlier, outline click-to-load and deep links.
//
// Returns how many entries were added. Entries at or past model.from are dropped,
// so overlapping requests (two clicks, or a live reload landing first) can't
// duplicate what is already loaded.
export async function loadEntries({
  model,
  sessionId,
  machineId,
  from,
  count,
  fetchImpl = window.fetch.bind(window),
  // Gets the function that changes the model.
  applyChange = (change) => change(),
  isDisposed = () => false,
}) {
  const payload = await fetchPart({
    model,
    sessionId,
    machineId,
    from,
    count,
    query: '&images=later',
    fetchImpl,
  });
  if (isDisposed()) return 0;
  const fetched = Array.isArray(payload?.entries) ? payload.entries : [];
  if (fetched.length === 0) {
    model.from = 0;
    model.truncated = false;
    return 0;
  }
  const earlier = fetched.slice(0, Math.max(0, model.from - from));
  if (earlier.length === 0) return 0;
  if (from + earlier.length !== model.from) throw new Error('entries are missing in the reply');
  await applyChange(() =>
    model.reconcile([...earlier, ...model.entries], {
      from,
      precedingId: payload.precedingId || '',
    }),
  );
  return earlier.length;
}

// Showing more messages at once would block the page for too long.
const TAIL_PIECE = 40;

/** Loads what is missing of the tail that a long session shows without being asked. */
export async function loadTail({ model, isDisposed = () => false, ...page }) {
  if (model.from <= model.tailFrom) return;
  // reconcile() moves on to the newest message below the open one, which is right for a
  // live update. Here nothing new was written, and a link can point to an older one.
  const keepLeaf = (change) => () => {
    const { leafId, currentLeafId } = model;
    change();
    Object.assign(model, { leafId, currentLeafId });
  };
  const applyChange = (change) => keepPlace(keepLeaf(change));
  while (model.from > model.tailFrom && !isDisposed()) {
    const from = Math.max(model.tailFrom, model.from - TAIL_PIECE);
    const count = model.from - from;
    await loadEntries({ ...page, model, from, count, applyChange, isDisposed });
  }
  if (!isDisposed()) window.dispatchEvent(new CustomEvent('pi-tail-loaded'));
}

const outlineLoads = new WeakMap();

// Loads the outline that a long session opens without. Callers share one request.
export function loadOutline({ model, sessionId, machineId, fetchImpl }) {
  if (!model.isOutlineMissing) return Promise.resolve();
  if (!outlineLoads.has(model)) {
    const until = model.total;
    const load = fetchPart({
      model,
      sessionId,
      machineId,
      from: 0,
      count: 0,
      query: '&outline=only',
      fetchImpl,
    })
      .then(({ outline }) => {
        if (!Array.isArray(outline) || outline.length !== until) throw new Error('no outline');
        // The totals above the chat come with it.
        return keepPlace(() => model.addOutline(outline));
      })
      .finally(() => outlineLoads.delete(model));
    outlineLoads.set(model, load);
  }
  return outlineLoads.get(model);
}

// Fills in the pictures of a tool result, which the session is sent without.
export async function loadResultImages({ model, sessionId, machineId, entryId, fetchImpl }) {
  const index = model.entries.findIndex(({ id }) => id === entryId);
  if (index < 0) throw new Error('unknown entry');
  const { entries } = await fetchPart({
    model,
    sessionId,
    machineId,
    from: model.from + index,
    count: 1,
    fetchImpl,
  });
  if (entries?.[0]?.id !== entryId) throw new Error('another entry in the reply');
  model.addImages(entryId, entries[0].message.content);
}
