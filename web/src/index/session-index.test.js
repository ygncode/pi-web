import { afterEach, describe, expect, it, vi } from 'vitest';
import { SessionIndex, matchesSessionQuery } from './session-index.svelte.js';
import { loadedIndex, row } from './session-index.test-helpers.js';

const ids = (sessions) => sessions.map((session) => session.id);
const snapshot = (seq, sessions, epoch = 'e1') => ({ epoch, seq, sessions, projects: [] });

afterEach(() => vi.useRealTimers());

describe('SessionIndex', () => {
  it('applies changes in place and keeps sessions sorted by activity', async () => {
    const { index, send } = await loadedIndex({
      sessions: [
        row('old', 'Old', '/repo/a', '2026-01-01T00:00:00Z'),
        row('new', 'New', '/repo/a', '2026-01-02T00:00:00Z'),
      ],
    });
    expect(ids(index.sessionsIn('/repo/a'))).toEqual(['new', 'old']);

    send({
      type: 'upsert',
      session: row('old', 'Renamed', '/repo/a', '2026-01-03T00:00:00Z'),
    });
    expect(ids(index.sessionsIn('/repo/a'))).toEqual(['old', 'new']);
    expect(index.sessionsIn('/repo/a')[0].name).toBe('Renamed');

    send({ type: 'removed', id: 'new' });
    expect(ids(index.sessionsIn('/repo/a'))).toEqual(['old']);

    const revision = index.archiveRevision;
    send({ type: 'archive' });
    expect(index.archiveRevision).toBe(revision + 1);
  });

  it('lists a project first seen in a change, unless the filter hides it', async () => {
    for (const [filterEnabled, projectEnabled, listed] of [
      [false, false, true],
      [true, false, false],
      [true, true, true],
    ]) {
      const { index, send } = await loadedIndex({ filterEnabled });
      send({ type: 'upsert', session: row('x', 'X', '/repo/new'), projectEnabled });
      expect(index.projects().length).toBe(listed ? 1 : 0);
      expect(ids(index.allSessions())).toEqual(listed ? ['x'] : []);
      expect(index.projects('/repo/new')).toMatchObject([{ path: '/repo/new', sessionCount: 1 }]);
    }
  });

  it('reloads after a reconnect only when changes were missed', async () => {
    const fetchSnapshot = vi
      .fn()
      .mockResolvedValueOnce(snapshot(5, [row('a')]))
      .mockResolvedValueOnce(snapshot(9, [row('a'), row('b')]));
    const index = new SessionIndex({ fetchSnapshot });
    await index.refresh();

    index.applyChange({ type: 'hello', epoch: 'e1', seq: 5 });
    expect(fetchSnapshot).toHaveBeenCalledTimes(1);

    index.applyChange({ type: 'hello', epoch: 'e1', seq: 9 });
    await vi.waitFor(() => expect(index.sessionsIn('/repo/a')).toHaveLength(2));
    expect(fetchSnapshot).toHaveBeenCalledTimes(2);
  });

  it.each([
    ['a gap in the numbering', { type: 'removed', id: 'a', epoch: 'e1', seq: 3 }],
    ['a restarted server', { type: 'hello', epoch: 'e2', seq: 1 }],
    ['a reset', { type: 'reset', epoch: 'e1', seq: 2 }],
  ])('reloads after %s', async (_, change) => {
    const fetchSnapshot = vi.fn().mockResolvedValue(snapshot(1, [row('a')]));
    const index = new SessionIndex({ fetchSnapshot });
    await index.refresh();
    index.applyChange(change);
    expect(fetchSnapshot).toHaveBeenCalledTimes(2);
  });

  it('applies changes that arrive during a load, dropping those it already has', async () => {
    let resolve;
    const fetchSnapshot = vi.fn(() => new Promise((done) => (resolve = done)));
    const index = new SessionIndex({ fetchSnapshot });
    const loading = index.refresh();
    index.applyChange({ type: 'removed', id: 'a', epoch: 'e1', seq: 4 });
    index.applyChange({ type: 'upsert', session: row('c'), epoch: 'e1', seq: 5 });
    resolve(snapshot(4, [row('b')]));
    await loading;
    expect(ids(index.sessionsIn('/repo/a')).sort()).toEqual(['b', 'c']);
    expect(fetchSnapshot).toHaveBeenCalledTimes(1);
  });

  it('load() joins a load under way; refresh() asks again after it', async () => {
    const fetchSnapshot = vi.fn(async () => ({ epoch: 'e', seq: 1 }));
    const index = new SessionIndex({ fetchSnapshot });
    await Promise.all([index.load(), index.load()]);
    expect(fetchSnapshot).toHaveBeenCalledTimes(1);
    expect(index.loading).toBeNull();
    await Promise.all([index.refresh(), index.refresh()]);
    expect(fetchSnapshot).toHaveBeenCalledTimes(3);
  });

  it('keeps the list when a reload fails and retries once', async () => {
    vi.useFakeTimers();
    const fetchSnapshot = vi
      .fn()
      .mockResolvedValueOnce(snapshot(1, [row('a')]))
      .mockRejectedValue(new Error('offline'));
    const index = new SessionIndex({ fetchSnapshot });
    await index.refresh();
    await index.refresh();
    expect(index.error).toBe('offline');
    expect(ids(index.sessionsIn('/repo/a'))).toEqual(['a']);
    await vi.advanceTimersByTimeAsync(60000);
    expect(fetchSnapshot).toHaveBeenCalledTimes(3);
  });

  it('puts what a session started below it, and the lead where its newest session is', async () => {
    const day = (n) => `2026-01-0${n}T00:00:00Z`;
    const from = (startedBy, ...args) => ({ ...row(...args), startedBy });
    const { index } = await loadedIndex({
      sessions: [
        row('lead', 'lead', '/repo/a', day(1)),
        row('alone', 'alone', '/repo/a', day(3)),
        from('lead', 'x', 'x', '/repo/a', day(2)),
        from('lead', 'tree', 'tree', '/repo/b', day(4)),
        from('tree', 'deep', 'deep', '/repo/a', day(5)),
        from('deleted', 'left', 'left', '/repo/a', day(2)),
      ],
    });
    const names = (nodes) =>
      nodes.map(({ session, started }) =>
        started.length ? [session.id, names(started)] : session.id,
      );
    expect(names(index.swarmsIn('/repo/a'))).toEqual([
      ['lead', [['tree', ['deep']], 'x']],
      'alone',
      'left',
    ]);
    // Its own project has it too, or it would look empty.
    expect(names(index.swarmsIn('/repo/b'))).toEqual([['tree', ['deep']]]);
  });

  it('gives an answer also when sessions claim to have started each other', async () => {
    const from = (startedBy, id, project) => ({ ...row(id, id, project), startedBy });
    const chain = Array.from({ length: 50 }, (_, i) => from(`n${i - 1}`, `n${i}`, '/repo/n'));
    const { index } = await loadedIndex({
      sessions: [
        from('b', 'a', '/repo/a'),
        from('a', 'b', '/repo/b'),
        from('a', 'c', '/repo/c'),
        from('self', 'self', '/repo/c'),
        ...chain,
      ],
    });
    const ids = (nodes) => nodes.map(({ session }) => session.id).sort();
    expect(ids(index.swarmsIn('/repo/a'))).toEqual(['a']);
    expect(ids(index.swarmsIn('/repo/c'))).toEqual(['c', 'self']);
    const count = (nodes) => nodes.reduce((sum, node) => sum + 1 + count(node.started), 0);
    expect(count(index.swarmsIn('/repo/n'))).toBe(50);
  });

  it('matches the fields the server search uses', () => {
    const session = {
      name: 'Fix bug',
      project: '/repo',
      model: 'opus',
      modelProvider: 'anthropic',
      sessionUUID: 'uu-1',
    };
    for (const query of ['FIX', '/repo', 'anthropic/opus', 'uu-1', '']) {
      expect(matchesSessionQuery(session, query)).toBe(true);
    }
    expect(matchesSessionQuery(session, 'nope')).toBe(false);
  });
});
