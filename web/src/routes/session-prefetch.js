// In-memory prefetch cache for /api/session payloads, used by SessionCard hover
// to start the request before the route actually mounts. loadSessionPageState
// consumes the in-flight promise instead of issuing a fresh fetch when present.
//
// Bounded so a long-running SPA session can't accumulate stale entries; only
// holds Promises, never the resolved payload, so a hit fed straight from the
// network is still fresh by the time the route mounts.

import { apiUrl } from '../shared/machine.js';
import { readSessionCache } from '../shared/route-cache.js';

const inflight = new Map();
const MAX_ENTRIES = 16;
const POINTER_REST_MS = 80;

// The end of the session, enough to show it. The page asks for the rest itself
// (session/page/load-rest.js). A pi-web that does not know the last two parameters
// sends a longer end with the outline and pictures.
export const openingUrl = (machineId, id) =>
  apiUrl(
    `/api/session?id=${encodeURIComponent(id)}&paginate=1&outline=later&images=later`,
    machineId,
  );

const keyOf = (machineId, id) => `${machineId}/${id}`;

// Returns the in-flight request, or undefined when there is nothing to wait
// for: a session viewed earlier opens from the route cache.
export function prefetchSession(machineId, id, { fetchImpl = fetch } = {}) {
  if (!id || readSessionCache(machineId, id)) return undefined;
  const key = keyOf(machineId, id);
  if (inflight.has(key)) return inflight.get(key);
  if (inflight.size >= MAX_ENTRIES) inflight.delete(inflight.keys().next().value);
  const promise = fetchImpl(openingUrl(machineId, id), { headers: { Accept: 'application/json' } })
    .then((resp) => {
      if (!resp.ok) throw new Error(resp.status === 404 ? 'not found' : 'load failed');
      return resp.json();
    })
    .catch((err) => {
      if (inflight.get(key) === promise) inflight.delete(key);
      throw err;
    });
  // Swallow uncaught-rejection warnings: consumeSessionPrefetch handlers add a
  // proper catcher when they read this back.
  promise.catch(() => {});
  inflight.set(key, promise);
  return promise;
}

export function consumeSessionPrefetch(machineId, id) {
  const key = keyOf(machineId, id);
  const promise = inflight.get(key);
  if (!promise) return null;
  inflight.delete(key);
  return promise;
}

// Pointing at a row of another machine costs a request over the network there,
// so it only starts once the pointer rests. Returns a function to cancel it.
export function prefetchSessionSoon(machineId, id) {
  const timer = setTimeout(() => prefetchSession(machineId, id), POINTER_REST_MS);
  return () => clearTimeout(timer);
}

export function forgetMachinePrefetches(machineId) {
  for (const key of [...inflight.keys()]) {
    if (key.startsWith(keyOf(machineId, ''))) inflight.delete(key);
  }
}

export function resetSessionPrefetch() {
  inflight.clear();
}
