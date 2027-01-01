import { afterEach, beforeEach, expect, it } from 'vitest';
import { tick } from 'svelte';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import { addMachineSheet } from '../../shared/machines-store.svelte.js';
import { pirc, resetMachines, setMachines } from './machines.test-helpers.js';
import TerminalNotice from './TerminalNotice.svelte';

const notice = () => document.querySelector('[data-terminal-new]');

function visit(machines) {
  cleanup();
  setMachines(machines, null);
  render(TerminalNotice);
}

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  resetMachines();
});

it('tells once about each machine that has a terminal, with the way to turn it off', async () => {
  const old = { ...pirc, terminal: true };
  visit([old]);
  expect(notice().textContent).toMatch(/Pi RC.*real shell.*passwords.*through this website/s);
  expect(notice().querySelector('code').textContent).toBe(
    '~/.pi/agent/bin/pi-web remote terminal off',
  );
  visit([old]);
  expect(notice()).not.toBeNull(); // Not read yet.
  await fireEvent.click(notice().querySelector('button'));
  expect(notice()).toBeNull();
  visit([old]);
  expect(notice()).toBeNull();
  visit([old, { ...pirc, id: 'other', name: 'Studio', terminal: true }]);
  expect(notice().textContent).toContain('Studio');
  expect(notice().textContent).not.toContain('Pi RC');
});

it('says nothing about a machine without one, or that does not say', () => {
  visit([
    { ...pirc, id: 'a', terminal: false },
    { ...pirc, id: 'b', terminal: null },
    { ...pirc, id: 'c' },
  ]);
  expect(notice()).toBeNull();
});

it('waits until Add machine is closed', async () => {
  addMachineSheet.open = true;
  visit([{ ...pirc, terminal: true }]);
  expect(notice()).toBeNull();
  addMachineSheet.open = false;
  await tick();
  expect(notice()).not.toBeNull();
});
