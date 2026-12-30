import { loadOutline, loadTail } from '../live/load-entries.js';

const RETRY_MS = [1000, 3000, 10_000, 30_000];

/**
 * Loads what a long session opened without: the rest of its tail, then the outline.
 * Tries again until it has them, since the page would stay incomplete.
 */
export async function loadRest({ model, sessionId, machineId, fetchImpl, isDisposed }) {
  const page = { model, sessionId, machineId, fetchImpl };
  const isIncomplete = () => model.from > model.tailFrom || model.isOutlineMissing;
  // The chat is painted and scrolled first.
  await new Promise((resolve) => setTimeout(resolve, 50));
  for (let failures = 0; isIncomplete() && !isDisposed(); ) {
    try {
      await loadTail({ ...page, isDisposed });
      if (!isDisposed()) await loadOutline(page);
    } catch {
      const wait = RETRY_MS[Math.min(failures, RETRY_MS.length - 1)];
      failures += 1;
      await new Promise((resolve) => setTimeout(resolve, wait));
    }
  }
}
