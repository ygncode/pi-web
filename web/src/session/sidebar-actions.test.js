import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { sessionIndex } from '../index/session-index.svelte.js';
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
    const windowImpl = { confirm: vi.fn().mockReturnValue(false) };
    expect(await runArchiveAction('delete', { id: 'a.jsonl', name: 'A' }, { windowImpl })).toBe(
      false,
    );
    expect(windowImpl.confirm).toHaveBeenCalledOnce();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('changes nothing when the server refuses', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ error: 'session is running' }, false));
    expect(await runArchiveAction('archive', { id: 'a.jsonl' })).toBe(false);
    expect(refresh).not.toHaveBeenCalled();
  });
});
