import { defaultFetchSessions, normalizeSession } from './sessions.js';

// "/" opens the most recently active session. The server redirects full page
// loads; this covers in-app navigation (Back button, "Sessions" links). Same
// filters and ordering as the sidebar (and the server redirect). Empty when
// there is no session yet, in which case "/" shows the first-session onboarding.
export async function latestSessionUrl({ fetchSessions = defaultFetchSessions } = {}) {
  const { sessions = [] } = await fetchSessions({ limit: 1 });
  const id = sessions[0] ? normalizeSession(sessions[0]).id : '';
  return id ? '/session?id=' + encodeURIComponent(id) : '';
}
