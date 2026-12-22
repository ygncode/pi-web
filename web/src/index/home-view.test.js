import { afterEach, describe, expect, it, vi } from 'vitest';
import { latestSessionUrl, opensLatestSession } from './home-view.js';

afterEach(() => localStorage.clear());

describe('home view helpers', () => {
  it('opens the latest session only when that was chosen', () => {
    expect(opensLatestSession()).toBe(false);
    localStorage.setItem('pi-web:v1:home-view', 'list');
    expect(opensLatestSession()).toBe(false);
    localStorage.setItem('pi-web:v1:home-view', 'session');
    expect(opensLatestSession()).toBe(true);
  });

  it('resolves the most recent session the index would list', async () => {
    const fetchSessions = vi.fn(async () => ({ sessions: [{ ID: 'a b.jsonl' }] }));
    await expect(latestSessionUrl({ fetchSessions })).resolves.toBe('/session?id=a%20b.jsonl');
    expect(fetchSessions).toHaveBeenCalledWith({ limit: 1 });
  });

  it('is empty when there is no session to open', async () => {
    await expect(latestSessionUrl({ fetchSessions: async () => ({ sessions: [] }) })).resolves.toBe(
      '',
    );
  });
});
