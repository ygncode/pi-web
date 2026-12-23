// In-memory stale-while-revalidate cache for SPA routes. A page seeds its state
// from here on mount so a revisit paints instantly, then refreshes in the
// background and writes the fresh state back. Lives for the SPA's lifetime only
// (never persisted).
//
// Page keys ('sessions', 'settings', 'schedules') are a fixed set. Session
// payloads get one key per viewed session and can be large, so they live in a
// separate map that keeps only the most recently used MAX_SESSIONS.

const MAX_SESSIONS = 12;
const pages = new Map();
const sessions = new Map();

export function readRouteCache(key) {
  return pages.get(key);
}

export function writeRouteCache(key, value) {
  pages.set(key, value);
}

export function readSessionCache(id) {
  if (!sessions.has(id)) return undefined;
  const data = sessions.get(id);
  sessions.delete(id);
  sessions.set(id, data);
  return data;
}

export function writeSessionCache(id, data) {
  sessions.delete(id);
  sessions.set(id, data);
  if (sessions.size > MAX_SESSIONS) sessions.delete(sessions.keys().next().value);
}

export function resetRouteCacheForTests() {
  pages.clear();
  sessions.clear();
}
