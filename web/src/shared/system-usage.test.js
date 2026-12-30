import { afterEach, expect, it, vi } from 'vitest';
import { pollSystemUsage, systemUsageEnabled } from './system-usage.js';

afterEach(() => {
  document.head.innerHTML = '';
  vi.unstubAllGlobals();
});

it('is off on the website, also for the machine menu, and asks nothing', () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => Response.json({})),
  );
  expect(systemUsageEnabled()).toBe(true);
  document.head.innerHTML = '<meta name="pi-web-service" content="1">';
  expect(systemUsageEnabled()).toBe(false);
  const stop = pollSystemUsage('pirc', () => {});
  stop();
  expect(fetch).not.toHaveBeenCalled();
});
