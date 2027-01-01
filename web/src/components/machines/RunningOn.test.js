import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import RunningOn from './RunningOn.svelte';
import { SYSTEM_USAGE_KEY } from '../../shared/system-usage.js';
import { jsonResponse, pirc, resetMachines, setMachines } from './machines.test-helpers.js';

const line = () => document.querySelector('[data-composer-machine]');
const button = () => line().querySelector('button');
const popover = () => document.querySelector('[role="dialog"]');
const text = () => popover().textContent.replace(/\s+/g, ' ').trim();
const asked = () =>
  fetch.mock.calls.map(([url]) => url).filter((url) => url.endsWith('/api/system-usage'));

let machines;
let answer;

async function toggle() {
  await fireEvent.click(button());
  await vi.advanceTimersByTimeAsync(0);
}

beforeEach(() => {
  vi.useFakeTimers();
  machines = [pirc];
  answer = () => jsonResponse({ cpuPercent: 7.4, memoryPercent: 58.6 });
  setMachines(machines);
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url) =>
      url.endsWith('/api/system-usage')
        ? answer()
        : jsonResponse({ self: { name: 'mini' }, machines }),
    ),
  );
});

afterEach(() => {
  cleanup();
  resetMachines();
  localStorage.removeItem(SYSTEM_USAGE_KEY);
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('RunningOn', () => {
  it("shows that machine's CPU and memory, and asks only while open", async () => {
    render(RunningOn, { machineId: 'pirc' });
    expect(line().textContent).toBe('Running on Pi RC');
    expect(button().textContent).toBe('Pi RC');
    expect(button().getAttribute('aria-label')).toBe('CPU and memory in use on Pi RC');
    await vi.advanceTimersByTimeAsync(6000);
    expect(fetch).not.toHaveBeenCalled();

    await toggle();
    expect(button().getAttribute('aria-expanded')).toBe('true');
    expect(text()).toContain('CPU 7% MEM 59%');
    expect(document.activeElement).toBe(popover());
    await vi.advanceTimersByTimeAsync(2000);
    expect(asked()).toEqual(['/m/pirc/api/system-usage', '/m/pirc/api/system-usage']);

    await toggle();
    expect(popover()).toBeNull();
    await vi.advanceTimersByTimeAsync(6000);
    expect(asked()).toHaveLength(2);
  });

  it('closes with Escape, back on the button, and with a press elsewhere', async () => {
    render(RunningOn, { machineId: 'pirc' });
    await toggle();
    await fireEvent.keyDown(popover(), { key: 'Escape' });
    expect(popover()).toBeNull();
    expect(document.activeElement).toBe(button());

    await toggle();
    await fireEvent.pointerDown(popover());
    expect(popover()).not.toBeNull();
    await fireEvent.pointerDown(document.body);
    expect(popover()).toBeNull();
  });

  it('says when there are no numbers, and asks again when opened again', async () => {
    answer = () => jsonResponse({ error: 'not found' }, 404);
    render(RunningOn, { machineId: 'pirc' });
    await toggle();
    expect(text()).toContain('No numbers right now');
    await vi.advanceTimersByTimeAsync(6000);
    expect(asked()).toHaveLength(1);

    answer = () => jsonResponse({ cpuPercent: 1, memoryPercent: 2 });
    await toggle();
    await toggle();
    expect(text()).toContain('CPU 1% MEM 2%');
  });

  it('stops by itself on the website, where every reading costs live time', async () => {
    document.head.innerHTML = '<meta name="pi-web-service" content="1">';
    try {
      render(RunningOn, { machineId: 'pirc' });
      await toggle();
      await vi.advanceTimersByTimeAsync(4900);
      expect(asked()).toHaveLength(1);
      await vi.advanceTimersByTimeAsync(10 * 60_000);
      expect(asked()).toHaveLength(12);
      expect(text()).toContain('No numbers right now');
    } finally {
      document.head.innerHTML = '';
    }
  });

  it('says what is wrong with a machine that cannot answer', async () => {
    machines = [{ ...pirc, status: 'offline' }];
    setMachines(machines);
    render(RunningOn, { machineId: 'pirc' });
    await toggle();
    expect(text()).toContain('Offline');
    expect(asked()).toEqual([]);
  });

  it('is only text when the numbers are turned off', () => {
    localStorage.setItem(SYSTEM_USAGE_KEY, 'false');
    render(RunningOn, { machineId: 'pirc' });
    expect(line().textContent).toBe('Running on Pi RC');
    expect(button()).toBeNull();
  });
});
