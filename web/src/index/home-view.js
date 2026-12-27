import { pageUrl } from '../shared/machine.js';
import { defaultFetchSessions, normalizeSession } from './sessions.js';

// "/" opens the most recently active session. The hub redirects full page
// loads on its own; the SPA handles remote home and in-app navigation. Same
// filters and ordering as the sidebar (and the server redirect). Empty when
// there is no session yet, in which case "/" shows the first-session onboarding.
export async function latestSessionUrl(machineId, { fetchSessions = defaultFetchSessions } = {}) {
  const { sessions = [] } = await fetchSessions({ limit: 1 }, machineId);
  const id = sessions[0] ? normalizeSession(sessions[0]).id : '';
  return id ? pageUrl('/session?id=' + encodeURIComponent(id), machineId) : '';
}
