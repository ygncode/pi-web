import { getJSON } from './api.js';
import { pageMachineId } from './view-machine.svelte.js';

// The hub's machines, from GET /api/machines (always the hub's own API).
export const machinesStore = $state({ self: { name: '' }, machines: [], loaded: false, error: '' });

// Whether the "Add machine" sheet is open.
export const addMachineSheet = $state({ open: false });

export async function refreshMachines({ fetchMachines = () => getJSON('/api/machines') } = {}) {
  try {
    const { self, machines } = await fetchMachines();
    machinesStore.self = self;
    machinesStore.machines = machines;
    machinesStore.loaded = true;
    machinesStore.error = '';
  } catch (err) {
    machinesStore.error = err?.message || String(err);
  }
}

// Name of a machine, by default the one this page belongs to. Falls back to its id until the list
// has loaded.
export function currentMachineName(id = pageMachineId()) {
  if (!id) return machinesStore.self?.name || '';
  return machinesStore.machines?.find((machine) => machine.id === id)?.name || id;
}
