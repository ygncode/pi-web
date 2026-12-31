// On the piremotecontrol website, on a phone: the notice about names and display
// settings must not cover the menu, which leads to the switch it speaks of.
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import { jsonResponse, pirc, resetMachines } from '../components/machines/machines.test-helpers.js';
import MachineNamesNotice from '../components/machines/MachineNamesNotice.svelte';
import SettingsPage from './SettingsPage.svelte';

const notices = () => [...document.querySelectorAll('[data-machine-names]')];
const floating = () => notices().filter((notice) => notice.matches('.terminal-new'));

afterEach(() => {
  cleanup();
  resetMachines();
  document.head.querySelector('meta[name="pi-web-service"]')?.remove();
  vi.unstubAllGlobals();
  window.history.replaceState({}, '', '/');
});

function open({ phone }) {
  document.head.insertAdjacentHTML('beforeend', '<meta name="pi-web-service" content="1">');
  vi.stubGlobal('matchMedia', () => ({
    matches: phone,
    addEventListener() {},
    removeEventListener() {},
  }));
  vi.stubGlobal('fetch', async (url) =>
    jsonResponse(
      String(url) === '/api/machines'
        ? { self: null, machines: [pirc], namesNotice: true, displayNotice: true }
        : {},
    ),
  );
  window.history.replaceState({}, '', '/settings');
  render(MachineNamesNotice); // the one of App.svelte
  render(SettingsPage);
}

it('is below the menu on a phone, and floats over a section', async () => {
  open({ phone: true });
  await waitFor(() => expect(notices()).toHaveLength(1));
  expect(floating()).toHaveLength(0);
  const menu = document.querySelector('.settings-sidebar');
  expect(menu.compareDocumentPosition(notices()[0])).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  await fireEvent.click(document.querySelector('[data-settings-nav="language"]'));
  await waitFor(() => expect(floating()).toHaveLength(1));
  expect(notices()).toHaveLength(1);
});

it('floats beside the menu on a larger screen', async () => {
  open({ phone: false });
  await waitFor(() => expect(floating()).toHaveLength(1));
  expect(notices()).toHaveLength(1);
});
