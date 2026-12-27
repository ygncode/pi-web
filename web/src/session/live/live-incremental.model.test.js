// Incremental live updates against the real reactive model.
//
// `fakeServer` mirrors internal/server's /api/session contract (full, paginate=1,
// from/count, since/hash; prefix fingerprints over each entry's serialised
// line). The tests drive handleSessionReload + serializeReloads exactly as
// <LiveReload> does (modelReloadHooks) and compare the result with what a full
// load of the final file gives.
import { describe, expect, it, vi } from 'vitest';
import { flushSync } from 'svelte';
import { SessionDataModel } from '../data/session-data.svelte.js';
import { createSessionDataModel } from '../data/session-data.js';
import { catchUpSessionReload, handleSessionReload, serializeReloads } from './live-events.js';
import { modelReloadHooks } from './live-incremental.js';
import { newestLeaf } from '../../routes/session-page-data.js';

const THRESHOLD = 20;
const TAIL = 8;

function hashLines(lines) {
  // Chained FNV-1a (32-bit is plenty for a test double).
  let h = 0x811c9dc5;
  const out = [];
  for (const line of lines) {
    for (let i = 0; i < line.length; i += 1) {
      h ^= line.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    h ^= 0x0a;
    h = Math.imul(h, 0x01000193) >>> 0;
    out.push(h.toString(16));
  }
  return out;
}

const stubOf = (entry) => ({ ...structuredClone(entry), stub: true });

function fakeServer(initial = []) {
  let file = initial.map((entry) => JSON.stringify(entry));
  const requests = [];
  let failNext = null;
  const state = () => {
    const entries = file.map((line) => JSON.parse(line));
    const hashes = hashLines(file);
    const prefix = (n) => (n === 0 ? 'empty' : hashes[n - 1]);
    const name = entries.filter((x) => x.type === 'session_info').at(-1)?.name || '';
    return { entries, prefix, total: entries.length, name };
  };
  const reply = (body, status = 200) => ({
    ok: status >= 200 && status < 300,
    status,
    json: async () => (typeof body === 'string' ? JSON.parse(body) : structuredClone(body)),
    bytes: typeof body === 'string' ? body.length : JSON.stringify(body).length,
  });
  const base = (s, entries, from) => ({
    header: s.entries.find((x) => x.type === 'session') || null,
    entries,
    name: s.name,
    total: s.total,
    from,
    hash: s.prefix(s.total),
  });
  const handle = (url) => {
    const q = new URL(url, 'http://x').searchParams;
    const s = state();
    if (q.has('since')) {
      const since = Number(q.get('since'));
      const hash = q.get('hash') || '';
      if (since > s.total || !hash || s.prefix(since) !== hash) {
        return { reset: true, total: s.total, from: since };
      }
      const window = s.entries.slice(since);
      const data = base(s, window, since);
      if (q.get('outline') === '1') data.outline = window.map(stubOf);
      return data;
    }
    if (q.has('from') && q.has('count')) {
      const from = Math.min(Number(q.get('from')), s.total);
      const end = Math.min(from + Number(q.get('count')), s.total);
      return base(s, s.entries.slice(from, end), from);
    }
    if (q.get('paginate') === '1' && s.total > THRESHOLD) {
      const from = s.total - TAIL;
      return { ...base(s, s.entries.slice(from), from), outline: s.entries.map(stubOf) };
    }
    return base(s, s.entries, 0);
  };
  const fetchImpl = vi.fn(async (url) => {
    if (failNext) {
      const f = failNext;
      failNext = null;
      requests.push({ url, kind: 'fail' });
      return f(url);
    }
    const body = handle(url);
    const r = reply(body);
    requests.push({ url, bytes: r.bytes, kind: kindOf(url) });
    return r;
  });
  // The full-reload twin page fetches here, outside `requests`.
  const twinFetch = async (url) => reply(handle(url));
  return {
    fetchImpl,
    twinFetch,
    requests,
    append: (...entries) => file.push(...entries.map((x) => JSON.stringify(x))),
    rewrite: (entries) => (file = entries.map((x) => JSON.stringify(x))),
    entries: () => state().entries,
    failOnce: (fn) => (failNext = fn),
    load: (query = '&paginate=1') => handle('/api/session?id=s' + query),
  };
}

function kindOf(url) {
  if (url.includes('since=')) return 'since';
  if (url.includes('count=')) return 'window';
  return 'full';
}

let seq = 0;
const msg = (role, parentId, text = `t${seq}`) => ({
  type: 'message',
  id: `e${seq++}`,
  parentId,
  timestamp: new Date(Date.UTC(2026, 0, 1, 0, 0, seq)).toISOString(),
  message: { role, content: [{ type: 'text', text }] },
});

// pi-web's own appends, shaped like the Go writers: after #152 a rename or
// auto-title is linked to the last id'd entry (appendSessionName), as a label
// already was (LabelSessionEntry). `legacy` is the pre-#152 id-less shape.
function lastIdOf(file) {
  return file.filter((x) => x.id && x.type !== 'session').at(-1)?.id ?? null;
}
function sessionInfo(file, name, { legacy = false, auto = false } = {}) {
  if (legacy) return { type: 'session_info', timestamp: 't', name };
  return {
    type: 'session_info',
    id: `si${seq++}`,
    parentId: lastIdOf(file),
    timestamp: 't',
    name,
    ...(auto ? { autoTitle: true } : {}),
  };
}
function labelEntry(file, targetId, label) {
  return {
    type: 'label',
    id: `lb${seq++}`,
    parentId: lastIdOf(file),
    timestamp: 't',
    targetId,
    label,
  };
}

function chain(n, { root = true } = {}) {
  const out = [{ type: 'session', id: `sess${seq++}`, version: 3, cwd: '/x' }];
  let parent = null;
  for (let i = 0; i < n; i += 1) {
    const m = msg(i % 2 ? 'assistant' : 'user', root && i === 0 ? null : parent);
    out.push(m);
    parent = m.id;
  }
  return out;
}

// The page model as the app builds it (buildSessionPageState passes the newest
// leaf), wired to live reloads the way <LiveReload> does. `fullOnly` gives the
// pre-incremental behaviour (no cursor), the oracle for view state.
function openPage(server, { fullOnly = false } = {}) {
  const fetchImpl = fullOnly ? server.twinFetch : server.fetchImpl;
  const payload = server.load();
  const model = new SessionDataModel(
    createSessionDataModel(
      { ...payload, leafId: newestLeaf(payload.entries) },
      new URLSearchParams(),
    ),
  );
  const entryState = {
    seen: new Set(model.entries.map((x) => x.id).filter(Boolean)),
    liveRendered: new Set(),
  };
  const newIds = [];
  const hooks = modelReloadHooks(model, (entries, options) => model.reconcile(entries, options));
  const reload = () =>
    handleSessionReload({
      sessionId: 's',
      machineId: '',
      fetchImpl,
      entryState,
      onNewEntries: (list) => newIds.push(...list),
      ...hooks,
      ...(fullOnly ? { getLoaded: null } : {}),
    });
  return { model, reload, newIds, entryState };
}

// What a fresh full page load of the same file holds, viewed at the same
// leaf and target (root order in the tree follows the active path).
function freshFull(server, leafId, targetId = leafId) {
  const payload = server.load('');
  const model = new SessionDataModel(
    createSessionDataModel(
      { ...payload, leafId: newestLeaf(payload.entries) },
      new URLSearchParams(),
    ),
  );
  if (leafId) model.navigateTo(leafId, targetId);
  return model;
}

const ids = (list) => list.map((x) => x.id);
const shape = (list) => list.map((x) => `${x.id}<${x.parentId ?? ''}${x.stub ? '*' : ''}`);

// Data: the loaded entries are exactly the file's [from, total), and the
// merged list / tree / outline / message pane equal a fresh full load viewed
// at the same leaf. View state: `twin` (same triggers, full reloads only)
// lands on the same leaf, so incremental changes nothing users can see.
function expectMatchesFile(model, server, twin = null) {
  flushSync();
  const file = server.entries();
  const fresh = freshFull(server, model.currentLeafId, model.currentTargetId);
  expect(model.total).toBe(file.length);
  expect(model.from + model.entries.length).toBe(file.length);
  expect(ids(model.entries)).toEqual(ids(file.slice(model.from)));
  expect(model.entries.map((x) => x.message?.content)).toEqual(
    file.slice(model.from).map((x) => x.message?.content),
  );
  expect(model.hash).toBe(server.load('').hash);
  if (model.outline) expect(ids(model.outline)).toEqual(ids(file));
  expect(shape(model.mergedEntries).map((x) => x.replace('*', ''))).toEqual(
    shape(fresh.mergedEntries),
  );
  expect(model.flatNodes.map((n) => n.node.entry.id)).toEqual(
    fresh.flatNodes.map((n) => n.node.entry.id),
  );
  // The pane shows the loaded part of the same root→leaf path.
  const pane = ids(model.activePath);
  const freshPane = ids(fresh.activePath);
  expect(freshPane.slice(freshPane.length - pane.length)).toEqual(pane);
  if (file.some((x) => x.type === 'message')) expect(pane.length).toBeGreaterThan(0);
  if (twin) {
    flushSync();
    expect(model.currentLeafId).toBe(twin.currentLeafId);
    expect(model.currentTargetId).toBe(twin.currentTargetId);
    expect(ids(model.activePath).slice(-pane.length)).toEqual(
      ids(twin.activePath).slice(-pane.length),
    );
  }
}

describe('incremental live reload on the real model', () => {
  it('appending one entry fetches only that entry', async () => {
    const server = fakeServer(chain(30));
    const page = openPage(server);
    expect(page.model.from).toBe(31 - TAIL);
    expectMatchesFile(page.model, server);
    const next = msg('assistant', server.entries().at(-1).id, 'NEW');
    server.append(next);
    await page.reload();
    expect(server.requests.map((r) => r.kind)).toEqual(['since']);
    expect(server.requests[0].url).toContain('since=31&');
    expect(server.requests[0].url).toContain('outline=1');
    expect(page.newIds).toEqual([next.id]);
    expectMatchesFile(page.model, server);
    expect(page.model.from).toBe(31 - TAIL); // still tail-first
  });

  it('a small session (under the threshold) also goes incremental, without outline', async () => {
    const server = fakeServer(chain(5));
    const page = openPage(server);
    expect(page.model.outline).toBeNull();
    server.append(msg('assistant', server.entries().at(-1).id));
    await page.reload();
    expect(server.requests.map((r) => r.kind)).toEqual(['since']);
    expect(server.requests[0].url).not.toContain('outline=1');
    expectMatchesFile(page.model, server);
  });

  it('a reload with nothing new is a no-op that reports no new entries', async () => {
    const server = fakeServer(chain(30));
    const page = openPage(server);
    const before = shape(page.model.entries);
    const result = await page.reload();
    expect(result).toMatchObject({ newCount: 0, incremental: true });
    expect(shape(page.model.entries)).toEqual(before);
    expectMatchesFile(page.model, server);
  });

  it('a session_info-only append updates the title without new conversation', async () => {
    const server = fakeServer(chain(30));
    const page = openPage(server);
    const updateTitle = vi.fn();
    server.append({ type: 'session_info', timestamp: 't', name: 'Renamed' });
    await handleSessionReload({
      sessionId: 's',
      machineId: '',
      fetchImpl: server.fetchImpl,
      entryState: page.entryState,
      updateTitle,
      ...modelReloadHooks(page.model, (en, o) => page.model.reconcile(en, o)),
    });
    expect(updateTitle).toHaveBeenCalledWith('Renamed');
    expect(server.requests.map((r) => r.kind)).toEqual(['since']);
    expectMatchesFile(page.model, server);
  });

  it.each([
    ['tail-first (outline)', 30],
    ['small (no outline)', 5],
  ])(
    "%s: id'd session_info and label appends (#152 shape) land like a full load",
    async (_n, size) => {
      const server = fakeServer(chain(size));
      const page = openPage(server);
      const updateTitle = vi.fn();
      const target = server.entries().at(-2);
      server.append(sessionInfo(server.entries(), 'Auto Title', { auto: true }));
      await handleSessionReload({
        sessionId: 's',
        machineId: '',
        fetchImpl: server.fetchImpl,
        entryState: page.entryState,
        updateTitle,
        ...modelReloadHooks(page.model, (en, o) => page.model.reconcile(en, o)),
      });
      expect(updateTitle).toHaveBeenLastCalledWith('Auto Title');
      expectMatchesFile(page.model, server);

      server.append(labelEntry(server.entries(), target.id, 'important'));
      await page.reload();
      expect(page.model.labelMap.get(target.id)).toBe('important');
      expectMatchesFile(page.model, server);

      // A rename right after, then a conversation entry chained after the
      // session_info the way pi links its next entry (#152's point).
      const info = sessionInfo(server.entries(), 'Renamed');
      server.append(info);
      const next = msg('user', info.id, 'after rename');
      server.append(next);
      await page.reload();
      expectMatchesFile(page.model, server);
      // The pane ends on the new message, via the session_info entry.
      expect(ids(page.model.activePath).slice(-2)).toEqual([info.id, next.id]);
      expect(page.model.currentLeafId).toBe(next.id);
      // Label cleared again (empty label), incrementally.
      server.append(labelEntry(server.entries(), target.id, ''));
      await page.reload();
      expect(page.model.labelMap.has(target.id)).toBe(false);
      expectMatchesFile(page.model, server);
      expect(server.requests.every((r) => r.kind === 'since')).toBe(true);
    },
  );

  it("an id'd session_info at the window boundary is not stitched as a new segment", async () => {
    const server = fakeServer(chain(30));
    const page = openPage(server);
    // session_info is the only line between the loaded tail and a resumed root.
    server.append(sessionInfo(server.entries(), 'Boundary'));
    await page.reload();
    const root = msg('user', null, 'resumed');
    server.append(root);
    await page.reload();
    // Linked onto the session_info (the previous id'd line), like a full load.
    expect(page.model.byId.get(root.id).parentId).toBe(server.entries().at(-2).id);
    expectMatchesFile(page.model, server);
  });

  it('a label between the loaded tail and a resumed root is skipped by the stitch, as in a full load', async () => {
    const server = fakeServer(chain(30));
    const page = openPage(server);
    const lastMessage = server.entries().at(-1);
    server.append(labelEntry(server.entries(), lastMessage.id, 'pin'));
    await page.reload();
    const root = msg('user', null, 'resumed after label');
    server.append(root);
    await page.reload();
    // Labels are bookkeeping, never a stitch target: the resumed root links
    // onto the last conversation entry, not onto the label line.
    expect(page.model.byId.get(root.id).parentId).toBe(lastMessage.id);
    expectMatchesFile(page.model, server);
  });

  it('a toolResult for an earlier toolCall reaches the call through model.entries', async () => {
    const server = fakeServer(chain(30));
    const page = openPage(server);
    const call = {
      ...msg('assistant', server.entries().at(-1).id),
      message: { role: 'assistant', content: [{ type: 'toolCall', id: 'call-1', name: 'bash' }] },
    };
    server.append(call);
    await page.reload();
    const result = {
      ...msg('toolResult', call.id),
      message: {
        role: 'toolResult',
        toolCallId: 'call-1',
        content: [{ type: 'text', text: 'ok' }],
      },
    };
    server.append(result);
    await page.reload();
    expect(server.requests.map((r) => r.kind)).toEqual(['since', 'since']);
    const found = page.model.entries.find(
      (x) => x.message?.role === 'toolResult' && x.message.toolCallId === 'call-1',
    );
    expect(found?.id).toBe(result.id);
    expect(page.model.toolCallMap.get('call-1')).toMatchObject({ name: 'bash' });
    expectMatchesFile(page.model, server);
  });

  it('an upsert (same id appended again) resolves like a full load: last copy wins', async () => {
    const server = fakeServer(chain(30));
    const page = openPage(server);
    const last = server.entries().at(-1);
    server.append({
      ...last,
      message: { ...last.message, content: [{ type: 'text', text: 'v2' }] },
    });
    await page.reload();
    expect(page.model.byId.get(last.id).message.content[0].text).toBe('v2');
    expect(page.newIds).toEqual([]);
    expectMatchesFile(page.model, server);
  });

  it('duplicate ids inside one window match a full load', async () => {
    const server = fakeServer(chain(30));
    const page = openPage(server);
    const a = msg('assistant', server.entries().at(-1).id);
    server.append(a, { ...a, message: { ...a.message, content: [{ type: 'text', text: 'dup' }] } });
    await page.reload();
    expect(page.newIds).toEqual([a.id]);
    expect(page.model.byId.get(a.id).message.content[0].text).toBe('dup');
    expectMatchesFile(page.model, server);
  });

  it('an orphan root right at the window boundary is stitched like a full load', async () => {
    const server = fakeServer(chain(30));
    const page = openPage(server);
    // A resumed segment: a new parentId:null root appended after the tail.
    const root = msg('user', null, 'resumed');
    const child = msg('assistant', root.id);
    server.append(root, child);
    await page.reload();
    const stitched = page.model.byId.get(root.id);
    expect(stitched.parentId).toBe(server.entries().at(-3).id);
    expect(ids(page.model.activePath).slice(-3)).toEqual([
      server.entries().at(-3).id,
      root.id,
      child.id,
    ]);
    expectMatchesFile(page.model, server);
  });

  it.each([
    ['truncated', (s) => s.rewrite(s.entries().slice(0, -3))],
    [
      'rewritten in place (same length)',
      (s) => {
        const list = s.entries();
        list[5] = {
          ...list[5],
          message: { role: 'user', content: [{ type: 'text', text: 'EDIT' }] },
        };
        s.rewrite(list);
      },
    ],
    ['replaced by another session', (s) => s.rewrite(chain(31))],
    [
      'compacted (rewritten, then grown)',
      (s) => {
        const list = s.entries();
        s.rewrite([
          list[0],
          ...list.slice(10),
          msg('assistant', list.at(-1).id),
          msg('user', null),
        ]);
      },
    ],
    ['emptied', (s) => s.rewrite([])],
  ])('a file that was %s falls back to a full reload and matches it', async (_n, mutate) => {
    const server = fakeServer(chain(30));
    const page = openPage(server);
    mutate(server);
    await page.reload();
    expect(server.requests.map((r) => r.kind)).toEqual(['since', 'full']);
    expect(page.model.from).toBe(0);
    expect(page.model.outline).toBeNull();
    expectMatchesFile(page.model, server);
    // And it keeps going incrementally from the new baseline.
    server.append(msg('assistant', server.entries().at(-1)?.id ?? null));
    await page.reload();
    expect(server.requests.at(-1).kind).toBe('since');
    expectMatchesFile(page.model, server);
  });

  it.each([
    ['HTTP 500', () => ({ ok: false, status: 500, json: async () => ({ error: 'x' }) })],
    ['HTTP 404', () => ({ ok: false, status: 404, json: async () => ({}) })],
    ['malformed JSON', () => ({ ok: true, status: 200, json: async () => JSON.parse('{oops') })],
    ['network error', () => Promise.reject(new TypeError('Failed to fetch'))],
    ['empty object', () => ({ ok: true, status: 200, json: async () => ({}) })],
    [
      'window that does not line up',
      () => ({
        ok: true,
        status: 200,
        json: async () => ({ entries: [], total: 99, from: 0, hash: 'h', outline: [] }),
      }),
    ],
  ])('an incremental reply that is %s falls back to a full reload', async (_n, failure) => {
    const server = fakeServer(chain(30));
    const page = openPage(server);
    server.append(msg('assistant', server.entries().at(-1).id));
    server.failOnce(failure);
    await page.reload();
    expect(server.requests.map((r) => r.kind)).toEqual(['fail', 'full']);
    expectMatchesFile(page.model, server);
  });

  it('a non-OK incremental reply is never applied, even with a valid-looking body', async () => {
    const server = fakeServer(chain(30));
    const page = openPage(server);
    const real = server.fetchImpl.getMockImplementation();
    // A proxy error page that happens to carry a plausible but wrong window.
    server.fetchImpl.mockImplementationOnce(async (url) => {
      const res = await real(url);
      const body = await res.json();
      return {
        ok: false,
        status: 502,
        json: async () => ({
          ...body,
          entries: [msg('assistant', null, 'BOGUS')],
          total: body.from + 1,
        }),
      };
    });
    server.append(msg('assistant', server.entries().at(-1).id));
    await page.reload();
    expect(server.requests.map((r) => r.kind)).toEqual(['since', 'full']);
    expect(page.model.entries.some((x) => x.message?.content?.[0]?.text === 'BOGUS')).toBe(false);
    expectMatchesFile(page.model, server);
  });

  it.each([
    ['tail-first (outline)', 30],
    ['small (no outline)', 5],
  ])(
    '%s: an incremental reply is not merged when the loaded end moved while in flight',
    async (_n, size) => {
      const server = fakeServer(chain(size));
      const page = openPage(server);
      let release;
      const gate = new Promise((r) => (release = r));
      const real = server.fetchImpl.getMockImplementation();
      server.fetchImpl.mockImplementationOnce(async (url) => {
        const res = await real(url);
        await gate;
        return res;
      });
      server.append(msg('assistant', server.entries().at(-1).id, 'A'));
      const pending = page.reload();
      // Something else (a full reload from another code path) already moved
      // the model to the new end; merging the stale window would duplicate A.
      server.append(msg('assistant', server.entries().at(-1).id, 'B'));
      const full = server.load('');
      page.model.reconcile(full.entries, {
        outline: null,
        from: 0,
        total: full.total,
        hash: full.hash,
      });
      release();
      await pending;
      expect(server.requests.map((r) => r.kind)).toEqual(['since', 'full']);
      expectMatchesFile(page.model, server);
    },
  );

  it('a reply fetched without outline stubs is not merged into a page that gained an outline', async () => {
    // Small session (no outline) whose in-flight incremental reply carries no
    // stubs; meanwhile the page is reloaded into a cut, outlined state at the
    // same end. Merging would leave the outline short of the new entries.
    const server = fakeServer(chain(30));
    const page = openPage(server);
    const full = server.load('');
    page.model.reconcile(full.entries, {
      outline: null,
      from: 0,
      total: full.total,
      hash: full.hash,
    });
    let release;
    const gate = new Promise((r) => (release = r));
    const real = server.fetchImpl.getMockImplementation();
    server.fetchImpl.mockImplementationOnce(async (url) => {
      const res = await real(url);
      await gate;
      return res;
    });
    server.append(msg('assistant', server.entries().at(-1).id));
    const pending = page.reload();
    const cut = server.load();
    const before = { ...cut, total: full.total, hash: full.hash };
    page.model.reconcile(cut.entries.slice(0, -1), {
      outline: cut.outline.slice(0, -1),
      from: cut.from,
      total: before.total,
      hash: before.hash,
    });
    release();
    await pending;
    expect(server.requests.map((r) => r.kind)).toEqual(['since', 'full']);
    expectMatchesFile(page.model, server);
  });

  it('a failing full reload rejects instead of emptying the page', async () => {
    const server = fakeServer(chain(5));
    const page = openPage(server);
    page.model.hash = ''; // force the full path
    const before = shape(page.model.entries);
    server.failOnce(() => ({ ok: false, status: 500, json: async () => ({ error: 'boom' }) }));
    await expect(page.reload()).rejects.toThrow('HTTP 500');
    expect(shape(page.model.entries)).toEqual(before);
  });

  it('a page without a fingerprint (older server) uses the full reload', async () => {
    const server = fakeServer(chain(30));
    const page = openPage(server);
    page.model.hash = '';
    server.append(msg('assistant', server.entries().at(-1).id));
    await page.reload();
    expect(server.requests.map((r) => r.kind)).toEqual(['full']);
    expectMatchesFile(page.model, server);
  });

  it('Load earlier landing while an incremental fetch is in flight is kept', async () => {
    const server = fakeServer(chain(30));
    const page = openPage(server);
    const from = page.model.from;
    let release;
    const gate = new Promise((r) => (release = r));
    const realFetch = server.fetchImpl.getMockImplementation();
    server.fetchImpl.mockImplementationOnce(async (url) => {
      const res = await realFetch(url);
      await gate;
      return res;
    });
    server.append(msg('assistant', server.entries().at(-1).id));
    const pending = page.reload();
    // Load earlier prepends [from-4, from) while the live update waits.
    const earlier = server.load(`&from=${from - 4}&count=4`).entries;
    page.model.reconcile([...earlier, ...page.model.entries], { from: from - 4 });
    release();
    await pending;
    expect(page.model.from).toBe(from - 4);
    expectMatchesFile(page.model, server);
  });

  it('serialised triggers never lose an append and apply in order', async () => {
    const server = fakeServer(chain(30));
    const page = openPage(server);
    const trigger = serializeReloads(page.reload);
    const runs = [];
    for (let i = 0; i < 6; i += 1) {
      server.append(msg(i % 2 ? 'user' : 'assistant', server.entries().at(-1).id, `burst ${i}`));
      runs.push(trigger());
    }
    await Promise.all(runs);
    // One in flight + one coalesced follow-up: never more than two fetches.
    expect(server.requests.length).toBeLessThanOrEqual(2);
    expect(server.requests.every((r) => r.kind === 'since')).toBe(true);
    expectMatchesFile(page.model, server);
    // A trigger after the burst still sees a later append.
    server.append(msg('assistant', server.entries().at(-1).id, 'after'));
    await trigger();
    expectMatchesFile(page.model, server);
  });

  it('a slow incremental reply cannot roll back a newer one', async () => {
    const server = fakeServer(chain(30));
    const page = openPage(server);
    const trigger = serializeReloads(page.reload);
    let release;
    const gate = new Promise((r) => (release = r));
    const realFetch = server.fetchImpl.getMockImplementation();
    server.fetchImpl.mockImplementationOnce(async (url) => {
      const res = await realFetch(url);
      await gate;
      return res;
    });
    server.append(msg('assistant', server.entries().at(-1).id, 'MIDDLE'));
    const first = trigger();
    server.append(msg('assistant', server.entries().at(-1).id, 'FINAL'));
    const second = trigger();
    release();
    await Promise.all([first, second]);
    expect(page.model.entries.at(-1).message.content[0].text).toBe('FINAL');
    expectMatchesFile(page.model, server);
  });

  it('catch-up on open skips the reload when nothing changed and runs it on growth or rewrite', async () => {
    const server = fakeServer(chain(30));
    const page = openPage(server);
    const reload = vi.fn(page.reload);
    const catchUp = () =>
      catchUpSessionReload({
        sessionId: 's',
        machineId: '',
        knownCount: page.model.from + page.model.entries.length,
        knownHash: page.model.hash,
        reload,
        fetchImpl: server.fetchImpl,
      });
    await catchUp();
    expect(reload).not.toHaveBeenCalled();
    server.append(msg('assistant', server.entries().at(-1).id));
    await catchUp();
    expect(reload).toHaveBeenCalledTimes(1);
    expectMatchesFile(page.model, server);
    // Same length, different content: only the hash can tell.
    const list = server.entries();
    list[3] = { ...list[3], message: { role: 'user', content: [{ type: 'text', text: 'X' }] } };
    server.rewrite(list);
    await catchUp();
    expect(reload).toHaveBeenCalledTimes(2);
    expectMatchesFile(page.model, server);
  });
});

// Property: for random histories of appends (bursty, some session_info,
// toolResults, resumed roots, duplicate ids) with occasional rewrites, a page
// that follows along with live updates ends identical to a fresh load.
describe('randomised: incremental == full reload of the final file', () => {
  function rng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (Math.imul(s ^ (s >>> 15), 0x2c1b3c6d) + 0x9e3779b9) >>> 0;
      return s / 2 ** 32;
    };
  }

  function randomEntry(rand, server) {
    const file = server.entries();
    const last = file.filter((x) => x.id && x.type !== 'session').at(-1);
    const r = rand();
    if (r < 0.02) return sessionInfo(file, `legacy ${seq++}`, { legacy: true });
    if (r < 0.06) return sessionInfo(file, `n${seq++}`, { auto: rand() < 0.5 });
    if (r < 0.09 && last) {
      // Label (or clear the label of) a random earlier entry.
      const targets = file.filter((x) => x.id && x.type === 'message');
      const target = targets[Math.floor(rand() * targets.length)] || last;
      return labelEntry(file, target.id, rand() < 0.8 ? `L${seq++}` : '');
    }
    if (r < 0.12) return msg('user', null, 'resumed root');
    if (r < 0.14 && last)
      return {
        ...last,
        message: { role: 'assistant', content: [{ type: 'text', text: `re ${seq++}` }] },
      };
    if (r < 0.18 && file.length > 3) {
      // Branch off an older entry.
      const pick = file[1 + Math.floor(rand() * (file.length - 1))];
      return msg('assistant', pick.id ?? null, 'branch');
    }
    if (r < 0.25) {
      return {
        ...msg('toolResult', last?.id ?? null),
        message: {
          role: 'toolResult',
          toolCallId: `c${seq}`,
          content: [{ type: 'text', text: 'out' }],
        },
      };
    }
    return msg(rand() < 0.5 ? 'user' : 'assistant', last?.id ?? null);
  }

  const SEEDS = 60;
  it.each(Array.from({ length: SEEDS }, (_, i) => i + 1))('seed %i', async (seed) => {
    const rand = rng(seed);
    const server = fakeServer(chain(5 + Math.floor(rand() * 40)));
    const page = openPage(server);
    const trigger = serializeReloads(page.reload);
    // The same page with the pre-incremental full reload, fed the same
    // triggers: its view state is the oracle for leaf/target.
    const twin = openPage(server, { fullOnly: true });
    const twinTrigger = serializeReloads(twin.reload);
    let rewrites = 0;
    for (let step = 0; step < 25; step += 1) {
      const r = rand();
      if (r < 0.06) {
        rewrites += 1;
        const list = server.entries();
        const cut = Math.floor(rand() * list.length);
        server.rewrite(
          rand() < 0.5 ? list.slice(0, cut) : [...list.slice(0, cut), ...chain(3).slice(1)],
        );
      } else {
        const burst = 1 + Math.floor(rand() * 4);
        for (let i = 0; i < burst; i += 1) server.append(randomEntry(rand, server));
      }
      // Some steps fire several overlapping triggers, some none (coalesced).
      const fires = Math.floor(rand() * 3);
      const runs = [];
      for (let i = 0; i < fires; i += 1) runs.push(trigger(), twinTrigger());
      if (rand() < 0.5) await Promise.all(runs);
    }
    await Promise.all([trigger(), twinTrigger()]);
    expectMatchesFile(page.model, server, twin.model);
    const kinds = server.requests.map((x) => x.kind);
    // Full fetches only ever follow a refused incremental one.
    kinds.forEach((kind, i) => {
      if (kind === 'full') expect(kinds[i - 1]).toBe('since');
    });
    if (rewrites === 0) expect(kinds).not.toContain('full');
  });
});
