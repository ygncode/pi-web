import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { sessionIndex } from '../index/session-index.svelte.js';
import { setSessionTitle } from './session-title.svelte.js';
import { machinesStore } from '../shared/machines-store.svelte.js';
import { runArchiveAction } from './sidebar-actions.svelte.js';

function jsonResponse(body, ok = true) {
  return { ok, status: ok ? 200 : 409, json: async () => body };
}

describe('runArchiveAction', () => {
  let fetchMock;
  let refresh;

  beforeEach(() => {
    fetchMock = vi.fn().mockResolvedValue(jsonResponse({ ok: true, count: 1 }));
    vi.stubGlobal('fetch', fetchMock);
    refresh = vi.spyOn(sessionIndex, 'refresh').mockResolvedValue();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('archives a session and refreshes the session index', async () => {
    expect(await runArchiveAction('archive', { id: 'a.jsonl', name: 'A' })).toBe(true);
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
      action: 'archive',
      id: 'a.jsonl',
      archived: false,
    });
    expect(refresh).toHaveBeenCalledOnce();
  });

  it('archives a whole project by path', async () => {
    await runArchiveAction('archive', { project: '/repo/x', name: 'x' });
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
      action: 'archive',
      project: '/repo/x',
      archived: false,
    });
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
    expect(refresh).toHaveBeenCalledOnce();
  });

  it('names the machine before deleting and sends the write to that machine', async () => {
    const previous = machinesStore.machines;
    machinesStore.machines = [{ id: 'pirc', name: 'Pi RC' }];
    window.history.replaceState({}, '', '/m/pirc/session?id=a');
    try {
      const confirmImpl = vi.fn().mockResolvedValue(true);
      await expect(
        runArchiveAction('delete', { id: 'a', name: 'A' }, { confirmImpl }),
      ).resolves.toBe(true);
      expect(confirmImpl.mock.calls[0][0].message).toMatch(/^On Pi RC:/);
      expect(fetchMock.mock.calls[0][0]).toBe('/m/pirc/api/archive');
    } finally {
      machinesStore.machines = previous;
      window.history.replaceState({}, '', '/');
    }
  });

  it('changes nothing when the server refuses', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ error: 'session is running' }, false));
    expect(await runArchiveAction('archive', { id: 'a.jsonl' })).toBe(false);
    expect(refresh).not.toHaveBeenCalled();
  });

  it('says how many sessions a project action left behind', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({ ok: true, count: 2, failed: [{ id: 'a.jsonl', error: 'permission denied' }] }),
    );
    expect(await runArchiveAction('archive', { project: '/repo/x', name: 'x' })).toBe(true);
    expect(document.getElementById('sidebar-action-toast').textContent).toBe(
      '1 of 3 sessions could not be changed',
    );
    expect(refresh).toHaveBeenCalledOnce();
  });

  it('stays on the open session when it is one of those left behind', async () => {
    const pushState = vi.spyOn(window.history, 'pushState');
    setSessionTitle('Open', 'open.jsonl');
    fetchMock.mockResolvedValue(
      jsonResponse({ ok: true, count: 1, failed: [{ id: 'open.jsonl', error: 'busy' }] }),
    );
    await runArchiveAction('archive', { project: '/repo/x', name: 'x', leavesCurrent: true });
    expect(pushState).not.toHaveBeenCalled();

    fetchMock.mockResolvedValue(jsonResponse({ ok: true, count: 2, failed: [] }));
    await runArchiveAction('archive', { project: '/repo/x', name: 'x', leavesCurrent: true });
    expect(pushState).toHaveBeenCalledOnce();
  });
});
