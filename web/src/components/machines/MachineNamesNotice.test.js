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

it.each([
  [true, true, ['names-told', 'display-told']],
  [false, true, ['display-told']],
  [true, false, ['names-told']],
])('confirms only what it told (names %s, display %s)', async (names, display, told) => {
  machinesStore.namesNotice = names;
  machinesStore.displayNotice = display;
  vi.stubGlobal('fetch', async () =>
    jsonResponse({ self: null, machines: [pirc], displayNotice: false }),
  );
  const fetchImpl = vi.fn(async () => jsonResponse({ ok: true }));
  render(MachineNamesNotice, { fetchImpl });
  expect(!!notice().querySelector('[data-names-notice]')).toBe(names);
  expect(!!notice().querySelector('[data-display-notice]')).toBe(display);
  if (display)
    expect(notice().textContent).toMatch(/turn it off for each one.*Settings → Machines/s);
  await fireEvent.click(notice().querySelector('button'));
  await waitFor(() => expect(notice()).toBeNull());
  expect(fetchImpl.mock.calls.map(([url]) => url)).toEqual(told.map((w) => `/api/machines/${w}`));
});

it('is part of the page in Settings → Machines, and floats again after it', async () => {
  machinesStore.namesNotice = true;
  machinesStore.displayNotice = true;
  const all = () => document.querySelectorAll('[data-machine-names]');
  render(MachineNamesNotice);
  expect(notice().classList.contains('terminal-new')).toBe(true);
  const page = render(MachineNamesNotice, { inPage: true });
  await waitFor(() => expect(all()).toHaveLength(1));
  expect(notice().classList.contains('terminal-new')).toBe(false);
  expect(notice().textContent).toMatch(/names.*turn it off for each one/s);
  page.unmount();
  await waitFor(() => expect(notice()?.classList.contains('terminal-new')).toBe(true));
});
