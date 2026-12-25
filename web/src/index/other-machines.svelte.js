// The "All machines" view: the session lists of every machine except the one
// this page belongs to, which stays in `sessionIndex`.
import { untrack } from 'svelte';
import { SvelteMap } from 'svelte/reactivity';
import { getJSON } from '../shared/api.js';
import { createAppEvents, streamAllMachines } from '../shared/app-events.js';
import { apiUrl, currentMachineId } from '../shared/machine.js';
import { machinesStore, refreshMachines } from '../shared/machines-store.svelte.js';
import { normalizeDelta, normalizeRunning } from '../shared/status-events.js';
import { SessionIndex } from './session-index.svelte.js';

const ALL_VIEW_KEY = 'pi-web:v1:machines:all-view';

function storedAllView() {
  try {
    return globalThis.localStorage?.getItem(ALL_VIEW_KEY) !== 'false';
  } catch {
    return true;
  }
}

// `on` is the user's choice, on by default. `machines` is filled while the view
// is shown: [{ id, name, status, index: SessionIndex, running: Map(sessionId → project) }],
// the hub (id '') first.
export const otherMachines = $state({ on: storedAllView(), machines: [] });

export function showAllMachines(on) {
  otherMachines.on = on;
  try {
    globalThis.localStorage?.setItem(ALL_VIEW_KEY, String(on));
  } catch {
    // The choice then lasts for this page only.
  }
}

// Whether lists should cover every machine: chosen, and there is more than one.
export function showsAllMachines() {
  // A reply without a list leaves `machines` undefined.
  return otherMachines.on && machinesStore.machines?.length > 0;
}

// Brings `machines` in line with machinesStore, keeping loaded lists.
export function syncOtherMachines() {
  const currentId = currentMachineId();
  const wanted = showsAllMachines()
    ? [{ id: '', name: machinesStore.self.name, status: 'ready' }, ...machinesStore.machines]
    : [];
  otherMachines.machines = wanted
    .filter(({ id }) => id !== currentId)
    .map(({ id, name, status }) => {
      const machine = otherMachines.machines.find((known) => known.id === id);
      if (machine) return Object.assign(machine, { name, status });
      const index = new SessionIndex({
        fetchSnapshot: () => getJSON(apiUrl('/api/session-index', id)),
      });
      index.refresh();
      return { id, name, status, index, running: new SvelteMap() };
    });
}

function applyConnection(id, online) {
  const listed = machinesStore.machines?.find((machine) => machine.id === id);
  if (!listed) {
    // Added in another tab. A removed one reports online: false.
    if (id && online) refreshMachines();
    return;
  }
  // Keep a status that says more than "offline" or "ready", and ask the hub for
  // the exact one after a change.
  const outdated = online ? ['offline', 'unauthorized'] : ['ready', 'pi_not_ready'];
  if (outdated.includes(listed.status)) {
    listed.status = online ? 'ready' : 'offline';
    refreshMachines();
  }
  const machine = otherMachines.machines.find((other) => other.id === id);
  if (!machine) return;
  machine.status = listed.status;
  if (!online) machine.running.clear();
}

function applyMachineEvent(payload) {
  if (!payload) return;
  const { machine: id, event, data } = payload;
  if (event === 'connection') {
    applyConnection(id, data.online);
    return;
  }
  const machine = otherMachines.machines.find((other) => other.id === id);
  if (!machine) return;
  if (event === 'session-index' && data) machine.index.applyChange(data);
  if (event === 'status-snapshot') {
    const snapshot = normalizeRunning(data);
    if (!snapshot) return;
    machine.running.clear();
    for (const sessionId of snapshot.ids) {
      machine.running.set(sessionId, snapshot.statuses[sessionId]?.project || '');
    }
  }
  if (event === 'status-delta') {
    const delta = normalizeDelta(data);
    if (delta?.running) machine.running.set(delta.id, delta.project);
    else if (delta) machine.running.delete(delta.id);
  }
}

// Keeps `machines` current until the returned function is called. The page's one
// __all__ stream then carries every machine's events while the view is shown.
export function startOtherMachines({ EventSourceImpl = globalThis.EventSource } = {}) {
  const events = createAppEvents({
    event: 'machine-event',
    EventSourceImpl,
    onEvent: applyMachineEvent,
  });
  let streaming = false;

  function update(show) {
    const known = otherMachines.machines.map(({ id }) => id);
    syncOtherMachines();
    streamAllMachines(show);
    if (!show) events.cleanup();
    else if (!streaming) events.connect();
    // Snapshots sent before a new machine was listed here had nowhere to go.
    else if (otherMachines.machines.some(({ id }) => !known.includes(id))) events.reconnect();
    streaming = show;
  }

  const stopWatching = $effect.root(() => {
    $effect(() => {
      void [machinesStore.self, machinesStore.machines];
      const show = !!showsAllMachines();
      untrack(() => update(show));
    });
  });
  return () => {
    stopWatching();
    events.cleanup();
    streamAllMachines(false);
  };
}
