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

  describe('on the website', () => {
    beforeEach(() =>
      document.head.insertAdjacentHTML('beforeend', '<meta name="pi-web-service" content="1">'),
    );
    afterEach(() => document.head.querySelector('meta[name="pi-web-service"]').remove());
    const show = (code) => {
      render(MachineUnavailable, { code, onRetry: () => {} });
      return q('[data-machine-unavailable]').textContent;
    };

    it('does not speak of Tailscale, nor of a machine of its own', () => {
      setMachines([pirc], null);
      const text = show('machine_offline');
      expect(text).toContain('connected to the internet and running pi-web');
      expect(text).not.toMatch(/Tailscale|this machine/);
      expect(q('[data-machine-back]')).toBeNull();
    });

    it('does not offer one either before the list has loaded', () => {
      resetMachines();
      window.history.replaceState({}, '', '/m/pirc/');
      show('machine_offline');
      expect(q('[data-machine-back]')).toBeNull();
    });

    it('leads to another computer that is ready', () => {
      const away = { ...pirc, id: 'away', name: 'Away', status: 'offline' };
      setMachines([pirc, away, { ...pirc, id: 'studio', name: 'Studio' }], null);
      show('machine_offline');
      expect(q('[data-machine-back]').textContent).toBe('Open Studio');
      expect(q('[data-machine-back]').getAttribute('href')).toBe('/m/studio/?newest');
    });

    it('leads to the settings from an unknown computer when there is no other', () => {
      setMachines([], null);
      expect(show('machine_unknown')).toContain('removed from your account');
      expect(q('.btn-primary')).toBe(q('[data-machine-settings]'));
    });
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

  it('retries, and keeps the hub reachable', async () => {
    const onRetry = vi.fn();
    render(MachineUnavailable, { code: 'machine_offline', onRetry });
    await fireEvent.click(q('[data-machine-retry]'));
    expect(onRetry).toHaveBeenCalledOnce();
    expect(q('[data-machine-back]').getAttribute('href')).toBe('/?newest');
    expect(q('[data-machine-settings]').getAttribute('href')).toBe('/settings?section=machines');
  });
});
