import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, render, waitFor } from '@testing-library/svelte';
import { jsonResponse, openOptions, pirc, resetMachines } from './machines.test-helpers.js';
import ServiceMachines from './ServiceMachines.svelte';

const row = () => document.querySelector('[data-machine-row="pirc"]');

afterEach(() => {
  cleanup();
  resetMachines();
  vi.unstubAllGlobals();
});

it.each([
  [true, 'on', '~/.pi/agent/bin/pi-web remote terminal off'],
  [false, 'off', '~/.pi/agent/bin/pi-web remote terminal on'],
  [null, undefined, undefined],
])('shows the terminal of a machine that said %s', async (terminal, state, command) => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => jsonResponse({ self: null, machines: [{ ...pirc, terminal }] })),
  );
  render(ServiceMachines, { openPage: vi.fn() });
  await waitFor(() => expect(row()).not.toBeNull());
  if (state) await openOptions('pirc');
  const line = document.querySelector('[data-machine-terminal]');
  expect(line?.dataset.machineTerminal).toBe(state);
  expect(line?.querySelector('code').textContent).toBe(command);
  expect(!!document.querySelector('[data-machine-options]')).toBe(!!state);
});
