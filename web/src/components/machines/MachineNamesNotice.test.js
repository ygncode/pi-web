import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import { machinesStore } from '../../shared/machines-store.svelte.js';
import { jsonResponse, pirc, resetMachines, setMachines } from './machines.test-helpers.js';
import MachineNamesNotice from './MachineNamesNotice.svelte';
import { markTerminalsTold } from './terminal-told.svelte.js';

const notice = () => document.querySelector('[data-machine-names]');

beforeEach(() => {
  localStorage.clear();
  setMachines([pirc], null);
});
afterEach(() => {
  cleanup();
  resetMachines();
  vi.unstubAllGlobals();
});

it('is there only when the website asks for it', () => {
  render(MachineNamesNotice);
  expect(notice()).toBeNull();
});

it('goes once the website has saved that it was read', async () => {
  machinesStore.namesNotice = true;
  vi.stubGlobal('fetch', async () => jsonResponse({ self: null, machines: [pirc] }));
  const fetchImpl = vi.fn(async () => jsonResponse({ ok: true }));
  render(MachineNamesNotice, { fetchImpl });
  expect(notice().textContent).toMatch(/names.*online/s);
  await fireEvent.click(notice().querySelector('button'));
  expect(fetchImpl).toHaveBeenCalledWith('/api/machines/names-told', { method: 'POST' });
  await waitFor(() => expect(notice()).toBeNull());
});

it('stays and says so when that fails', async () => {
  machinesStore.namesNotice = true;
  render(MachineNamesNotice, { fetchImpl: async () => jsonResponse({}, 500) });
  await fireEvent.click(notice().querySelector('button'));
  await waitFor(() => expect(notice().querySelector('[role="alert"]')).not.toBeNull());
  expect(notice().querySelector('button').disabled).toBe(false);
});

it('waits until the notice about terminals was read', async () => {
  const machine = { ...pirc, id: 'waits', terminal: true };
  setMachines([machine], null);
  machinesStore.namesNotice = true;
  render(MachineNamesNotice);
  expect(notice()).toBeNull();
  markTerminalsTold([machine]);
  await waitFor(() => expect(notice()).not.toBeNull());
});
