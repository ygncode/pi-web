import { afterEach, expect, it } from 'vitest';
import { currentMachineName, machinesStore, refreshMachines } from './machines-store.svelte.js';

const machines = [{ id: 'pirc', name: 'Pi RC', url: 'https://pirc.x.ts.net', status: 'ready' }];

afterEach(() => window.history.replaceState({}, '', '/'));

it('names the current machine', async () => {
  window.history.replaceState({}, '', '/m/pirc/');
  expect(currentMachineName()).toBe('pirc');
  await refreshMachines({ fetchMachines: async () => ({ self: { name: 'mini' }, machines }) });
  expect(currentMachineName()).toBe('Pi RC');
  window.history.replaceState({}, '', '/');
  expect(currentMachineName()).toBe('mini');
});

it('survives a reply without names or a list', async () => {
  await refreshMachines({ fetchMachines: async () => ({}) });
  expect(currentMachineName()).toBe('');
  window.history.replaceState({}, '', '/m/pirc/');
  expect(currentMachineName()).toBe('pirc');
});

it('keeps the last list when a refresh fails', async () => {
  await refreshMachines({ fetchMachines: async () => ({ self: { name: 'mini' }, machines }) });
  await refreshMachines({ fetchMachines: () => Promise.reject(new Error('down')) });
  expect(machinesStore.machines).toHaveLength(1);
  expect(machinesStore.error).toBe('down');
});
