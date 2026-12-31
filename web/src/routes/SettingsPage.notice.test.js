// On the piremotecontrol website: its notices must not cover what is in Settings.
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import { jsonResponse, pirc, resetMachines } from '../components/machines/machines.test-helpers.js';
import SettingsPage from './SettingsPage.svelte';

const q = (selector) => document.querySelector(selector);
const inPage = (notice) => q(`.website-notices ${notice}`);
const isBefore = (first, second) =>
  first.compareDocumentPosition(second) === Node.DOCUMENT_POSITION_FOLLOWING;

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  resetMachines();
  q('meta[name="pi-web-service"]')?.remove();
  vi.unstubAllGlobals();
  window.history.replaceState({}, '', '/');
});

it.each([true, false])('has them between the menu and the section, phone: %s', async (phone) => {
  document.head.insertAdjacentHTML('beforeend', '<meta name="pi-web-service" content="1">');
  vi.stubGlobal('matchMedia', () => ({
    matches: phone,
    addEventListener() {},
    removeEventListener() {},
  }));
  const machines = [{ ...pirc, id: `new-${phone}`, terminal: true }];
  vi.stubGlobal('fetch', async (url) =>
    jsonResponse(
      String(url) === '/api/machines'
        ? { self: null, machines, namesNotice: true, displayNotice: true }
        : {},
    ),
  );
  window.history.replaceState({}, '', '/settings');
  render(SettingsPage);
  await waitFor(() => expect(inPage('[data-terminal-new]')).not.toBeNull());
  expect(q('[data-machine-names]')).toBeNull();
  await fireEvent.click(inPage('[data-terminal-new] button'));
  await waitFor(() => expect(inPage('[data-machine-names]')).not.toBeNull());
  expect(isBefore(q('.settings-sidebar'), q('[data-machine-names]'))).toBe(true);
  expect(isBefore(q('[data-machine-names]'), q('.settings-pane'))).toBe(true);
  await fireEvent.click(q('[data-settings-nav="language"]'));
  expect(document.querySelectorAll('[data-machine-names]')).toHaveLength(1);
});

it('has none on a pi-web of its own', () => {
  vi.stubGlobal('fetch', async () => jsonResponse({}));
  render(SettingsPage);
  expect(q('.website-notices')).toBeNull();
});
