import { fireEvent, waitFor } from '@testing-library/svelte';
import { addMachineSheet, machinesStore } from '../../shared/machines-store.svelte.js';

export const pirc = {
  id: 'pirc',
  name: 'Pi RC',
  url: 'https://pirc.x.ts.net:31415',
  status: 'ready',
  version: 'v1',
};

export function setMachines(machines = [], self = { name: 'mini' }) {
  Object.assign(machinesStore, {
    self,
    machines,
    namesNotice: false,
    displayNotice: null,
    deletion: null,
    loaded: true,
    error: '',
  });
}

export function resetMachines() {
  Object.assign(addMachineSheet, { open: false, offer: null, asking: null });
  Object.assign(machinesStore, {
    self: { name: '' },
    machines: [],
    workspaceName: '',
    namesNotice: false,
    liveTime: null,
    isOverLimit: false,
    liveTimeRead: '',
    displayNotice: null,
    deletion: null,
    loaded: false,
    error: '',
  });
  window.history.replaceState({}, '', '/');
}

export const jsonResponse = (body, status = 200) => new Response(JSON.stringify(body), { status });

/** Unfolds the options of a machine in the list of the website. */
export async function openOptions(id) {
  const button = () => document.querySelector(`[data-machine-row="${id}"] [data-machine-options]`);
  await waitFor(() => {
    if (!button()) throw new Error(`no options for ${id}`);
  });
  await fireEvent.click(button());
}
