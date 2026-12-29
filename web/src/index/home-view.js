import { pageUrl } from '../shared/machine.js';
import { machineSessions } from './machine-sessions.svelte.js';
import { defaultFetchSessions, normalizeSession } from './sessions.js';

// "/" inside the app, and on another machine, opens the most recently active
// session. For a full page load of "/" see routes/start-session.js. Same filters
// and ordering as the sidebar (and newestSessionID on the server). Empty when
// there is no session yet, in which case "/" shows the first-session onboarding.
export async function latestSessionUrl(machineId, { fetchSessions = defaultFetchSessions } = {}) {
  const { index } = machineSessions(machineId);
  const answers = [
    fetchSessions({ limit: 1 }, machineId).then(({ sessions = [] }) =>
      sessions[0] ? normalizeSession(sessions[0]).id : '',
    ),
  ];
  // The machine menu often has the session list on its way already. A list that
  // was loaded earlier does not count: it may name a session that is gone.
  if (index.loading) {
    answers.push(
      index.loading.then(() => {
        const newest = !index.error && index.newestSession();
        if (!newest) throw new Error('no session in the list');
        return newest.id;
      }),
    );
  }
  const id = await Promise.any(answers);
  return id ? pageUrl('/session?id=' + encodeURIComponent(id), machineId) : '';
}
