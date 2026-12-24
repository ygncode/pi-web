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
    const confirmImpl = vi.fn().mockResolvedValue(false);
    expect(await runArchiveAction('delete', { id: 'a.jsonl', name: 'A' }, { confirmImpl })).toBe(
      false,
    );
    expect(confirmImpl).toHaveBeenCalledWith({
      title: 'Delete “A”?',
      message: 'The session and its whole conversation are removed for good. This can’t be undone.',
      confirmLabel: 'Delete',
      danger: true,
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('deletes every session of a project once confirmed', async () => {
    const confirmImpl = vi.fn().mockResolvedValue(true);
    expect(
      await runArchiveAction('delete', { project: '/repo/x', name: 'x' }, { confirmImpl }),
    ).toBe(true);
    expect(confirmImpl.mock.calls[0][0].message).toBe(
      'Every session in this project is removed for good. This can’t be undone.',
    );
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
      action: 'delete',
      project: '/repo/x',
      archived: false,
    });
    expect(removedProjects.has('/repo/x')).toBe(true);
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
