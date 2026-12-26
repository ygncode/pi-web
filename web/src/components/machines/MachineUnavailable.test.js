import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/svelte';
import MachineUnavailable from './MachineUnavailable.svelte';
import { pirc, resetMachines, setMachines } from './machines.test-helpers.js';

const q = (selector) => document.querySelector(selector);

beforeEach(() => {
  window.history.replaceState({}, '', '/m/pirc/');
  setMachines([pirc]);
});
afterEach(() => {
  cleanup();
  resetMachines();
});

describe('MachineUnavailable', () => {
  it.each([
    ['machine_offline', 'Pi RC is offline', '[data-machine-retry]'],
    ['machine_unauthorized', 'Pi RC rejected its token', '[data-machine-settings]'],
    ['machine_unknown', 'Machine not found', '[data-machine-back]'],
  ])('explains %s and leads with the way out', (code, title, primary) => {
    render(MachineUnavailable, { code, onRetry: () => {} });
    expect(q('[data-machine-unavailable]').dataset.machineUnavailable).toBe(code);
    expect(q('h1').textContent).toBe(title);
    expect(document.querySelectorAll('.btn-primary')).toHaveLength(1);
    expect(q('.btn-primary')).toBe(q(primary));
  });

  it('shows that it is checking, without a second check at once', async () => {
    let finish;
    const onRetry = vi.fn(() => new Promise((resolve) => (finish = resolve)));
    render(MachineUnavailable, { code: 'machine_offline', onRetry });
    await fireEvent.click(q('[data-machine-retry]'));
    await fireEvent.click(q('[data-machine-retry]'));
    expect(onRetry).toHaveBeenCalledOnce();
    expect(q('[data-machine-retry]').textContent).toBe('Checking…');
    finish();
    await waitFor(() => expect(q('[data-machine-retry]').textContent).toBe('Try again'));
  });

  it('retries, and keeps the hub and the switcher reachable', async () => {
    const onRetry = vi.fn();
    render(MachineUnavailable, { code: 'machine_offline', onRetry });
    await fireEvent.click(q('[data-machine-retry]'));
    expect(onRetry).toHaveBeenCalledOnce();
    expect(q('[data-machine-switcher]')).not.toBeNull();
    expect(q('[data-machine-back]').getAttribute('href')).toBe('/');
    expect(q('[data-machine-settings]').getAttribute('href')).toBe('/settings?section=machines');
  });
});
