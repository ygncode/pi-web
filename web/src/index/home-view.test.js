import { describe, expect, it, vi } from 'vitest';
import { latestSessionUrl } from './home-view.js';

describe('home view helpers', () => {
  it('resolves the most recent session the sidebar would list', async () => {
    const fetchSessions = vi.fn(async () => ({ sessions: [{ ID: 'a b.jsonl' }] }));
    await expect(latestSessionUrl('', { fetchSessions })).resolves.toBe('/session?id=a%20b.jsonl');
    expect(fetchSessions).toHaveBeenCalledWith({ limit: 1 }, '');
  });

  it('is empty when there is no session to open', async () => {
    await expect(
      latestSessionUrl('', { fetchSessions: async () => ({ sessions: [] }) }),
    ).resolves.toBe('');
  });

  it('names the machine that was asked, even if the user has moved on', async () => {
    window.history.replaceState({}, '', '/m/pirc/');
    const fetchSessions = async () => {
      window.history.replaceState({}, '', '/');
      return { sessions: [{ id: 's' }] };
    };
    await expect(latestSessionUrl('pirc', { fetchSessions })).resolves.toBe('/m/pirc/session?id=s');
  });
});
