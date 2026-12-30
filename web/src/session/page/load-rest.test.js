import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SessionDataModel } from '../data/session-data.svelte.js';
import { handleSessionReload } from '../live/live-events.js';
import { modelReloadHooks } from '../live/live-incremental.js';
import { loadResultImages } from '../live/load-entries.js';
import { loadRest } from './load-rest.js';

const entryAt = (index) => ({
  type: 'message',
  id: `m${index}`,
  parentId: index ? `m${index - 1}` : null,
  message: {
    role: index % 2 ? 'assistant' : 'user',
    content: [{ type: 'text', text: `t${index}` }],
  },
});
const range = (from, to) => Array.from({ length: to - from }, (_, i) => entryAt(from + i));
const stubs = (entries) => entries.map((entry) => ({ ...entry, stub: true }));
const ids = (entries) => entries.map(({ id }) => id);

// A file of 12 entries: the page opens with the last 3, and its tail has 6.
const TOTAL = 12;
const openModel = (extra = {}) =>
  new SessionDataModel({
    header: {},
    entries: range(9, TOTAL),
    total: TOTAL,
    from: 9,
    tailFrom: 6,
    hash: 'h12',
    leafId: 'm11',
    ...extra,
  });

/** Answers in the order the test chooses: answer(part of the address, body). */
function heldServer() {
  const waiting = [];
  const fetchImpl = vi.fn(
    (url) => new Promise((resolve, reject) => waiting.push({ url, resolve, reject })),
  );
  const take = async (part) => {
    await vi.waitFor(() => expect(waiting.some(({ url }) => url.includes(part))).toBe(true));
    return waiting.splice(
      waiting.findIndex(({ url }) => url.includes(part)),
      1,
    )[0];
  };
  return {
    fetchImpl,
    asked: (part) =>
      vi.waitFor(() => expect(waiting.some(({ url }) => url.includes(part))).toBe(true)),
    answer: async (part, body, status = 200) =>
      (await take(part)).resolve(new Response(JSON.stringify(body), { status })),
    fail: async (part) => (await take(part)).reject(new Error('no network')),
  };
}

const start = (model, server, isDisposed = () => false) =>
  loadRest({ model, sessionId: 's', machineId: '', fetchImpl: server.fetchImpl, isDisposed });
const reload = (model, server, entryState) =>
  handleSessionReload({
    sessionId: 's',
    machineId: '',
    fetchImpl: server.fetchImpl,
    entryState,
    ...modelReloadHooks(model, (entries, options) => model.reconcile(entries, options)),
  });

function expectWholeFile(model, total) {
  expect(ids(model.entries)).toEqual(ids(range(6, total)));
  expect(ids(model.mergedEntries)).toEqual(ids(range(0, total)));
  expect(model.mergedEntries.filter(({ stub }) => stub)).toHaveLength(6);
  expect(model.isOutlineMissing).toBe(false);
}

describe('the rest of a long session after opening', () => {
  it('loads the tail, then the outline, and names the version the page holds', async () => {
    const model = openModel();
    const server = heldServer();
    const done = start(model, server);
    expect(model.isOutlineMissing).toBe(true);
    await server.answer('count=3', { entries: range(6, 9) });
    await server.answer('outline=only', { outline: stubs(range(0, TOTAL)) });
    await done;
    expectWholeFile(model, TOTAL);
    expect(ids(model.activePath)).toEqual(ids(range(6, TOTAL)));
    for (const [url] of server.fetchImpl.mock.calls) expect(url).toContain('&until=12&hash=h12');
  });

  it('loads a longer tail in pieces, from the newest to the oldest', async () => {
    const model = new SessionDataModel({
      header: {},
      entries: range(160, 200),
      total: 200,
      from: 160,
      tailFrom: 50,
      hash: 'h',
      leafId: 'm199',
    });
    const tailLoaded = vi.fn();
    window.addEventListener('pi-tail-loaded', tailLoaded);
    const server = heldServer();
    const done = start(model, server);
    for (const [from, to] of [
      [120, 160],
      [80, 120],
      [50, 80],
    ]) {
      await server.answer(`from=${from}&count=${to - from}&`, { entries: range(from, to) });
      await vi.waitFor(() => expect(model.from).toBe(from));
      expect(ids(model.activePath)).toEqual(ids(range(from, 200)));
    }
    await server.answer('outline=only', { outline: stubs(range(0, 200)) });
    await done;
    window.removeEventListener('pi-tail-loaded', tailLoaded);
    expect(ids(model.mergedEntries)).toEqual(ids(range(0, 200)));
    expect(tailLoaded).toHaveBeenCalledOnce();
  });

  it('asks for nothing when an older pi-web sent everything at once', async () => {
    const model = new SessionDataModel({
      entries: range(6, TOTAL),
      outline: stubs(range(0, TOTAL)),
      total: TOTAL,
      from: 6,
      leafId: 'm11',
    });
    const server = heldServer();
    await start(model, server);
    expect(server.fetchImpl).not.toHaveBeenCalled();
  });

  it.each([
    ['the tail', 'count=3', { entries: range(6, 9) }],
    ['the outline', 'outline=only', { outline: stubs(range(0, TOTAL)) }],
  ])('keeps an answer that arrives while %s is loading', async (name, part, body) => {
    const model = openModel(name === 'the outline' ? { entries: range(6, TOTAL), from: 6 } : {});
    const server = heldServer();
    const entryState = { seen: new Set(ids(model.entries)), liveRendered: new Set() };
    const done = start(model, server);
    await server.asked(part);
    const live = reload(model, server, entryState);
    await server.answer('since=12', {
      entries: [entryAt(12)],
      outline: stubs([entryAt(12)]),
      total: 13,
      from: 12,
      hash: 'h13',
    });
    expect((await live).newCount).toBe(1);
    await server.answer(part, body);
    if (name === 'the tail') {
      await server.answer('until=13&hash=h13', { outline: stubs(range(0, 13)) });
    }
    await done;
    expectWholeFile(model, 13);
    expect(model.leafId).toBe('m12');
  });

  it('keeps earlier entries and the outline that arrive while an answer is loading', async () => {
    const model = openModel();
    const server = heldServer();
    const entryState = { seen: new Set(ids(model.entries)), liveRendered: new Set() };
    const live = reload(model, server, entryState);
    const done = start(model, server);
    await server.answer('count=3', { entries: range(6, 9) });
    await server.answer('outline=only', { outline: stubs(range(0, TOTAL)) });
    await done;
    await server.answer('since=12', {
      entries: [entryAt(12)],
      outline: stubs([entryAt(12)]),
      total: 13,
      from: 12,
      hash: 'h13',
    });
    // Only the answer is new; what was loaded in front is not.
    expect((await live).newCount).toBe(1);
    expectWholeFile(model, 13);
  });

  it('never mixes two versions of a file, and recovers with the whole new one', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout'] });
    const model = openModel();
    const server = heldServer();
    const done = start(model, server);
    await vi.advanceTimersByTimeAsync(50);
    await server.answer('count=3', { reset: true, total: 2 });
    await vi.advanceTimersByTimeAsync(0);
    expect(ids(model.entries)).toEqual(ids(range(9, TOTAL)));

    const rewritten = [
      { ...entryAt(0), id: 'x0' },
      { ...entryAt(1), id: 'x1', parentId: 'x0' },
    ];
    const live = reload(model, server, { seen: new Set(), liveRendered: new Set() });
    await server.answer('since=12', { reset: true, total: 2, from: 12 });
    await server.answer('?id=s&images=later', { entries: rewritten, total: 2, from: 0, hash: 'x' });
    await live;
    await vi.advanceTimersByTimeAsync(1000);
    await done;
    vi.useRealTimers();
    expect(ids(model.mergedEntries)).toEqual(['x0', 'x1']);
    expect(server.fetchImpl).toHaveBeenCalledTimes(3);
  });

  it('stays at a linked message that is loaded already but is not the newest', async () => {
    const model = openModel({ leafId: 'm10', urlLeafId: 'm10', urlTargetId: 'm10' });
    const server = heldServer();
    const done = start(model, server);
    await server.answer('count=3', { entries: range(6, 9) });
    await server.answer('outline=only', { outline: stubs(range(0, TOTAL)) });
    await done;
    expect([model.leafId, model.currentLeafId, model.currentTargetId]).toEqual([
      'm10',
      'm10',
      'm10',
    ]);
    expect(ids(model.activePath)).toEqual(ids(range(6, 11)));
  });

  it('refuses a reply with a gap', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout'] });
    const model = openModel();
    const server = heldServer();
    let gone = false;
    const done = start(model, server, () => gone);
    await vi.advanceTimersByTimeAsync(50);
    await server.answer('count=3', { entries: range(6, 8) });
    await vi.advanceTimersByTimeAsync(0);
    expect(model.from).toBe(9);
    gone = true;
    await vi.advanceTimersByTimeAsync(1000);
    await done;
    vi.useRealTimers();
  });

  it('tries again after an error, but not once the page is gone', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout'] });
    const model = openModel();
    const server = heldServer();
    let gone = false;
    const done = start(model, server, () => gone);
    await vi.advanceTimersByTimeAsync(50);
    await server.fail('count=3');
    await vi.advanceTimersByTimeAsync(1000);
    await server.answer('count=3', {}, 500);
    await vi.advanceTimersByTimeAsync(2999);
    expect(server.fetchImpl).toHaveBeenCalledTimes(2);
    gone = true;
    await vi.advanceTimersByTimeAsync(1);
    await done;
    vi.useRealTimers();
    expect(server.fetchImpl).toHaveBeenCalledTimes(2);
  });

  it('connects a resumed conversation like the whole file does, before and after', async () => {
    // pi started a new root (m9) when it resumed the session.
    const resumed = [{ ...entryAt(9), parentId: null }, ...range(10, TOTAL)];
    const model = openModel({ entries: resumed, precedingId: 'm8' });
    expect(model.entries[0].parentId).toBe('m8');
    const server = heldServer();
    const done = start(model, server);
    await server.answer('count=3', { entries: range(6, 9), precedingId: 'm5' });
    await server.answer('outline=only', {
      outline: stubs([...range(0, 9), ...resumed]),
    });
    await done;
    expect(ids(model.activePath)).toEqual(ids(range(6, TOTAL)));
    expect(model.tree).toHaveLength(1);
  });
});

describe('the place on screen', () => {
  let content;
  beforeEach(() => {
    content = document.createElement('div');
    content.id = 'content';
    document.body.append(content);
  });
  afterEach(() => content.remove());

  it('stays the same distance from the bottom', async () => {
    const model = openModel();
    Object.defineProperty(content, 'scrollHeight', { get: () => model.entries.length * 100 });
    content.scrollTop = 120;
    const server = heldServer();
    const done = start(model, server);
    await server.answer('count=3', { entries: range(6, 9) });
    await server.answer('outline=only', { outline: stubs(range(0, TOTAL)) });
    await done;
    expect(content.scrollTop).toBe(420);
  });
});

describe('loadResultImages', () => {
  const omitted = { type: 'image', mimeType: 'image/png', omitted: true, width: 3, height: 2 };
  const result = (id, content) => ({
    type: 'message',
    id,
    parentId: null,
    message: { role: 'toolResult', toolCallId: 'c', content },
  });
  const load = (model, body) =>
    loadResultImages({
      model,
      sessionId: 's',
      machineId: 'pirc',
      entryId: 'r',
      fetchImpl: vi.fn(async (url) => {
        expect(url).toBe('/m/pirc/api/session?id=s&from=5&count=1&until=6&hash=h');
        return Response.json(body);
      }),
    });
  const model = () =>
    new SessionDataModel({
      entries: [result('r', [{ type: 'text', text: 'done' }, omitted])],
      from: 5,
      total: 6,
      hash: 'h',
    });

  it('fills in the picture and leaves the rest of the entry alone', async () => {
    const held = model();
    await load(held, {
      entries: [
        result('r', [
          { type: 'text', text: 'done' },
          { type: 'image', mimeType: 'image/png', data: 'AAAA' },
        ]),
      ],
    });
    expect(held.entries[0].message.content).toEqual([
      { type: 'text', text: 'done' },
      { type: 'image', mimeType: 'image/png', data: 'AAAA' },
    ]);
    expect(held.byId.get('r').message.content[1].data).toBe('AAAA');
  });

  it.each([
    ['another entry', { entries: [result('other', [{ type: 'image', data: 'AAAA' }])] }],
    ['a replaced file', { reset: true }],
  ])('takes nothing from %s', async (_name, body) => {
    const held = model();
    await expect(load(held, body)).rejects.toThrow();
    expect(held.entries[0].message.content[1].omitted).toBe(true);
  });
});
