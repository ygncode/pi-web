// What a full page load of "/" opens. The server cannot know which session this
// device used last, so it only names the newest one in the page.

import { pageUrl } from '../shared/machine.js';
import { readLastSession } from './last-session.js';
import { readSessionBootstrap } from './session-page-data.js';
import { prefetchSession } from './session-prefetch.js';
import { getJSON } from '../shared/api.js';
import { isServiceMode } from '../shared/line-events.js';

// On the website there is no machine of its own: "/" opens the last session of
// the last machine, else the first machine that is online, else Settings →
// Machines to add one.
async function openServiceStart() {
  const { history } = window;
  const last = await readLastSession();
  let machines;
  try {
    ({ machines = [] } = await getJSON('/api/machines'));
  } catch {
    return;
  }
  if (last?.machineId && machines.some((m) => m.id === last.machineId)) {
    const url = pageUrl(`/session?id=${encodeURIComponent(last.sessionId)}`, last.machineId);
    history.replaceState(null, '', url);
    return;
  }
  const machine =
    machines.find((m) => m.status === 'ready' || m.status === 'pi_not_ready') || machines[0];
  if (machine) history.replaceState(null, '', pageUrl('/', machine.id));
  else history.replaceState(null, '', pageUrl('/settings?section=machines', ''));
}

export const opensStartSession = () => window.location.pathname === '/';

// Changes the address before the app is mounted, so that it starts as if that
// session had been opened, with no other one on screen first. Only a fresh start
// returns to the last session: a reload has the history state App.svelte gives
// every entry, and "/?newest" is a link to this pi-web rather than to a session.
export async function openStartSession() {
  const { location, history } = window;
  if (isServiceMode()) return openServiceStart();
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
