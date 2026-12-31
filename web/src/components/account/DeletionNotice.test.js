import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import { machinesStore } from '../../shared/machines-store.svelte.js';
import { jsonResponse, resetMachines } from '../machines/machines.test-helpers.js';
import DeletionNotice from './DeletionNotice.svelte';

const at = Date.UTC(2027, 0, 7, 12);
const q = (selector) => document.querySelector(selector);
function open(deletion, fetchImpl = vi.fn(async () => jsonResponse({ ok: true }))) {
  machinesStore.deletion = deletion;
  render(DeletionNotice, { fetchImpl });
  return fetchImpl;
}
beforeEach(() => {
  // jsdom has none, and measures nothing.
  const none = { observe() {}, unobserve() {}, disconnect() {} };
  vi.stubGlobal('ResizeObserver', function ResizeObserver() {
    return none;
  });
});
afterEach(() => {
  cleanup();
  localStorage.clear();
  resetMachines();
  vi.unstubAllGlobals();
});

it('is there only while a deletion is asked, and gets smaller but does not close', async () => {
  open(null);
  expect(q('[data-deletion]')).toBeNull();
  const space = () => document.documentElement.style.getPropertyValue('--deletion-space');
  expect(space()).toBe('');
  machinesStore.deletion = { at, firm: true, mine: false };
  await waitFor(() => expect(q('[data-deletion]').textContent).toContain('2027'));
  expect(q('[data-deletion]').textContent).toMatch(/Change the password of your mailbox/);
  expect(space()).toMatch(/px$/);
  await fireEvent.click(q('[data-deletion-toggle]'));
  expect(q('[data-deletion]').textContent).toContain('2027');
  expect(q('[data-deletion]').textContent).not.toMatch(/mailbox/);
  // Small again after a reload, but not for another day.
  cleanup();
  open({ at, firm: true, mine: false });
  expect(q('[data-deletion]').textContent).not.toMatch(/mailbox/);
  cleanup();
  open({ at: at + 864e5, firm: true, mine: false });
  expect(q('[data-deletion]').textContent).toMatch(/mailbox/);
});

it('has no button to stop one of the first week, but in the browser that asked', async () => {
  open({ at, firm: true, mine: false });
  expect(q('[data-deletion-stop]')).toBeNull();
  cleanup();
  vi.stubGlobal('fetch', async () => jsonResponse({ self: null, machines: [] }));
  const fetchImpl = open({ at, firm: true, mine: true });
  await fireEvent.click(q('[data-deletion-stop]'));
  expect(fetchImpl).toHaveBeenCalledWith('/auth/start-over/withdraw', { method: 'POST' });
  await waitFor(() => expect(q('[data-deletion]')).toBeNull());
});

it('keeps the account, and stays when that failed', async () => {
  vi.stubGlobal('fetch', async () => jsonResponse({ self: null, machines: [] }));
  const fetchImpl = open(
    { at, firm: false, mine: false },
    vi.fn(async () => jsonResponse({}, 500)),
  );
  await fireEvent.click(q('[data-deletion-stop]'));
  await waitFor(() => expect(q('[role="alert"]').textContent).toMatch(/did not work/));
  fetchImpl.mockImplementation(async () => jsonResponse({ ok: true }));
  await fireEvent.click(q('[data-deletion-stop]'));
  expect(fetchImpl).toHaveBeenLastCalledWith('/api/account/keep', { method: 'POST' });
  await waitFor(() => expect(q('[data-deletion]')).toBeNull());
});
