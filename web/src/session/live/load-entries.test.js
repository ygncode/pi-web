import { describe, expect, it, vi } from 'vitest';
import { loadEntries } from './load-entries.js';
import { SessionDataModel } from '../data/session-data.svelte.js';

const all = ['m0', 'm1', 'm2', 'm3', 'm4', 'm5'].map((id, index, ids) => ({
  type: 'message',
  id,
  parentId: index ? ids[index - 1] : null,
  message: { role: 'user', content: [{ type: 'text', text: id }] },
}));
const outline = all.map((entry) => ({ ...entry, stub: true }));

function cutModel() {
  return new SessionDataModel({
    header: {},
    entries: all.slice(4),
    outline,
    total: 6,
    from: 4,
    leafId: 'm5',
  });
}

const respond = (entries, status = 200) =>
  vi.fn(async () => new Response(JSON.stringify({ entries }), { status }));

describe('loadEntries', () => {
  it('asks its own machine after the address moved to another one', async () => {
    window.history.pushState({}, '', '/m/pirc/session?id=s.jsonl');
    const fetchImpl = respond(all.slice(1, 4));
    await loadEntries({
      model: cutModel(),
      sessionId: 's.jsonl',
      machineId: '',
      from: 1,
      count: 3,
      fetchImpl,
    });
    window.history.replaceState({}, '', '/');
    expect(fetchImpl).toHaveBeenCalledWith('/api/session?id=s.jsonl&from=1&count=3&images=later');
  });

  it('requests the window and puts the earlier entries before the loaded ones', async () => {
    const model = cutModel();
    const fetchImpl = respond(all.slice(1, 4));

    const added = await loadEntries({
      model,
      sessionId: 'a b.jsonl',
      machineId: '',
      from: 1,
      count: 3,
      fetchImpl,
    });

    expect(fetchImpl).toHaveBeenCalledWith(
      '/api/session?id=a%20b.jsonl&from=1&count=3&images=later',
    );
    expect(added).toBe(3);
    expect(model.entries.map((entry) => entry.id)).toEqual(['m1', 'm2', 'm3', 'm4', 'm5']);
    expect(model.from).toBe(1);
    expect(model.truncated).toBe(true);
    expect(model.outline).toEqual(outline);
    expect(model.mergedEntries.map((entry) => Boolean(entry.stub))).toEqual([
      true,
      false,
      false,
      false,
      false,
      false,
    ]);
  });

  it('clears truncation when the window reaches the start', async () => {
    const model = cutModel();
    await loadEntries({
      model,
      sessionId: 's',
      machineId: '',
      from: 0,
      count: 4,
      fetchImpl: respond(all.slice(0, 4)),
    });
    expect(model.from).toBe(0);
    expect(model.truncated).toBe(false);
    expect(model.firstUnloadedIndex('m5', 'm0')).toBe(-1);
  });

  it('drops entries that were loaded while the request was in flight', async () => {
    const model = cutModel();
    const fetchImpl = vi.fn(async () => {
      model.reconcile([...all.slice(2, 4), ...model.entries], { from: 2 });
      return new Response(JSON.stringify({ entries: all.slice(1, 4) }), { status: 200 });
    });

    const added = await loadEntries({
      model,
      sessionId: 's',
      machineId: '',
      from: 1,
      count: 3,
      fetchImpl,
    });

    expect(added).toBe(1);
    expect(model.entries.map((entry) => entry.id)).toEqual(['m1', 'm2', 'm3', 'm4', 'm5']);
    expect(model.from).toBe(1);
  });

  it('marks the model complete when the server has nothing earlier', async () => {
    const model = cutModel();
    const added = await loadEntries({
      model,
      sessionId: 's',
      machineId: '',
      from: 0,
      count: 4,
      fetchImpl: respond([]),
    });
    expect(added).toBe(0);
    expect(model.from).toBe(0);
    expect(model.truncated).toBe(false);
  });

  it('throws on an HTTP error and leaves the model alone', async () => {
    const model = cutModel();
    await expect(
      loadEntries({
        model,
        sessionId: 's',
        machineId: '',
        from: 0,
        count: 4,
        fetchImpl: respond([], 500),
      }),
    ).rejects.toThrow('HTTP 500');
    expect(model.entries.map((entry) => entry.id)).toEqual(['m4', 'm5']);
    expect(model.from).toBe(4);
  });
});
