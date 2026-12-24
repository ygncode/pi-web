import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/svelte';
import SeasonalGreeting from './SeasonalGreeting.svelte';
import { resetSettingsSyncForTests } from '../../shared/settings-store.js';

const SEEN_KEY = 'pi-web:v1:greetings:seen';
const ENABLED_KEY = 'pi-web:v1:greetings:enabled';

let fetchMock;
let originalFetch;

// Serves GET /api/settings with `settings` and records what is POSTed back.
function serveSettings(settings) {
  fetchMock = vi.fn(async (url, init) => {
    if (init?.method === 'POST') return new Response(JSON.stringify({ ok: true }));
    return new Response(JSON.stringify({ settings }));
  });
  window.fetch = fetchMock;
}

function savedSettings() {
  return fetchMock.mock.calls
    .filter(([, init]) => init?.method === 'POST')
    .map(([, init]) => JSON.parse(init.body).settings);
}

async function mountOn(date, settings) {
  vi.setSystemTime(new Date(date));
  serveSettings(settings);
  render(SeasonalGreeting);
  await vi.advanceTimersByTimeAsync(0);
}

beforeEach(() => {
  originalFetch = window.fetch;
  localStorage.clear();
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  window.fetch = originalFetch;
  resetSettingsSyncForTests();
});

describe('SeasonalGreeting', () => {
  it('greets on New Year and records it as seen', async () => {
    await mountOn('2027-01-01T10:00:00', {});
    expect(screen.getByRole('status').textContent).toContain('Happy New Year 2027!');
    expect(savedSettings()).toEqual([{ [SEEN_KEY]: 'new-year-2027' }]);
  });

  it('stays hidden once seen and when turned off', async () => {
    await mountOn('2027-01-01T10:00:00', { [SEEN_KEY]: 'new-year-2027' });
    expect(screen.queryByRole('status')).toBeNull();
    cleanup();

    await mountOn('2027-01-01T10:00:00', { [ENABLED_KEY]: 'false' });
    expect(screen.queryByRole('status')).toBeNull();

    expect(savedSettings()).toEqual([]);
  });

  it('makes no request at all out of season', async () => {
    await mountOn('2027-02-01T10:00:00', {});
    expect(screen.queryByRole('status')).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('stays hidden when this browser already showed it, even if the server forgot', async () => {
    localStorage.setItem(SEEN_KEY, 'new-year-2027');
    await mountOn('2027-01-01T10:00:00', {});
    expect(screen.queryByRole('status')).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('stays hidden when settings cannot be loaded', async () => {
    vi.setSystemTime(new Date('2027-01-01T10:00:00'));
    window.fetch = vi.fn(async () => new Response('nope', { status: 500 }));
    render(SeasonalGreeting);
    await vi.advanceTimersByTimeAsync(0);
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('leaves on any key, on a click, and by itself', async () => {
    await mountOn('2027-01-01T10:00:00', {});
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));
    await vi.advanceTimersByTimeAsync(0);
    expect(screen.queryByRole('status')).toBeNull();
    cleanup();
    localStorage.clear();

    await mountOn('2027-01-01T10:00:00', {});
    window.dispatchEvent(new Event('pointerdown'));
    await vi.advanceTimersByTimeAsync(0);
    expect(screen.queryByRole('status')).toBeNull();
    cleanup();
    localStorage.clear();

    await mountOn('2027-01-01T10:00:00', {});
    await vi.advanceTimersByTimeAsync(6900);
    expect(screen.getByRole('status')).toBeTruthy();
    await vi.advanceTimersByTimeAsync(200);
    expect(screen.queryByRole('status')).toBeNull();
  });
});
