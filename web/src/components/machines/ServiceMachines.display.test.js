import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import { jsonResponse, openOptions, pirc, resetMachines } from './machines.test-helpers.js';
import ServiceMachines from './ServiceMachines.svelte';

const input = () => document.querySelector('[data-machine-display]');

afterEach(() => {
  cleanup();
  resetMachines();
  vi.unstubAllGlobals();
});

async function open(displayAllowed, answer) {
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
  await openOptions('pirc');
  return fetchImpl;
}

it('turns it off for one computer, and says what that is', async () => {
  const fetchImpl = await open(true);
  await waitFor(() => expect(input()?.checked).toBe(true));
  expect(document.getElementById(input().getAttribute('aria-describedby')).textContent).toMatch(
    /Theme, language, fonts/,
  );
  await fireEvent.click(input());
  await waitFor(() => expect(input().checked).toBe(false));
  expect(fetchImpl.mock.calls[0][0]).toBe('/api/machines/display');
  expect(JSON.parse(fetchImpl.mock.calls[0][1].body)).toEqual({ id: 'pirc', allowed: false });
});

it('stays on when that was not saved', async () => {
  await open(true, () => jsonResponse({ error: 'no' }, 500));
  await waitFor(() => expect(input()?.checked).toBe(true));
  await fireEvent.click(input());
  await waitFor(() => expect(document.querySelector('[data-machine-error]')).not.toBeNull());
  await waitFor(() => expect(input().disabled).toBe(false));
  expect(input().checked).toBe(true);
});

it('is not there on a website that does not know it', async () => {
  vi.stubGlobal('fetch', async () => jsonResponse({ self: null, machines: [pirc] }));
  render(ServiceMachines, { openPage: vi.fn() });
  await waitFor(() => expect(document.querySelector('[data-machine-row]')).not.toBeNull());
  expect(document.querySelector('[data-machine-options]')).toBeNull();
});
