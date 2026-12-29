// What a full page load of "/" opens. The server cannot know which session this
// device used last, so it only names the newest one in the page.

import { pageUrl } from '../shared/machine.js';
import { readLastSession } from './last-session.js';
import { readSessionBootstrap } from './session-page-data.js';
import { prefetchSession } from './session-prefetch.js';

export const opensStartSession = () => window.location.pathname === '/';

// Changes the address before the app is mounted, so that it starts as if that
// session had been opened, with no other one on screen first. Only a fresh start
// returns to the last session: a reload has the history state App.svelte gives
// every entry, and "/?newest" is a link to this pi-web rather than to a session.
export async function openStartSession() {
  const { location, history } = window;
  const wantsNewest = history.state || new URLSearchParams(location.search).has('newest');
  const last = wantsNewest ? null : await readLastSession();
  const { machineId, sessionId } = last || {
    machineId: '',
    sessionId: readSessionBootstrap()?.id,
  };
  if (!sessionId) return;
  const url = pageUrl(`/session?id=${encodeURIComponent(sessionId)}`, machineId);
  history.replaceState(null, '', url);
  prefetchSession(machineId, sessionId)?.catch((err) => {
    // The session or its machine is gone. "/" inside the app opens the newest.
    const stillThere = location.pathname + location.search === url;
    if (err.message === 'not found' && stillThere) history.replaceState({}, '', pageUrl('/', ''));
  });
}
