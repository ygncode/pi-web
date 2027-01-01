import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { tick } from 'svelte';
import { cleanup, render } from '@testing-library/svelte';
import { SYSTEM_USAGE_KEY } from '../../shared/system-usage.js';
import SystemUsage from './SystemUsage.svelte';

const shown = () => document.querySelector('[data-system-usage]');
const text = () => shown()?.textContent.replace(/\s+/g, ' ').trim();
let reply;

async function wait(ms) {
  await vi.advanceTimersByTimeAsync(ms);
  await tick();
}

function setHidden(hidden) {
  Object.defineProperty(document, 'hidden', { configurable: true, value: hidden });
  document.dispatchEvent(new Event('visibilitychange'));
}

beforeEach(() => {
  vi.useFakeTimers();
  reply = () => Response.json({ cpuPercent: 7.4, memoryPercent: 58.6 });
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => reply()),
  );
});

afterEach(() => {
  cleanup();
  delete document.hidden;
  localStorage.removeItem(SYSTEM_USAGE_KEY);
  window.history.replaceState({}, '', '/');
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it("shows the session's machine and refreshes every 2 seconds", async () => {
  window.history.replaceState({}, '', '/m/pirc/session?id=a');
  render(SystemUsage);
  await wait(0);
  expect(text()).toBe('CPU 7% MEM 59%');
  expect(shown().title).toContain('pirc');
  reply = () => Response.json({ cpuPercent: 80, memoryPercent: 60 });
  await wait(2000);
  expect(text()).toBe('CPU 80% MEM 60%');
  expect(fetch.mock.calls.map(([url]) => url)).toEqual([
    '/m/pirc/api/system-usage',
    '/m/pirc/api/system-usage',
  ]);
});

it('shows a dash until CPU is known, and nothing when the machine does not answer', async () => {
  reply = () => Response.json({ cpuPercent: null, memoryPercent: 50 });
  render(SystemUsage);
  await wait(0);
  expect(text()).toBe('CPU – MEM 50%');
  reply = () => Response.json({ error: 'offline' }, { status: 502 });
  await wait(2000);
  expect(shown()).toBeNull();
});

it('follows the setting without a reload', async () => {
  localStorage.setItem(SYSTEM_USAGE_KEY, 'false');
  render(SystemUsage);
  await wait(4000);
  expect(fetch).not.toHaveBeenCalled();
  localStorage.setItem(SYSTEM_USAGE_KEY, 'true');
  await wait(2000);
  expect(shown()).not.toBeNull();
  localStorage.setItem(SYSTEM_USAGE_KEY, 'false');
  await wait(2000);
  expect(shown()).toBeNull();
});

it('is not there on the website, and asks nothing', async () => {
  document.head.innerHTML = '<meta name="pi-web-service" content="1">';
  render(SystemUsage);
  await wait(20_000);
  document.head.innerHTML = '';
  expect(shown()).toBeNull();
  expect(fetch).not.toHaveBeenCalled();
});

it('asks nothing while the tab is hidden, or after leaving', async () => {
  render(SystemUsage);
  await wait(0);
  setHidden(true);
  await wait(6000);
  expect(fetch).toHaveBeenCalledTimes(1);
  setHidden(false);
  await wait(0);
  expect(fetch).toHaveBeenCalledTimes(2);
  cleanup();
  await wait(6000);
  expect(fetch).toHaveBeenCalledTimes(2);
});

it('keeps asking its own machine after the address moved to another one', async () => {
  window.history.replaceState({}, '', '/m/mini/session?id=a');
  render(SystemUsage);
  await wait(0);
  window.history.pushState({}, '', '/m/pirc/session?id=a');
  await wait(2000);
  expect(fetch.mock.calls.map(([url]) => url)).toEqual([
    '/m/mini/api/system-usage',
    '/m/mini/api/system-usage',
  ]);
});
