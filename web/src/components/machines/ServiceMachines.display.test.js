import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import { jsonResponse, pirc, resetMachines } from './machines.test-helpers.js';
import ServiceMachines from './ServiceMachines.svelte';

const input = () => document.querySelector('[data-machine-display]');

afterEach(() => {
  cleanup();
  resetMachines();
  vi.unstubAllGlobals();
});

function open(displayAllowed, answer) {
  let allowed = displayAllowed;
  vi.stubGlobal('fetch', async () =>
    jsonResponse({
      self: null,
      machines: [{ ...pirc, displayAllowed: allowed }],
      displayNotice: false,
    }),
  );
  const fetchImpl = vi.fn(async (_url, { body }) => {
    if (answer) return answer();
    allowed = JSON.parse(body).allowed;
    return jsonResponse({ ok: true });
  });
  render(ServiceMachines, { fetchImpl, openPage: vi.fn() });
  return fetchImpl;
}

it('turns it off for one computer, and says that adding it again starts with on', async () => {
  const fetchImpl = open(true);
  await waitFor(() => expect(input()?.checked).toBe(true));
  expect(document.getElementById(input().getAttribute('aria-describedby')).textContent).toMatch(
    /remove and add again starts with this on/,
  );
  await fireEvent.click(input());
  await waitFor(() => expect(input().checked).toBe(false));
  expect(fetchImpl.mock.calls[0][0]).toBe('/api/machines/display');
  expect(JSON.parse(fetchImpl.mock.calls[0][1].body)).toEqual({ id: 'pirc', allowed: false });
});

it('stays on when that was not saved', async () => {
  open(true, () => jsonResponse({ error: 'no' }, 500));
  await waitFor(() => expect(input()?.checked).toBe(true));
  await fireEvent.click(input());
  await waitFor(() => expect(document.querySelector('[data-machine-error]')).not.toBeNull());
  await waitFor(() => expect(input().disabled).toBe(false));
  expect(input().checked).toBe(true);
});

it('is not there on a website that does not know it', async () => {
  open(undefined);
  await waitFor(() => expect(document.querySelector('[data-machine-row]')).not.toBeNull());
  expect(input()).toBeNull();
});

it('is said before a machine is added', async () => {
  open(true, () => jsonResponse({ code: 'c', command: 'run', expiresAt: Date.now() + 60_000 }));
  await waitFor(() => expect(input()).not.toBeNull());
  await fireEvent.click(document.querySelector('[data-machine-add-button]'));
  await waitFor(() =>
    expect(document.querySelector('[data-machine-display-notice]')?.textContent).toMatch(
      /also for one you removed before/,
    ),
  );
});

it('has the notice in the list, where it covers nothing', async () => {
  vi.stubGlobal('fetch', async () =>
    jsonResponse({
      self: null,
      machines: [{ ...pirc, displayAllowed: true }],
      namesNotice: true,
      displayNotice: true,
    }),
  );
  const fetchImpl = vi.fn(async () => jsonResponse({ ok: true }));
  render(ServiceMachines, { fetchImpl, openPage: vi.fn() });
  await waitFor(() =>
    expect(document.querySelector('[data-service-machines] [data-machine-names]')).not.toBeNull(),
  );
  await fireEvent.click(document.querySelector('[data-machine-names] button'));
  await waitFor(() =>
    expect(fetchImpl.mock.calls.map(([url]) => url)).toEqual([
      '/api/machines/names-told',
      '/api/machines/display-told',
    ]),
  );
});
