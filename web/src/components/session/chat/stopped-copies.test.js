import { beforeEach, describe, expect, it, vi } from 'vitest';
import { copyName, listWithoutKept, oneWindowAtATime } from './stopped-copies.js';

const store = vi.hoisted(() => ({ own: [], device: new Set(), forgotten: [] }));
vi.mock('./draft-store.js', () => ({
  ownCopies: () => [...store.own],
  copiesOnDevice: async () => store.device,
  forgetCopies: (owner, names) => store.forgotten.push(...names),
}));

const owner = { machineId: '', sessionId: 's' };
const stopped = { position: 3, message: 'stopped', stopped: true };
const queued = { position: 4, message: 'queued' };
const apiOf = (items) => ({
  list: vi.fn(async () => ({ items, paused: true })),
  remove: vi.fn(async () => {}),
});

beforeEach(() => Object.assign(store, { own: [], device: new Set(), forgotten: [] }));

describe('listWithoutKept', () => {
  it('leaves out and deletes a copy whose text is on this device', async () => {
    store.own = [copyName('s', stopped)];
    store.device = new Set(store.own);
    const api = apiOf([stopped, queued]);
    expect(await listWithoutKept(owner, 's', api)).toEqual({ items: [queued], paused: true });
    expect(api.remove.mock.calls).toEqual([[3]]);
    expect(store.forgotten).toEqual([]);
  });

  it('shows one that is not on this device, or is another message of the same number', async () => {
    store.device = new Set([copyName('s', { position: 3, message: 'of a deleted session' })]);
    const api = apiOf([stopped]);
    expect((await listWithoutKept(owner, 's', api)).items).toEqual([stopped]);
    expect(api.remove).not.toHaveBeenCalled();
  });

  it('forgets the names of copies that are gone after a while, not of another session or newer ones', async () => {
    vi.useFakeTimers();
    const [gone, elsewhere, newer] = [
      copyName('s', stopped),
      copyName('other', stopped),
      copyName('s', queued),
    ];
    store.own = [gone, elsewhere];
    const api = apiOf([]);
    api.list.mockImplementation(async () => {
      store.own.push(newer);
      return { items: [] };
    });
    await listWithoutKept(owner, 's', api);
    // Another window may still have to read them.
    vi.advanceTimersByTime(29_000);
    expect(store.forgotten).toEqual([]);
    vi.advanceTimersByTime(1000);
    expect(store.forgotten).toEqual([gone]);
    vi.useRealTimers();
  });
});

describe('oneWindowAtATime', () => {
  it('goes on when the other window hangs, and never twice', async () => {
    const use = vi.fn(async () => 'done');
    const request = vi.fn(() => Promise.reject(new DOMException('', 'TimeoutError')));
    vi.stubGlobal('navigator', { locks: { request } });
    expect(await oneWindowAtATime(owner, use)).toBe('done');
    expect(use).toHaveBeenCalledTimes(1);
    request.mockImplementation((name, options, begin) => begin());
    use.mockRejectedValueOnce(new Error('failed'));
    await expect(oneWindowAtATime(owner, use)).rejects.toThrow('failed');
    expect(use).toHaveBeenCalledTimes(2);
    vi.unstubAllGlobals();
  });
});
