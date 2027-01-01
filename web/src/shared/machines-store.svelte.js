import { getJSON } from './api.js';
import { pageMachineId } from './view-machine.svelte.js';

// The hub's machines, from GET /api/machines (always the hub's own API). namesNotice,
// displayNotice (MachineNamesNotice.svelte) and liveTime (LiveTimeNotice.svelte) come only
// from the piremotecontrol website.
export const machinesStore = $state({
  self: { name: '' },
  machines: [],
  // '' until somebody named it (WorkspaceSettings.svelte).
  workspaceName: '',
  namesNotice: false,
  // { state, usedHours, hours, pauseHours, until }
  liveTime: null,
  // Said on the line of a machine, also by a website that sends no liveTime.
  isOverLimit: false,
  liveTimeRead: '', // which notice about it was closed, until the page is loaded again
  displayNotice: null, // null: this website lets no computer change how it looks
  deletion: null, // DeletionNotice.svelte, also only from the website
  loaded: false,
  error: '',
});

// The "Add machine" sheet. `offer` is the website's open code: { command, expiresAt, before },
// `asking` the request for it while it is on its way.
export const addMachineSheet = $state({ open: false, offer: null, asking: null });

export async function refreshMachines({ fetchMachines = () => getJSON('/api/machines') } = {}) {
  try {
    const { self, machines, workspace, namesNotice, displayNotice, liveTime, deletion } =
      await fetchMachines();
    machinesStore.self = self;
    machinesStore.machines = machines;
    machinesStore.workspaceName = workspace?.name || '';
    machinesStore.namesNotice = namesNotice === true;
    machinesStore.liveTime = liveTime || null;
    machinesStore.displayNotice = displayNotice ?? null;
    machinesStore.deletion = deletion ?? null;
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
