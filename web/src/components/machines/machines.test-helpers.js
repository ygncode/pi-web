import { machinesStore } from '../../shared/machines-store.svelte.js';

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
