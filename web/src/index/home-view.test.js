import { afterEach, describe, expect, it, vi } from 'vitest';
import { latestSessionUrl } from './home-view.js';
import { machineSessions, resetMachineSessionsForTests } from './machine-sessions.svelte.js';
import { row } from './session-index.test-helpers.js';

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

  describe('while the session list is on its way', () => {
    afterEach(() => {
      resetMachineSessionsForTests();
      vi.unstubAllGlobals();
    });

    const never = () => new Promise(() => {});
    function startList() {
      let answer;
      vi.stubGlobal('fetch', () => new Promise((resolve) => (answer = resolve)));
      void machineSessions('pirc').index.refresh();
      return (list, status = 200) =>
        answer(Response.json({ epoch: 'e', seq: 1, projects: [], ...list }, { status }));
    }
    const sessions = [
      row('old', 'Old', '/shown', '2026-01-01T00:00:00Z'),
      row('hidden', 'Hidden', '/hidden', '2026-01-03T00:00:00Z'),
    ];
    const projects = [
      { path: '/shown', enabled: true },
      { path: '/hidden', enabled: false },
    ];

    it('opens the newest session of the list without waiting for the lookup', async () => {
      const answerList = startList();
      const url = latestSessionUrl('pirc', { fetchSessions: never });
      answerList({ sessions, projects, filterEnabled: false });
      await expect(url).resolves.toBe('/m/pirc/session?id=hidden');
    });

    it('skips hidden projects, but not a session without a project', async () => {
      let answerList = startList();
      let url = latestSessionUrl('pirc', { fetchSessions: never });
      answerList({ sessions, projects, filterEnabled: true });
      await expect(url).resolves.toBe('/m/pirc/session?id=old');

      resetMachineSessionsForTests();
      answerList = startList();
      url = latestSessionUrl('pirc', { fetchSessions: never });
      const loose = row('loose', 'Loose', '', '2026-01-02T00:00:00Z');
      answerList({ sessions: [...sessions, loose], projects, filterEnabled: true });
      await expect(url).resolves.toBe('/m/pirc/session?id=loose');
    });

    it('does not wait for the list when the lookup answers first', async () => {
      startList();
      const fetchSessions = async () => ({ sessions: [{ id: 'found' }] });
      await expect(latestSessionUrl('pirc', { fetchSessions })).resolves.toBe(
        '/m/pirc/session?id=found',
      );
    });

    it.each([
      ['is empty', {}, 200],
      ['fails', { error: 'no' }, 500],
    ])('leaves the answer to the lookup when the list %s', async (_name, list, status) => {
      const answerList = startList();
      let answerLookup;
      const url = latestSessionUrl('pirc', {
        fetchSessions: () => new Promise((resolve) => (answerLookup = resolve)),
      });
      answerList(list, status);
      await machineSessions('pirc').index.loading;
      answerLookup({ sessions: [] });
      await expect(url).resolves.toBe('');
    });

    it('does not open a session of the previous list when loading it again fails', async () => {
      startList()({ sessions, projects });
      const { index } = machineSessions('pirc');
      await index.loading;
      const answerList = startList();
      let answerLookup;
      const url = latestSessionUrl('pirc', {
        fetchSessions: () => new Promise((resolve) => (answerLookup = resolve)),
      });
      answerList({ error: 'no' }, 500);
      await index.loading;
      expect(index.session('old')).toBeDefined();
      answerLookup({ sessions: [{ id: 'found' }] });
      await expect(url).resolves.toBe('/m/pirc/session?id=found');
    });

    it('fails when neither answers', async () => {
      const answerList = startList();
      const url = latestSessionUrl('pirc', {
        fetchSessions: async () => {
          throw new Error('down');
        },
      });
      answerList({ error: 'no' }, 500);
      await expect(url).rejects.toThrow();
    });

    it('asks again when the list was loaded earlier: it may name a deleted session', async () => {
      const answerList = startList();
      answerList({ sessions, projects });
      await machineSessions('pirc').index.loading;
      const fetchSessions = async () => ({ sessions: [{ id: 'old' }] });
      await expect(latestSessionUrl('pirc', { fetchSessions })).resolves.toBe(
        '/m/pirc/session?id=old',
      );
    });
  });
});
