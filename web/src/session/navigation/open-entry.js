import { loadEntries, loadOutline } from '../live/load-entries.js';

// Shows an entry of the session that is already open, for a link to it. Entries
// that are only outline stubs are loaded first. An unknown entry, or one that
// cannot be loaded, leaves the view where it is.
export async function openEntry({
  model,
  sessionId,
  machineId,
  leafId,
  targetId,
  navigateTo,
  fetchImpl,
}) {
  const entryId = targetId || leafId;
  if (!model.nodeMap.has(entryId)) {
    await loadOutline({ model, sessionId, machineId, fetchImpl }).catch(() => {});
  }
  if (!model.nodeMap.has(entryId)) return;
  const leaf = model.nodeMap.has(leafId) ? leafId : model.newestLeaf(entryId) || entryId;
  const from = model.firstUnloadedIndex(leaf, entryId);
  if (from >= 0 && from < model.from) {
    try {
      const count = model.from - from;
      await loadEntries({ model, sessionId, machineId, from, count, fetchImpl });
    } catch {
      return;
    }
  }
  navigateTo(leaf, 'target', entryId);
}
