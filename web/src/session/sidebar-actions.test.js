import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  removedProjects,
  removedSessionIds,
  runArchiveAction,
  sidebarActions,
} from './sidebar-actions.svelte.js';

function jsonResponse(body, ok = true) {
  return { ok, status: ok ? 200 : 409, json: async () => body };
}

describe('runArchiveAction', () => {
  let fetchMock;

  beforeEach(() => {
    fetchMock = vi.fn().mockResolvedValue(jsonResponse({ ok: true, count: 1 }));
    vi.stubGlobal('fetch', fetchMock);
    removedSessionIds.clear();
    removedProjects.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('archives a session and hides it from the sidebar lists', async () => {
    const revision = sidebarActions.revision;
    expect(await runArchiveAction('archive', { id: 'a.jsonl', name: 'A' })).toBe(true);
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
      action: 'archive',
      id: 'a.jsonl',
      archived: false,
    });
    expect(removedSessionIds.has('a.jsonl')).toBe(true);
    expect(sidebarActions.revision).toBe(revision + 1);
  });

  it('archives a whole project by path', async () => {
    await runArchiveAction('archive', { project: '/repo/x', name: 'x' });
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
      action: 'archive',
      project: '/repo/x',
      archived: false,
    });
    expect(removedProjects.has('/repo/x')).toBe(true);
  });

  it('asks before deleting and does nothing when cancelled', async () => {
    const windowImpl = { confirm: vi.fn().mockReturnValue(false) };
    expect(await runArchiveAction('delete', { id: 'a.jsonl', name: 'A' }, { windowImpl })).toBe(
      false,
    );
    expect(windowImpl.confirm).toHaveBeenCalledOnce();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('unarchive clears hidden rows and remounts the project list', async () => {
    removedSessionIds.add('a.jsonl');
    const remount = sidebarActions.remountRevision;
    await runArchiveAction('unarchive', { id: 'a.jsonl' });
    expect(removedSessionIds.size).toBe(0);
    expect(sidebarActions.remountRevision).toBe(remount + 1);
  });

  it('keeps rows visible when the server refuses', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ error: 'session is running' }, false));
    expect(await runArchiveAction('archive', { id: 'a.jsonl' })).toBe(false);
    expect(removedSessionIds.has('a.jsonl')).toBe(false);
  });
});
