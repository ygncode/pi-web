import { defaultFetchSessions, homeViewStorageKey, normalizeSession } from './sessions.js';

// With "Latest session" chosen the sessions list is never shown: "/" opens the
// most recently active session instead. The server does the same for full page
// loads; this covers in-app navigation (Back button, Sessions links).
export function opensLatestSession(storage = globalThis.localStorage) {
  try {
    return storage?.getItem(homeViewStorageKey) === 'session';
  } catch {
    return false;
  }
}

// Same filters and ordering as the index (and the server redirect). Empty when
// there is no session to open, in which case the list stays.
export async function latestSessionUrl({ fetchSessions = defaultFetchSessions } = {}) {
  const { sessions = [] } = await fetchSessions({ limit: 1 });
  const id = sessions[0] ? normalizeSession(sessions[0]).id : '';
  return id ? '/session?id=' + encodeURIComponent(id) : '';
}
