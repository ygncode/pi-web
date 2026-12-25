import { afterEach, expect, it, vi } from 'vitest';
import { machinesStore } from '../shared/machines-store.svelte.js';
import { otherMachines, showAllMachines, syncOtherMachines } from './other-machines.svelte.js';

afterEach(() => {
  machinesStore.machines = [];
  showAllMachines(true);
  syncOtherMachines();
  window.history.replaceState({}, '', '/');
  vi.unstubAllGlobals();
});

it('lists every machine but the one being viewed', async () => {
  const fetchImpl = vi.fn(async () => Response.json({ sessions: [], projects: [] }));
  vi.stubGlobal('fetch', fetchImpl);
  window.history.replaceState({}, '', '/m/pirc/');
  machinesStore.self = { name: 'mini' };
  machinesStore.machines = [
    { id: 'pirc', name: 'pirc', status: 'ready' },
    { id: 'work', name: 'work', status: 'offline' },
  ];
  syncOtherMachines();
  expect(otherMachines.machines.map(({ id }) => id)).toEqual(['', 'work']);
  await vi.waitFor(() =>
    expect(fetchImpl.mock.calls.map(([url]) => url)).toEqual([
      '/api/session-index',
      '/m/work/api/session-index',
    ]),
  );
  showAllMachines(false);
  syncOtherMachines();
  expect(otherMachines.machines).toEqual([]);
});
