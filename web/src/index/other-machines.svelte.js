// The "All machines" view: the session lists of every machine except the one
// this page belongs to, which stays in `sessionIndex`.
import { SvelteMap } from 'svelte/reactivity';
import { getJSON } from '../shared/api.js';
import { apiUrl, currentMachineId } from '../shared/machine.js';
import { machinesStore } from '../shared/machines-store.svelte.js';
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
