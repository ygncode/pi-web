import { afterEach, describe, expect, it, vi } from 'vitest';
import { QueueStore } from './queue-store.svelte.js';

function makeApi(initial = { items: [], paused: false }) {
  let snapshot = { items: [...initial.items], paused: !!initial.paused };
  let nextPosition = (snapshot.items.reduce((m, i) => Math.max(m, i.position), 0) || 0) + 1;
  const api = {
    list: vi.fn(async () => ({
      items: snapshot.items.map((i) => ({ ...i })),
      paused: snapshot.paused,
    })),
    add: vi.fn(async (message, displayText, files = []) => {
      const item = {
        sessionId: 'mock',
        position: nextPosition++,
        message,
        displayText: displayText || message,
        imageCount: files.length,
      };
      snapshot.items.push(item);
      return item;
    }),
    remove: vi.fn(async (position) => {
      snapshot.items = snapshot.items.filter((i) => i.position !== position);
    }),
    setPaused: vi.fn(async (paused) => {
      snapshot.paused = !!paused;
    }),
    _snapshot: () => ({ items: [...snapshot.items], paused: snapshot.paused }),
  };
  return api;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('QueueStore (server-backed)', () => {
  it('persistsLocally reports false without an api', () => {
    expect(new QueueStore().persistsLocally).toBe(false);
    expect(new QueueStore({ api: makeApi() }).persistsLocally).toBe(true);
  });

  it('refresh hydrates queued items from the api and preserves steers', async () => {
    const api = makeApi({
      items: [
        { position: 5, message: 'hello', displayText: 'hello' },
        { position: 6, message: 'world', displayText: 'world' },
      ],
      paused: true,
    });
    const store = new QueueStore({ api });
    // Add a transient steer before refresh.
    store.pushSteer({ text: 'mid-flight' });
    await store.refresh();
    expect(store.queuedCount).toBe(2);
    expect(store.steerCount).toBe(1);
    expect(store.paused).toBe(true);
    expect(store.items[0]).toMatchObject({ kind: 'queued', position: 5, text: 'hello' });
    expect(store.items[1]).toMatchObject({ kind: 'queued', position: 6, text: 'world' });
    expect(store.items[2]).toMatchObject({ kind: 'steer', text: 'mid-flight' });
  });

  it('enqueueQueued POSTs to the api and appends the new row before any steer', async () => {
    const api = makeApi();
    const store = new QueueStore({ api });
    store.pushSteer({ text: 'first-steer' });
    const added = await store.enqueueQueued({ message: 'hi', displayText: 'hi' });
    expect(added).toMatchObject({ kind: 'queued', text: 'hi' });
    expect(api.add).toHaveBeenCalledWith('hi', 'hi', []);
    // The queued row is inserted before the steer.
    expect(store.items.map((i) => i.kind)).toEqual(['queued', 'steer']);
  });

  it('enqueueQueued forwards files and keeps the server imageCount', async () => {
    const api = makeApi();
    const store = new QueueStore({ api });
    const files = [new File(['a'], 'a.png'), new File(['b'], 'b.png')];
    const added = await store.enqueueQueued({ message: '', displayText: '', files });
    expect(api.add).toHaveBeenCalledWith('', '', files);
    expect(added.imageCount).toBe(2);
    expect(store.items[0]).toMatchObject({ kind: 'queued', imageCount: 2 });
  });

  it('enqueueQueued rejects when the POST fails so the caller can restore the draft', async () => {
    const api = makeApi();
    api.add.mockRejectedValueOnce(new Error('too big'));
    const store = new QueueStore({ api });
    await expect(store.enqueueQueued({ message: 'm' })).rejects.toThrow('too big');
    expect(store.isEmpty).toBe(true);
  });

  it('refresh keeps imageCount from the server snapshot (hydration after reload)', async () => {
    const api = makeApi({
      items: [
        { position: 1, message: 'pic', displayText: 'pic', imageCount: 3 },
        { position: 2, message: 'text', displayText: 'text' },
      ],
    });
    const store = new QueueStore({ api });
    await store.refresh();
    expect(store.items.map((i) => i.imageCount)).toEqual([3, 0]);
  });

  it('removeById on a queued row calls api.remove and updates the store', async () => {
    const api = makeApi({
      items: [{ position: 7, message: 'gone', displayText: 'gone' }],
    });
    const store = new QueueStore({ api });
    await store.refresh();
    expect(store.queuedCount).toBe(1);

    await store.removeById(store.items[0].id);
    expect(api.remove).toHaveBeenCalledWith(7);
    expect(store.queuedCount).toBe(0);
  });

  it('removeById on a steer row does not call the api', async () => {
    const api = makeApi();
    const store = new QueueStore({ api });
    store.pushSteer({ text: 's' });
    await store.removeById(store.items[0].id);
    expect(api.remove).not.toHaveBeenCalled();
    expect(store.steerCount).toBe(0);
  });

  it('takeLocalById removes without touching the api (sendNow/edit path)', async () => {
    const api = makeApi({ items: [{ position: 1, message: 'm', displayText: 'm' }] });
    const store = new QueueStore({ api });
    await store.refresh();
    const item = store.takeLocalById(store.items[0].id);
    expect(item).toMatchObject({ kind: 'queued', position: 1, text: 'm' });
    expect(api.remove).not.toHaveBeenCalled();
    expect(store.queuedCount).toBe(0);
  });

  it('setPaused PATCHes the api and updates the flag', async () => {
    const api = makeApi();
    const store = new QueueStore({ api });
    await store.setPaused(true);
    expect(api.setPaused).toHaveBeenCalledWith(true);
    expect(store.paused).toBe(true);
    // Same value is a no-op.
    api.setPaused.mockClear();
    await store.setPaused(true);
    expect(api.setPaused).not.toHaveBeenCalled();
  });

  it.each([true, false])(
    'says when paused = %s was refused, and shows what holds',
    async (next) => {
      const api = makeApi({ items: [], paused: !next });
      const store = new QueueStore({ api });
      await store.refresh();
      api.setPaused.mockRejectedValue(new Error('refused'));
      await expect(store.setPaused(next)).rejects.toThrow('refused');
      expect(store.paused).toBe(!next);

      // The same when the queue cannot be read either.
      api.list.mockRejectedValue(new Error('offline'));
      await expect(store.setPaused(next)).rejects.toThrow('refused');
      expect(store.paused).toBe(!next);
    },
  );

  it('stays paused when only the answer was lost', async () => {
    const api = makeApi();
    const store = new QueueStore({ api });
    const save = api.setPaused.getMockImplementation();
    api.setPaused.mockImplementation(async (paused) => {
      await save(paused);
      throw new TypeError('Failed to fetch');
    });
    await store.setPaused(true);
    expect(store.paused).toBe(true);
  });

  it('clearSteers leaves queued rows alone', async () => {
    const api = makeApi({ items: [{ position: 1, message: 'q', displayText: 'q' }] });
    const store = new QueueStore({ api });
    await store.refresh();
    store.pushSteer({ text: 'a' });
    store.pushSteer({ text: 'b' });
    store.clearSteers();
    expect(store.steerCount).toBe(0);
    expect(store.queuedCount).toBe(1);
  });

  it('a refresh asked for during another one fetches again and ends on the newest queue', async () => {
    const replies = [];
    const api = { list: vi.fn(() => new Promise((resolve) => replies.push(resolve))) };
    const store = new QueueStore({ api });

    const first = store.refresh();
    await vi.waitFor(() => expect(replies).toHaveLength(1));
    // The queue changes after the first GET read it: two events, one follow-up.
    const second = store.refresh();
    store.refresh();
    replies[0]({ items: [], paused: true });
    await first;
    await vi.waitFor(() => expect(replies).toHaveLength(2));
    replies[1]({ items: [{ position: 1, message: 'new' }], paused: true });
    await second;

    expect(store.items.map((item) => item.text)).toEqual(['new']);
    expect(api.list).toHaveBeenCalledTimes(2);
  });

  it('refresh tolerates an api failure', async () => {
    const api = {
      list: vi.fn(async () => {
        throw new Error('network');
      }),
    };
    const store = new QueueStore({ api });
    await expect(store.refresh()).resolves.toBeUndefined();
    expect(store.isEmpty).toBe(true);
  });

  it('shows what pi held already when the page opened, once', async () => {
    const api = makeApi();
    api.list = async () => ({ items: [], waiting: ['held', 'held'] });
    const store = new QueueStore({ api });
    store.pushSteer({ text: 'held' });
    await store.refresh();
    expect(store.items.map(({ kind, text }) => [kind, text])).toEqual([
      ['steer', 'held'],
      ['steer', 'held'],
    ]);
    store.clearSteers();
    await store.refresh();
    expect(store.items).toEqual([]);
  });

  it('shows a message that Stop took back once', async () => {
    const api = makeApi();
    const store = new QueueStore({ api });
    store.pushSteer({ text: 'same' });
    store.pushSteer({ text: 'same' });
    api.list = async () => ({ items: [{ position: 1, message: 'same', stopped: true }] });
    for (let i = 0; i < 2; i += 1) {
      await store.refresh();
      expect(store.items.map(({ kind }) => kind)).toEqual(['queued', 'steer']);
    }
  });
});
