import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { machineSessions } from '../index/machine-sessions.svelte.js';
import { sessionTitle, setSessionTitle } from './session-title.svelte.js';
import { machinesStore } from '../shared/machines-store.svelte.js';
import { otherMachines } from '../index/other-machines.svelte.js';
import { confirmRequest, saveConfirmInput } from '../shared/confirm-dialog.svelte.js';
import { openDraft, returnDraft } from '../components/session/chat/draft-store.js';
import { askAndRenameSession, runArchiveAction } from './sidebar-actions.svelte.js';

function jsonResponse(body, ok = true) {
  return { ok, status: ok ? 200 : 409, json: async () => body };
}

describe('runArchiveAction', () => {
  let fetchMock;
  let refresh;

  beforeEach(() => {
    fetchMock = vi.fn().mockResolvedValue(jsonResponse({ ok: true, count: 1 }));
    vi.stubGlobal('fetch', fetchMock);
    refresh = vi.spyOn(machineSessions('').index, 'refresh').mockResolvedValue();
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

  it('drops the drafts of the sessions it deleted, and of no others', async () => {
    const draftOf = (sessionId) => {
      const receive = vi.fn();
      openDraft({ machineId: '', sessionId }, { read: () => ({}), receive }).close();
      return receive.mock.calls[0]?.[0].text;
    };
    for (const id of ['gone', 'busy', 'archived']) {
      returnDraft({ machineId: '', sessionId: id }, { text: id });
    }
    fetchMock.mockResolvedValue(
      jsonResponse({ ok: true, count: 1, failed: [{ id: 'busy', error: 'running' }] }),
    );
    await runArchiveAction('archive', { id: 'archived' });
    await runArchiveAction(
      'delete',
      { project: '/repo/x', sessionIds: ['gone', 'busy'], name: 'x' },
      { confirmImpl: async () => true },
    );
    expect(['gone', 'busy', 'archived'].map(draftOf)).toEqual([undefined, 'busy', 'archived']);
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
    machineSessions('').open('open.jsonl');
    fetchMock.mockResolvedValue(
      jsonResponse({ ok: true, count: 1, failed: [{ id: 'open.jsonl', error: 'busy' }] }),
    );
    await runArchiveAction('archive', { project: '/repo/x', name: 'x', leavesCurrent: true });
    expect(pushState).not.toHaveBeenCalled();

    fetchMock.mockResolvedValue(jsonResponse({ ok: true, count: 2, failed: [] }));
    await runArchiveAction('archive', { project: '/repo/x', name: 'x', leavesCurrent: true });
    expect(pushState).toHaveBeenCalledOnce();
  });

  it('leaves the user alone who opened something else while it ran', async () => {
    const pushState = vi.spyOn(window.history, 'pushState');
    for (const moveOn of [
      () => machineSessions('').open('next'),
      () => window.history.replaceState({}, '', '/m/pirc/session?id=a'),
    ]) {
      window.history.replaceState({}, '', '/session?id=a');
      machineSessions('').open('a');
      fetchMock.mockImplementation(async () => {
        moveOn();
        return jsonResponse({ ok: true, count: 1 });
      });
      await runArchiveAction('archive', { id: 'a', name: 'A', leavesCurrent: true });
      expect(pushState).not.toHaveBeenCalled();
    }
    window.history.replaceState({}, '', '/');
  });

  it("acts on another machine's session without touching the open one", async () => {
    const remote = machineSessions('pirc').index;
    vi.spyOn(remote, 'refresh').mockResolvedValue();
    otherMachines.machines = [{ id: 'pirc', name: 'Pi RC', index: remote }];
    const previous = machinesStore.machines;
    machinesStore.machines = [{ id: 'pirc', name: 'Pi RC' }];
    // The same id is open on this machine.
    setSessionTitle('Open here', 'a');
    try {
      const confirmImpl = vi.fn().mockResolvedValue(true);
      await runArchiveAction('delete', { machineId: 'pirc', id: 'a', name: 'A' }, { confirmImpl });
      expect(confirmImpl.mock.calls[0][0].message).toMatch(/^On Pi RC:/);
      expect(fetchMock.mock.calls[0][0]).toBe('/m/pirc/api/archive');

      fetchMock.mockResolvedValue(jsonResponse({ name: 'New' }));
      askAndRenameSession({ id: 'a', name: 'Over there' }, { machineId: 'pirc' });
      expect(confirmRequest.current.input).toBe('Over there');
      await saveConfirmInput('New');
      expect(fetchMock.mock.calls[1][0]).toBe('/m/pirc/api/rename-session?id=a');
      expect(sessionTitle.name).toBe('Open here');
      expect(remote.refresh).toHaveBeenCalledTimes(2);
      expect(refresh).not.toHaveBeenCalled();
    } finally {
      otherMachines.machines = [];
      machinesStore.machines = previous;
    }
  });
});

describe('askAndRenameSession', () => {
  let fetchMock;

  beforeEach(() => {
    fetchMock = vi.fn().mockResolvedValue(jsonResponse({ name: 'New' }));
    vi.stubGlobal('fetch', fetchMock);
    vi.spyOn(machineSessions('').index, 'refresh').mockResolvedValue();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it.each(['', '   ', 'First line second line', ' First line second line '])(
    'changes nothing for the empty or unchanged name "%s"',
    async (text) => {
      askAndRenameSession({ id: 'a.jsonl', name: 'First line\nsecond line' });
      expect(confirmRequest.current.input).toBe('First line second line');
      await saveConfirmInput(text);
      expect(confirmRequest.current).toBeNull();
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  it('stays open with the reason when the machine refuses', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ error: 'machine is offline' }, false));
    const renamed = askAndRenameSession({ id: 'a.jsonl', name: 'Old' });
    await saveConfirmInput('New');
    expect(confirmRequest.current.error).toBe('Rename failed: machine is offline');
    fetchMock.mockResolvedValue(jsonResponse({ name: 'New' }));
    await saveConfirmInput('New');
    await expect(renamed).resolves.toBe(true);
  });
});
