import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { tick } from 'svelte';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import AddMachineSheet from './AddMachineSheet.svelte';
import MachineSwitcher from './MachineSwitcher.svelte';
import {
  addMachineSheet,
  machinesStore,
  refreshMachines,
} from '../../shared/machines-store.svelte.js';
import { otherMachines, showAllMachines } from '../../index/other-machines.svelte.js';
import { jsonResponse, pirc, resetMachines, setMachines } from './machines.test-helpers.js';

const q = (selector) => document.querySelector(selector);
const button = () => q('[data-machine-switcher]');
const option = (id) => q(`[data-machine-option="${id}"]`);

function stubList(machines) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => jsonResponse({ self: { name: 'mini' }, machines })),
  );
}

async function openMenu() {
  render(MachineSwitcher);
  await fireEvent.click(button());
  await waitFor(() => expect(document.activeElement.getAttribute('role')).toBe('menuitemradio'));
}

beforeEach(() => {
  stubList([pirc]);
  showAllMachines(false);
});
afterEach(() => {
  cleanup();
  addMachineSheet.open = false;
  resetMachines();
  vi.unstubAllGlobals();
});

describe('MachineSwitcher', () => {
  it('renders nothing until a machine has been added', async () => {
    stubList([]);
    render(MachineSwitcher);
    await refreshMachines();
    await tick();
    expect(machinesStore.loaded).toBe(true);
    expect(button()).toBeNull();
  });

  it('survives a reply without a machine list', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse({})),
    );
    render(MachineSwitcher);
    await refreshMachines();
    await tick();
    expect(machinesStore.loaded).toBe(true);
    expect(button()).toBeNull();
  });

  it('links to every machine with full page loads', async () => {
    setMachines([pirc]);
    await openMenu();
    expect(option('').getAttribute('href')).toBe('/');
    expect(option('').getAttribute('aria-checked')).toBe('true');
    expect(option('pirc').getAttribute('href')).toBe('/m/pirc/');
    expect(option('pirc').getAttribute('aria-checked')).toBe('false');
    for (const link of document.querySelectorAll('[role="menu"] a'))
      expect(link.getAttribute('rel')).toBe('external');
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('keeps "This machine" on the hub while viewing another machine', async () => {
    window.history.replaceState({}, '', '/m/pirc/session?id=a');
    setMachines([pirc]);
    await openMenu();
    expect(button().textContent).toContain('Pi RC');
    expect(option('').getAttribute('href')).toBe('/');
    expect(option('').textContent).toContain('mini');
    expect(option('pirc').getAttribute('aria-checked')).toBe('true');
  });

  it('still offers the hub when the list cannot load', async () => {
    window.history.replaceState({}, '', '/m/pirc/');
    fetch.mockRejectedValue(new Error('down'));
    await openMenu();
    expect(option('')).not.toBeNull();
    await waitFor(() => expect(q('[role="alert"]').textContent).toContain('down'));
  });

  it.each([
    ['ready', 'Ready'],
    ['offline', 'Offline'],
    ['unauthorized', 'Token rejected'],
    ['outdated', 'Needs a pi-web update'],
    ['pi_not_ready', 'pi has no usable model'],
  ])('shows %s in words and keeps it selectable', async (status, label) => {
    stubList([{ ...pirc, status }]);
    setMachines([{ ...pirc, status }]);
    await openMenu();
    expect(option('pirc').textContent).toContain(label);
    expect(option('pirc').dataset.machineStatus).toBe(status);
    expect(option('pirc').getAttribute('href')).toBe('/m/pirc/');
  });

  it('works from the keyboard', async () => {
    setMachines([pirc]);
    await openMenu();
    expect(document.activeElement).toBe(option(''));
    await fireEvent.keyDown(document.activeElement, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(option('pirc'));
    await fireEvent.keyDown(document.activeElement, { key: 'End' });
    expect(document.activeElement).toBe(q('[data-machine-add]'));
    await fireEvent.keyDown(document.activeElement, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(q('[data-machine-all]'));
    await fireEvent.keyDown(document.activeElement, { key: 'ArrowUp' });
    expect(document.activeElement).toBe(q('[data-machine-add]'));
    await fireEvent.keyDown(document.activeElement, { key: 'Escape' });
    expect(q('[role="menu"]')).toBeNull();
    expect(document.activeElement).toBe(button());
  });

  it('adds a machine in a sheet, without leaving the page', async () => {
    window.history.replaceState({}, '', '/m/pirc/session?id=a');
    setMachines([pirc]);
    render(AddMachineSheet);
    await openMenu();
    await fireEvent.click(q('[data-machine-add]'));
    expect(q('[role="menu"]')).toBeNull();
    await waitFor(() => expect(q('[role="dialog"] [data-machine-form]')).not.toBeNull());
    expect(q('[role="dialog"]').textContent).toContain('can run commands');

    fetch.mockClear();
    const type = (name, value) =>
      fireEvent.input(q(`[data-machine-field="${name}"]`), { target: { value } });
    await type('url', 'https://work.x.ts.net');
    await type('token', 'secret');
    await fireEvent.submit(q('[data-machine-form]'));
    await waitFor(() => expect(addMachineSheet.open).toBe(false));
    expect(fetch.mock.calls.map(([url, init]) => [url, init?.method || 'GET'])).toEqual([
      ['/api/machines', 'POST'],
      ['/api/machines', 'GET'],
    ]);
    expect(window.location.pathname).toBe('/m/pirc/session');
  });

  it('closes without loading when the current machine is chosen', async () => {
    setMachines([pirc]);
    await openMenu();
    expect(await fireEvent.click(option(''))).toBe(false);
    expect(q('[role="menu"]')).toBeNull();
  });

  it('switches between all machines and one', async () => {
    setMachines([pirc]);
    await openMenu();
    const all = () => q('[data-machine-all]');
    expect(q('[role^="menuitem"]')).toBe(all());
    expect(all().getAttribute('aria-checked')).toBe('false');
    await fireEvent.click(all());
    expect(q('[role="menu"]')).toBeNull();
    expect(otherMachines.on).toBe(true);
    expect(button().textContent.trim()).toBe('All machines');
    expect(button().getAttribute('aria-label')).toBe('All machines');

    await fireEvent.click(button());
    await waitFor(() => expect(document.activeElement).toBe(all()));
    const checked = [...document.querySelectorAll('[aria-checked="true"]')];
    expect(checked).toEqual([all()]);

    await fireEvent.click(option(''));
    expect(otherMachines.on).toBe(false);
    expect(button().textContent).toContain('mini');
  });
});
