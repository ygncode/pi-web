import { getJSON } from './api.js';
import { pageMachineId } from './view-machine.svelte.js';

// The hub's machines, from GET /api/machines (always the hub's own API). namesNotice and
// liveTime come only from the piremotecontrol website, see MachineNamesNotice.svelte.
export const machinesStore = $state({
  self: { name: '' },
  machines: [],
  // '' until somebody named it (WorkspaceSettings.svelte).
  workspaceName: '',
  namesNotice: false,
  // { state, usedHours, hours, pauseHours, until }, see LiveTimeNotice.svelte.
  liveTime: null,
  // Said on the line of a machine, also by a website that sends no liveTime.
  isOverLimit: false,
  loaded: false,
  error: '',
});

// Whether the "Add machine" sheet is open.
export const addMachineSheet = $state({ open: false });

export async function refreshMachines({ fetchMachines = () => getJSON('/api/machines') } = {}) {
  try {
    const { self, machines, workspace, namesNotice, liveTime } = await fetchMachines();
    machinesStore.self = self;
    machinesStore.machines = machines;
    machinesStore.workspaceName = workspace?.name || '';
    machinesStore.namesNotice = namesNotice === true;
    machinesStore.liveTime = liveTime || null;
    machinesStore.loaded = true;
    machinesStore.error = '';
  } catch (err) {
    machinesStore.error = err?.message || String(err);
  }
}

// Name of a machine, by default the one this page belongs to. Falls back to its id
// until the list has loaded.
export function currentMachineName(id = pageMachineId()) {
  if (!id) return machinesStore.self?.name || '';
  return machinesStore.machines?.find((machine) => machine.id === id)?.name || id;
}
