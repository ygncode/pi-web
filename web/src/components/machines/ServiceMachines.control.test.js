import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import { jsonResponse, openOptions, pirc, resetMachines } from './machines.test-helpers.js';
import ServiceMachines from './ServiceMachines.svelte';

const option = () => document.querySelector('[data-machine-control]');
const input = () => option()?.querySelector('input');

afterEach(() => {
  cleanup();
  resetMachines();
  vi.unstubAllGlobals();
});

async function open(machine, answer = () => jsonResponse({ ok: true })) {
  let shown = { ...pirc, control: 2, controlOn: true, controlAllowed: true, ...machine };
  vi.stubGlobal('fetch', async () => jsonResponse({ self: null, machines: [shown] }));
  const fetchImpl = vi.fn(async (_url, { body }) => {
    const res = answer();
    if (res.ok) shown = { ...shown, controlAllowed: JSON.parse(body).allowed };
    return res;
  });
  render(ServiceMachines, { fetchImpl, openPage: vi.fn() });
  await openOptions('pirc');
  return fetchImpl;
}

it('switches it off for one computer, without a question', async () => {
  const fetchImpl = await open();
  await waitFor(() => expect(input()?.checked).toBe(true));
  expect(option().textContent).toContain('run commands');
  await fireEvent.click(input());
  await waitFor(() => expect(input().checked).toBe(false));
  expect(fetchImpl).toHaveBeenCalledTimes(1);
  expect(fetchImpl.mock.calls[0][0]).toBe('/api/machines/control');
  expect(JSON.parse(fetchImpl.mock.calls[0][1].body)).toEqual({ id: 'pirc', allowed: false });
});

it('stays on, and says so, when that was not saved', async () => {
  await open({}, () => jsonResponse({ error: 'no' }, 500));
  await waitFor(() => expect(input()?.checked).toBe(true));
  await fireEvent.click(input());
  await waitFor(() => expect(document.querySelector('[data-machine-error]')).not.toBeNull());
  await waitFor(() => expect(input().disabled).toBe(false));
  expect(input().checked).toBe(true);
});

it.each([
  ['switched off on the computer', { controlOn: false }, 'remote control on'],
  ['an older pi-web', { control: 1 }, 'too old'],
  ['offline', { status: 'offline', control: 0, controlOn: null }, ''],
])('says why nothing works: %s', async (_name, machine, text) => {
  await open(machine);
  await waitFor(() => expect(input()).not.toBeNull());
  if (text) expect(option().textContent).toContain(text);
  else expect(option().textContent).not.toMatch(/too old|remote control on/);
});

it('is not there on a website that does not offer it', async () => {
  await open({ controlAllowed: undefined, displayAllowed: true });
  expect(option()).toBeNull();
});
