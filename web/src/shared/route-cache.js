// In-memory stale-while-revalidate cache for SPA routes. A page seeds its state
// from here on mount so a revisit paints instantly, then refreshes in the
// background and writes the fresh state back. Lives for the SPA's lifetime only
// (never persisted).
//
// There are few page keys: 'schedules', and 'settings:<machine>' per machine.
// Session payloads get one key per machine and viewed session and can be large, so
// they live in a separate map that keeps only the most recently used MAX_SESSIONS.

const MAX_SESSIONS = 12;
const pages = new Map();
const sessions = new Map();

export function readRouteCache(key) {
  return pages.get(key);
}

export function writeRouteCache(key, value) {
  pages.set(key, value);
}

const sessionKey = (machineId, id) => `${machineId}/${id}`;

export function readSessionCache(machineId, id) {
  const key = sessionKey(machineId, id);
  if (!sessions.has(key)) return undefined;
  const data = sessions.get(key);
  sessions.delete(key);
  sessions.set(key, data);
  return data;
}

// `machineId` must be the one the data came from. On unmount that is not the
// one in the address bar any more.
export function writeSessionCache(machineId, id, data) {
  const key = sessionKey(machineId, id);
  sessions.delete(key);
  sessions.set(key, data);
  if (sessions.size > MAX_SESSIONS) sessions.delete(sessions.keys().next().value);
}

export function forgetSessionCache(machineId, id) {
  sessions.delete(sessionKey(machineId, id));
}

export function forgetMachineSessionCache(machineId) {
  for (const key of [...sessions.keys()]) {
    if (key.startsWith(sessionKey(machineId, ''))) sessions.delete(key);
  }
}

export function resetRouteCacheForTests() {
  pages.clear();
  sessions.clear();
}
