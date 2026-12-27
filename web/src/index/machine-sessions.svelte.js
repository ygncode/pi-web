// What this tab knows about the sessions of each machine: its session list, what
// runs there, and where the user was. One entry per machine, kept for the life of
// the page, so a machine opened again shows at once, and its rows can never be
// shown or acted on under another machine's name.
import { SvelteMap, SvelteSet } from 'svelte/reactivity';
import { getJSON } from '../shared/api.js';
import { apiUrl } from '../shared/machine.js';
import { SessionIndex } from './session-index.svelte.js';

class MachineSessions {
  // Session id → project path ('' when unknown).
  running = new SvelteMap();
  // Finished a run while another session was open. Each shows a done cat in the
  // sidebar until the user opens it.
  unseenDone = new SvelteSet();
  // The project of the session last open there.
  cwd = $state('');
  // The session on screen, '' while the user is elsewhere.
  openSessionId = '';
  // Folders open in the Projects tab.
  expandedProjects = new SvelteSet();
  lastSessionId = '';

  constructor(machineId) {
    this.index = new SessionIndex({
      fetchSnapshot: () => getJSON(apiUrl('/api/session-index', machineId)),
    });
  }

  open(sessionId) {
    this.openSessionId = sessionId;
    if (!sessionId) return;
    this.lastSessionId = sessionId;
    this.unseenDone.delete(sessionId);
  }

  // `snapshot` and `delta` come from status-events.js.
  applySnapshot({ ids, statuses }) {
    for (const id of [...this.running.keys()]) if (!ids.includes(id)) this.#stopped(id);
    for (const id of ids) this.running.set(id, statuses[id]?.project || '');
  }

  applyDelta({ id, running, project }) {
    if (!running) {
      if (this.running.has(id)) this.#stopped(id);
      return;
    }
    this.unseenDone.delete(id);
    this.running.set(id, project || this.running.get(id) || '');
  }

  #stopped(id) {
    this.running.delete(id);
    if (id !== this.openSessionId) this.unseenDone.add(id);
  }

  // Another computer answers under this machine's id from now on.
  reset() {
    this.running.clear();
    this.unseenDone.clear();
    this.expandedProjects.clear();
    this.cwd = '';
    this.lastSessionId = '';
    this.index.clear();
  }

  // The session to show when the user chooses this machine: the one last open
  // here, else the most recent. '' when that is not known without asking.
  startSessionId() {
    const known = !this.index.loaded || this.index.session(this.lastSessionId);
    return (known && this.lastSessionId) || this.index.allSessions()[0]?.id || '';
  }
}

// eslint-disable-next-line svelte/prefer-svelte-reactivity -- entries are only ever added, never replaced
const byMachine = new Map();

export function machineSessions(machineId) {
  if (!byMachine.has(machineId)) byMachine.set(machineId, new MachineSessions(machineId));
  return byMachine.get(machineId);
}

export function resetMachineSessionsForTests() {
  byMachine.clear();
}
