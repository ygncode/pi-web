// Incremental live updates: fetch only the entries appended since the page's
// known end instead of the whole session on every live update.
//
// The page knows a contiguous run of file entries ending at `end` (loaded
// entries are [from, end)) and the server's fingerprint `hash` of entries
// [0, end). `/api/session?id=…&since=<end>&hash=<hash>` returns entries[end:]
// when the file's first `end` entries still fingerprint to `hash`, otherwise
// `{ reset: true }`. Anything that breaks the append-only assumption (file
// truncated or rewritten, a different file under the same id, a malformed or
// inconsistent reply) makes the caller fall back to a full reload.
//
import { apiUrl } from '../../shared/machine.js';

// No fetch or model mutation here.

// The page's append cursor, or null when the loaded state can't vouch for an
// incremental fetch (no fingerprint yet, or the loaded entries don't reach the
// end the fingerprint describes).
export function liveCursor({ entries, from, total, hash } = {}) {
  if (typeof hash !== 'string' || !hash) return null;
  if (!Array.isArray(entries) || !Number.isInteger(from) || from < 0) return null;
  const end = from + entries.length;
  if (end !== total) return null;
  return { end, hash };
}

export function incrementalUrl(sessionId, cursor, { machineId, withOutline = false } = {}) {
  const outline = withOutline ? '&outline=1' : '';
  return apiUrl(
    `/api/session?id=${encodeURIComponent(sessionId)}` +
      `&since=${cursor.end}&hash=${encodeURIComponent(cursor.hash)}${outline}&images=later`,
    machineId,
  );
}

// Validates an incremental reply against the cursor it was requested with.
// Returns { ok: true, window, windowOutline, total, hash } or
// { ok: false, reason } (the caller then runs a full reload).
export function planIncrementalUpdate({ cursor, data, withOutline = false }) {
  if (!cursor) return { ok: false, reason: 'no-cursor' };
  if (!data || typeof data !== 'object') return { ok: false, reason: 'malformed' };
  if (data.reset) return { ok: false, reason: 'reset' };
  const { entries, total, from, hash } = data;
  if (!Array.isArray(entries) || !Number.isInteger(total) || !Number.isInteger(from)) {
    return { ok: false, reason: 'malformed' };
  }
  if (typeof hash !== 'string' || !hash) return { ok: false, reason: 'malformed' };
  if (total < cursor.end) return { ok: false, reason: 'shrank' };
  if (from !== cursor.end) return { ok: false, reason: 'misaligned' };
  if (from + entries.length !== total) return { ok: false, reason: 'incomplete' };
  if (entries.some((entry) => !entry || typeof entry !== 'object')) {
    return { ok: false, reason: 'malformed' };
  }
  let windowOutline = null;
  if (withOutline) {
    if (!Array.isArray(data.outline) || data.outline.length !== entries.length) {
      return { ok: false, reason: 'malformed' };
    }
    windowOutline = data.outline;
  }
  return { ok: true, window: entries, windowOutline, total, hash };
}

// The loaded state after appending a validated window. Equal, entry for entry,
// to what a fresh fetch of [from, total) (and its outline) would return.
export function mergeIncrementalUpdate(loaded, plan) {
  const outline = Array.isArray(loaded.outline)
    ? [...loaded.outline, ...(plan.windowOutline || [])]
    : null;
  return {
    entries: [...loaded.entries, ...plan.window],
    outline,
    from: loaded.from,
    total: plan.total,
    hash: plan.hash,
  };
}

// The handleSessionReload hooks that read and update a session model: what
// the page holds (for the incremental cursor) and how a reply lands in it.
// An incremental reply keeps the loaded range's start and outline (merged in
// by handleSessionReload); a full reply returns every entry, so then
// nothing stays unloaded: from=0 and no outline.
export function modelReloadHooks(model, reconcileEntries) {
  return {
    getLoaded: () => ({
      entries: model?.entries || [],
      from: model?.from || 0,
      total: model?.total || 0,
      hash: model?.hash || '',
      outline: model?.outline ?? null,
    }),
    onReloaded: (data) => {
      const entries = data.entries;
      const from = Number.isInteger(data.from) ? data.from : 0;
      reconcileEntries(entries, {
        outline: data.outline ?? null,
        from,
        total: Number.isInteger(data.total) ? data.total : from + entries.length,
        hash: typeof data.hash === 'string' ? data.hash : '',
      });
    },
  };
}
