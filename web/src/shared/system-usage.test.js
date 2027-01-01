import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { pollSystemUsage, SYSTEM_USAGE_KEY } from './system-usage.js';

const usage = { cpuPercent: 7, memoryPercent: 59 };
const wait = (ms) => vi.advanceTimersByTimeAsync(ms);

function setHidden(hidden) {
  Object.defineProperty(document, 'hidden', { configurable: true, value: hidden });
  document.dispatchEvent(new Event('visibilitychange'));
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => Response.json(usage)),
  );
});

afterEach(() => {
  delete document.hidden;
  document.head.innerHTML = '';
  localStorage.removeItem(SYSTEM_USAGE_KEY);
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it('goes on every 2 seconds in pi-web', async () => {
  const stop = pollSystemUsage('pirc', () => {});
  await wait(119_000);
  stop();
  expect(fetch).toHaveBeenCalledTimes(60);
});

describe('on the website', () => {
  beforeEach(() => {
    document.head.innerHTML = '<meta name="pi-web-service" content="1">';
  });

  it('asks every 5 seconds, and nothing after it was stopped', async () => {
    const stop = pollSystemUsage('pirc', () => {});
    await wait(4900);
    expect(fetch).toHaveBeenCalledTimes(1);
    await wait(200);
    expect(fetch).toHaveBeenCalledTimes(2);
    stop();
    await wait(60_000);
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('asks nothing while the page is hidden', async () => {
    const stop = pollSystemUsage('pirc', () => {});
    await wait(0);
    setHidden(true);
    await wait(60_000);
    expect(fetch).toHaveBeenCalledTimes(1);
    setHidden(false);
    await wait(0);
    expect(fetch).toHaveBeenCalledTimes(2);
    stop();
  });

  it('ends after 12 readings, and says that nothing is known any more', async () => {
    const onUsage = vi.fn();
    pollSystemUsage('pirc', onUsage);
    await wait(59_000);
    expect(onUsage).toHaveBeenLastCalledWith(usage);
    await wait(10 * 60_000);
    setHidden(true);
    setHidden(false);
    await wait(10_000);
    expect(fetch).toHaveBeenCalledTimes(12);
    expect(onUsage).toHaveBeenLastCalledWith(null);
  });

  it('follows the setting', async () => {
    localStorage.setItem(SYSTEM_USAGE_KEY, 'false');
    const stop = pollSystemUsage('pirc', () => {});
    await wait(20_000);
    stop();
    expect(fetch).not.toHaveBeenCalled();
  });
});
