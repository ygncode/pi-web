import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import { jsonResponse, pirc, resetMachines } from './machines.test-helpers.js';
import ServiceMachines from './ServiceMachines.svelte';

const row = () => document.querySelector('[data-machine-row="pirc"]');

afterEach(() => {
  cleanup();
  resetMachines();
  vi.unstubAllGlobals();
});

it('says what a terminal means before a machine is added, and how to turn it off', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => jsonResponse({ self: null, machines: [] })),
  );
  const fetchImpl = vi.fn(async () =>
    jsonResponse({ code: 'c', command: 'run-this', expiresAt: Date.now() + 60_000 }),
  );
  render(ServiceMachines, { fetchImpl, openPage: vi.fn() });
  await fireEvent.click(document.querySelector('[data-machine-add-button]'));
  await waitFor(() => expect(document.querySelector('[data-machine-command]')).not.toBeNull());
  const notice = document.querySelector('[data-machine-terminal-notice]').textContent;
  expect(notice).toMatch(
    /real shell.*No session records it.*limits.*passwords.*through this website/,
  );
  expect(notice).toContain('~/.pi/agent/bin/pi-web remote terminal off');
  expect(document.querySelector('[data-machine-updates-notice]').textContent).toMatch(
    /start updates of pi-web.*running responses and every open terminal/,
  );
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
  const line = document.querySelector('[data-machine-terminal]');
  expect(line?.dataset.machineTerminal).toBe(state);
  expect(line?.querySelector('code').textContent).toBe(command);
});

it('waits until a new machine is connected, not only listed', async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  let machines = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => jsonResponse({ self: null, machines })),
  );
  const fetchImpl = vi.fn(async () =>
    jsonResponse({ code: 'c', command: 'run-this', expiresAt: Date.now() + 60_000 }),
  );
  const adding = () => document.querySelector('[data-machine-adding]');
  render(ServiceMachines, { fetchImpl, openPage: vi.fn() });
  await fireEvent.click(document.querySelector('[data-machine-add-button]'));
  await waitFor(() => expect(adding()).not.toBeNull());
  machines = [{ ...pirc, status: 'offline' }];
  await vi.advanceTimersByTimeAsync(3100);
  expect(adding()).not.toBeNull();
  machines = [pirc];
  await vi.advanceTimersByTimeAsync(3100);
  await waitFor(() => expect(adding()).toBeNull());
  expect(row().querySelector('[data-status]').dataset.status).toBe('ready');
  vi.useRealTimers();
});
