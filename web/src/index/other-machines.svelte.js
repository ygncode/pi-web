// The "All machines" view: the session lists of every machine except the one
// this page belongs to.
import { untrack } from 'svelte';
import { createAppEvents, streamAllMachines } from '../shared/app-events.js';
import { machinesStore, refreshMachines } from '../shared/machines-store.svelte.js';
import { normalizeDelta, normalizeRunning } from '../shared/status-events.js';
import { machineGeneration } from '../shared/machine-generation.svelte.js';
import { pageMachineId } from '../shared/view-machine.svelte.js';
import { machineSessions } from './machine-sessions.svelte.js';

const ALL_VIEW_KEY = 'pi-web:v1:machines:all-view';

function storedAllView() {
  try {
    return globalThis.localStorage?.getItem(ALL_VIEW_KEY) !== 'false';
  } catch {
    return true;
  }
}

// `on` is the user's choice, on by default. `machines` is filled while the view
// is shown: [{ id, name, status, index, running, unseenDone }], the hub (id '') first.
// The last three come from machineSessions().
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

// Brings `machines` in line with machinesStore and the page's machine. The router
// calls it in the same step as it changes that machine, so that no machine is ever
// listed twice or missing.
export function syncOtherMachines() {
  const currentId = pageMachineId();
  const wanted = showsAllMachines()
    ? [
        // On the website there is no machine of its own: `self` is null.
        ...(machinesStore.self ? [{ id: '', name: machinesStore.self.name, status: 'ready' }] : []),
        ...machinesStore.machines,
      ]
    : [];
  otherMachines.machines = wanted
    .filter(({ id }) => id !== currentId)
    .map(({ id, name, status }) => {
      const machine = otherMachines.machines.find((known) => known.id === id);
      const { index, running, unseenDone } = machineSessions(id);
      if (machine?.index === index) return Object.assign(machine, { name, status });
      // A list from an earlier visit is brought up to date by the stream's hello.
      if (!index.loaded) index.load();
      return { id, name, status, index, running, unseenDone };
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
    if (snapshot) machineSessions(id).applySnapshot(snapshot);
  }
  if (event === 'status-delta') {
    const delta = normalizeDelta(data);
    if (delta) machineSessions(id).applyDelta(delta);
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
  let streamedFrom;

  function update(show, pageMachine) {
    const known = otherMachines.machines.map(({ index }) => index);
    syncOtherMachines();
    streamAllMachines(show);
    const moved = pageMachine !== streamedFrom;
    streamedFrom = pageMachine;
    if (!show || moved) events.cleanup();
    if (show && (moved || !streaming)) events.connect();
    // Snapshots sent before a new machine (or a new computer under a known id) was
    // listed here had nowhere to go.
    else if (otherMachines.machines.some(({ index }) => !known.includes(index))) events.reconnect();
    streaming = show;
  }

  const stopWatching = $effect.root(() => {
    $effect(() => {
      void [machinesStore.self, machinesStore.machines];
      // Raised by the router, which may do so only after this ran.
      for (const { id } of machinesStore.machines || []) machineGeneration(id);
      const show = !!showsAllMachines();
      const pageMachine = pageMachineId();
      untrack(() => update(show, pageMachine));
    });
  });
  return () => {
    stopWatching();
    events.cleanup();
    streamAllMachines(false);
  };
}
